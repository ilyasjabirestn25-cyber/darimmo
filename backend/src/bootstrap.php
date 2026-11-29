<?php
declare(strict_types=1);

// ---------- Configuration (variables d'environnement, sinon valeurs par défaut) ----------
function cfg(string $k, string $default = ''): string {
    $v = getenv($k);
    return $v === false || $v === '' ? $default : $v;
}

date_default_timezone_set('Africa/Casablanca');

// Base de données : SQLite par défaut (aucune installation), ou MySQL/MariaDB avec DB_DRIVER=mysql.
function isSqlite(): bool { return cfg('DB_DRIVER', 'sqlite') !== 'mysql'; }

// Heure actuelle côté PHP (même fuseau que les créneaux), utilisable dans une requête SQL.
function sqlNow(): string { return "'" . date('Y-m-d H:i:s') . "'"; }

// Petites différences de syntaxe entre SQLite et MySQL
function sqlInsertIgnore(): string { return isSqlite() ? 'INSERT OR IGNORE' : 'INSERT IGNORE'; }
function sqlForUpdate(): string { return isSqlite() ? '' : ' FOR UPDATE'; }
// Transactions avec verrou en écriture dès le début (évite deux réservations simultanées du même créneau)
function beginTx(PDO $pdo): void { isSqlite() ? $pdo->exec('BEGIN IMMEDIATE') : $pdo->beginTransaction(); }
function commitTx(PDO $pdo): void { isSqlite() ? $pdo->exec('COMMIT') : $pdo->commit(); }
function rollbackTx(PDO $pdo): void {
    try { isSqlite() ? $pdo->exec('ROLLBACK') : ($pdo->inTransaction() && $pdo->rollBack()); } catch (Throwable $e) {}
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    if (isSqlite()) {
        $pdo = new PDO('sqlite:' . cfg('DB_FILE', __DIR__ . '/../database/dari.sqlite'), null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $pdo->exec('PRAGMA foreign_keys = ON');
        $pdo->exec('PRAGMA busy_timeout = 5000');
        return $pdo;
    }
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        cfg('DB_HOST', '127.0.0.1'), cfg('DB_PORT', '3306'), cfg('DB_NAME', 'dari'));
    $pdo = new PDO($dsn, cfg('DB_USER', 'dari'), cfg('DB_PASS', 'dari'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

// ---------- Réponses HTTP ----------
class HttpError extends Exception {
    public function __construct(public int $status, string $msg) { parent::__construct($msg); }
}
function fail(int $status, string $msg): never { throw new HttpError($status, $msg); }

function respond($data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function body(): array {
    static $b = null;
    if ($b !== null) return $b;
    $raw = file_get_contents('php://input');
    $j = $raw ? json_decode($raw, true) : null;
    return $b = is_array($j) ? $j : $_POST;
}

function str(array $a, string $k, int $max = 255, bool $required = false): ?string {
    $v = isset($a[$k]) ? trim((string)$a[$k]) : '';
    if ($v === '') {
        if ($required) fail(422, "Champ requis : $k");
        return null;
    }
    if (mb_strlen($v) > $max) fail(422, "Champ trop long : $k");
    return $v;
}

// ---------- Authentification (jeton Bearer) ----------
function bearer(): ?string {
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$h && function_exists('getallheaders')) {
        foreach (getallheaders() as $k => $v) if (strtolower($k) === 'authorization') $h = $v;
    }
    return preg_match('/^Bearer\s+(\S+)$/i', $h, $m) ? $m[1] : null;
}

function currentUser(): ?array {
    static $loaded = false, $user = null;
    if ($loaded) return $user;
    $loaded = true;
    $t = bearer();
    if (!$t) return null;
    $st = db()->prepare('SELECT u.id,u.name,u.email,u.phone FROM auth_tokens t JOIN users u ON u.id=t.user_id WHERE t.token_hash=? AND t.expires_at>' . sqlNow());
    $st->execute([hash('sha256', $t)]);
    return $user = $st->fetch() ?: null;
}

function requireUser(): array {
    return currentUser() ?? fail(401, 'Connexion requise');
}

function issueToken(int $userId): string {
    $token = bin2hex(random_bytes(32));
    db()->prepare('INSERT INTO auth_tokens (token_hash,user_id,expires_at) VALUES (?,?,?)')
        ->execute([hash('sha256', $token), $userId, date('Y-m-d H:i:s', time() + 30 * 86400)]);
    return $token;
}

// ---------- Propriétés : lecture avec note moyenne + images ----------
function fetchProperties(string $where = '1=1', array $params = [], string $order = 'p.id DESC', ?int $limit = null): array {
    $sql = "SELECT p.id,p.owner_id,p.title,p.city,p.quartier,p.type,p.statut,p.price,p.rooms,p.baths,p.surface,
                   p.description AS `desc`,p.created_at,u.name AS owner_name,
                   ROUND(AVG(r.rating),1) AS avg_rating, COUNT(r.id) AS reviews_count
            FROM properties p
            JOIN users u ON u.id=p.owner_id
            LEFT JOIN reviews r ON r.property_id=p.id
            WHERE $where
            GROUP BY p.id
            ORDER BY $order" . ($limit ? " LIMIT $limit" : '');
    $st = db()->prepare($sql);
    $st->execute($params);
    $rows = $st->fetchAll();
    if (!$rows) return [];
    $ids = array_column($rows, 'id');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $im = db()->prepare("SELECT property_id,url FROM property_images WHERE property_id IN ($in) ORDER BY position,id");
    $im->execute($ids);
    $imgs = [];
    foreach ($im->fetchAll() as $r) $imgs[$r['property_id']][] = $r['url'];
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['owner_id'] = (int)$r['owner_id'];
        $r['price'] = (float)$r['price'];
        foreach (['rooms', 'baths', 'surface', 'reviews_count'] as $k) $r[$k] = (int)$r[$k];
        $r['avg_rating'] = $r['avg_rating'] === null ? null : (float)$r['avg_rating'];
        $r['imgs'] = $imgs[$r['id']] ?? [];
    }
    unset($r);
    return $rows;
}
