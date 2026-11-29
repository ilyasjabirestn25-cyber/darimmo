<?php
declare(strict_types=1);

const TYPES = ['Appartement', 'Villa', 'Studio', 'Maison', 'Bureau'];
const CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger'];

// ============================ AUTH ============================
function auth_register(): never {
    $b = body();
    $name = str($b, 'name', 100, true);
    $email = strtolower(str($b, 'email', 150, true));
    $pass = (string)($b['password'] ?? '');
    $phone = str($b, 'phone', 30);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Email invalide');
    if (strlen($pass) < 6) fail(422, 'Mot de passe : 6 caractères minimum');
    $st = db()->prepare('SELECT 1 FROM users WHERE email=?');
    $st->execute([$email]);
    if ($st->fetch()) fail(409, 'Cet email est déjà utilisé');
    db()->prepare('INSERT INTO users (name,email,phone,password_hash) VALUES (?,?,?,?)')
        ->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT)]);
    $id = (int)db()->lastInsertId();
    respond(['token' => issueToken($id), 'user' => ['id' => $id, 'name' => $name, 'email' => $email, 'phone' => $phone]], 201);
}

function auth_login(): never {
    $b = body();
    $email = strtolower(str($b, 'email', 150, true));
    $st = db()->prepare('SELECT * FROM users WHERE email=?');
    $st->execute([$email]);
    $u = $st->fetch();
    if (!$u || !password_verify((string)($b['password'] ?? ''), $u['password_hash'])) fail(401, 'Email ou mot de passe incorrect');
    respond(['token' => issueToken((int)$u['id']), 'user' => ['id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email'], 'phone' => $u['phone']]]);
}

function auth_logout(): never {
    if ($t = bearer()) db()->prepare('DELETE FROM auth_tokens WHERE token_hash=?')->execute([hash('sha256', $t)]);
    respond(['ok' => true]);
}

function auth_me(): never {
    respond(['user' => requireUser()]);
}

// ============================ BIENS ============================
function properties_list(): never {
    $w = ['1=1'];
    $p = [];
    foreach (['statut' => 'p.statut', 'ville' => 'p.city', 'type' => 'p.type'] as $q => $col) {
        if (!empty($_GET[$q])) { $w[] = "$col=?"; $p[] = $_GET[$q]; }
    }
    if (!empty($_GET['max'])) { $w[] = 'p.price<=?'; $p[] = (float)$_GET['max']; }
    if (!empty($_GET['pieces'])) { $w[] = 'p.rooms>=?'; $p[] = (int)$_GET['pieces']; }
    $order = match ($_GET['tri'] ?? '') { 'asc' => 'p.price ASC', 'desc' => 'p.price DESC', default => 'p.id DESC' };
    respond(fetchProperties(implode(' AND ', $w), $p, $order));
}

function property_get(int $id): never {
    $r = fetchProperties('p.id=?', [$id]);
    $r ? respond($r[0]) : fail(404, 'Annonce introuvable');
}

function property_input(): array {
    $b = body();
    $statut = str($b, 'statut', 10, true);
    if (!in_array($statut, ['vente', 'location'], true)) fail(422, 'Statut invalide');
    $type = str($b, 'type', 30, true);
    if (!in_array($type, TYPES, true)) fail(422, 'Type invalide');
    $price = (float)($b['price'] ?? 0);
    if ($price <= 0) fail(422, 'Prix invalide');
    $imgs = array_values(array_filter((array)($b['imgs'] ?? []), fn($u) => is_string($u) && preg_match('#^/(img|uploads)/[\w.\-]+$#', $u)));
    if (count($imgs) > 8) fail(422, '8 photos maximum');
    return [
        'title' => str($b, 'title', 200, true), 'city' => str($b, 'city', 60, true),
        'quartier' => str($b, 'quartier', 100) ?? '', 'type' => $type, 'statut' => $statut, 'price' => $price,
        'rooms' => max(0, min(50, (int)($b['rooms'] ?? 1))), 'baths' => max(0, min(50, (int)($b['baths'] ?? 1))),
        'surface' => max(0, (int)($b['surface'] ?? 0)), 'desc' => str($b, 'desc', 5000, true), 'imgs' => $imgs,
    ];
}

function save_images(int $pid, array $imgs): void {
    db()->prepare('DELETE FROM property_images WHERE property_id=?')->execute([$pid]);
    $st = db()->prepare('INSERT INTO property_images (property_id,url,position) VALUES (?,?,?)');
    foreach ($imgs as $i => $u) $st->execute([$pid, $u, $i]);
}

function property_create(): never {
    $u = requireUser();
    $d = property_input();
    db()->beginTransaction();
    db()->prepare('INSERT INTO properties (owner_id,title,city,quartier,type,statut,price,rooms,baths,surface,description) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
        ->execute([$u['id'], $d['title'], $d['city'], $d['quartier'], $d['type'], $d['statut'], $d['price'], $d['rooms'], $d['baths'], $d['surface'], $d['desc']]);
    $id = (int)db()->lastInsertId();
    save_images($id, $d['imgs']);
    db()->commit();
    respond(fetchProperties('p.id=?', [$id])[0], 201);
}

function own_property(int $id): array {
    $u = requireUser();
    $st = db()->prepare('SELECT * FROM properties WHERE id=?');
    $st->execute([$id]);
    $p = $st->fetch() ?: fail(404, 'Annonce introuvable');
    if ((int)$p['owner_id'] !== (int)$u['id']) fail(403, 'Cette annonce ne vous appartient pas');
    return $p;
}

function property_update(int $id): never {
    own_property($id);
    $d = property_input();
    db()->beginTransaction();
    db()->prepare('UPDATE properties SET title=?,city=?,quartier=?,type=?,statut=?,price=?,rooms=?,baths=?,surface=?,description=? WHERE id=?')
        ->execute([$d['title'], $d['city'], $d['quartier'], $d['type'], $d['statut'], $d['price'], $d['rooms'], $d['baths'], $d['surface'], $d['desc'], $id]);
    save_images($id, $d['imgs']);
    db()->commit();
    respond(fetchProperties('p.id=?', [$id])[0]);
}

function property_delete(int $id): never {
    own_property($id);
    db()->prepare('DELETE FROM properties WHERE id=?')->execute([$id]);
    respond(['ok' => true]);
}

function my_properties(): never {
    respond(fetchProperties('p.owner_id=?', [requireUser()['id']]));
}

function compare(): never {
    $ids = array_slice(array_unique(array_filter(array_map('intval', explode(',', (string)($_GET['ids'] ?? ''))))), 0, 3);
    if (count($ids) < 2) fail(422, 'Choisissez au moins 2 biens à comparer');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $rows = fetchProperties("p.id IN ($in)", $ids);
    usort($rows, fn($a, $b) => array_search($a['id'], $ids) <=> array_search($b['id'], $ids));
    respond($rows);
}

function upload(): never {
    requireUser();
    $f = $_FILES['file'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) fail(422, 'Fichier manquant ou invalide');
    if ($f['size'] > 5 * 1024 * 1024) fail(422, 'Image trop lourde (5 Mo max)');
    $info = @getimagesize($f['tmp_name']);
    $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$info['mime'] ?? ''] ?? null;
    if (!$ext) fail(422, 'Formats acceptés : JPG, PNG, WEBP');
    $dir = __DIR__ . '/../public/uploads';
    if (!is_dir($dir)) mkdir($dir, 0775, true);
    $name = bin2hex(random_bytes(12)) . '.' . $ext;
    move_uploaded_file($f['tmp_name'], "$dir/$name") or fail(500, 'Échec de l\'enregistrement');
    respond(['url' => "/uploads/$name"], 201);
}

// ============================ FAVORIS ============================
function favorites_list(): never {
    $st = db()->prepare('SELECT property_id FROM favorites WHERE user_id=?');
    $st->execute([requireUser()['id']]);
    respond(array_map('intval', array_column($st->fetchAll(), 'property_id')));
}
function favorite_add(int $id): never {
    $u = requireUser();
    $st = db()->prepare('SELECT 1 FROM properties WHERE id=?');
    $st->execute([$id]);
    if (!$st->fetch()) fail(404, 'Annonce introuvable');
    db()->prepare(sqlInsertIgnore() . ' INTO favorites (user_id,property_id) VALUES (?,?)')->execute([$u['id'], $id]);
    respond(['ok' => true]);
}
function favorite_remove(int $id): never {
    db()->prepare('DELETE FROM favorites WHERE user_id=? AND property_id=?')->execute([requireUser()['id'], $id]);
    respond(['ok' => true]);
}

// ============================ AVIS (étoiles + commentaire) ============================
function reviews_list(int $pid): never {
    $st = db()->prepare('SELECT r.id,r.user_id,u.name AS author,r.rating,r.comment,r.created_at FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.property_id=? ORDER BY r.created_at DESC');
    $st->execute([$pid]);
    $rows = $st->fetchAll();
    foreach ($rows as &$r) { $r['id'] = (int)$r['id']; $r['user_id'] = (int)$r['user_id']; $r['rating'] = (int)$r['rating']; }
    unset($r); // important : casser la référence avant les boucles suivantes
    $n = count($rows);
    $avg = $n ? round(array_sum(array_column($rows, 'rating')) / $n, 1) : null;
    $dist = [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0];
    foreach ($rows as $r) $dist[$r['rating']]++;
    respond(['avg' => $avg, 'count' => $n, 'distribution' => $dist, 'reviews' => $rows]);
}

function review_save(int $pid): never {
    $u = requireUser();
    $st = db()->prepare('SELECT owner_id FROM properties WHERE id=?');
    $st->execute([$pid]);
    $p = $st->fetch() ?: fail(404, 'Annonce introuvable');
    if ((int)$p['owner_id'] === (int)$u['id']) fail(403, 'Vous ne pouvez pas noter votre propre annonce');
    $b = body();
    $rating = (int)($b['rating'] ?? 0);
    if ($rating < 1 || $rating > 5) fail(422, 'La note doit être entre 1 et 5');
    $comment = str($b, 'comment', 1000);
    db()->prepare('INSERT INTO reviews (property_id,user_id,rating,comment,created_at) VALUES (?,?,?,?,' . sqlNow() . ') ' . (isSqlite()
        ? 'ON CONFLICT(property_id,user_id) DO UPDATE SET rating=excluded.rating, comment=excluded.comment, created_at=excluded.created_at'
        : 'ON DUPLICATE KEY UPDATE rating=VALUES(rating), comment=VALUES(comment), created_at=VALUES(created_at)'))
        ->execute([$pid, $u['id'], $rating, $comment]);
    reviews_list($pid);
}

function review_delete(int $pid): never {
    db()->prepare('DELETE FROM reviews WHERE property_id=? AND user_id=?')->execute([$pid, requireUser()['id']]);
    reviews_list($pid);
}

// ============================ CRÉNEAUX + RÉSERVATION DE VISITE ============================
function slot_row(array $r): array {
    return ['id' => (int)$r['id'], 'property_id' => (int)$r['property_id'], 'starts_at' => $r['starts_at'], 'ends_at' => $r['ends_at'], 'is_booked' => (bool)$r['is_booked']];
}

function slots_list(int $pid): never {
    $st = db()->prepare('SELECT * FROM visit_slots WHERE property_id=? AND starts_at>' . sqlNow() . ' ORDER BY starts_at');
    $st->execute([$pid]);
    $rows = $st->fetchAll();
    $u = currentUser();
    $own = false;
    if ($u) {
        $o = db()->prepare('SELECT 1 FROM properties WHERE id=? AND owner_id=?');
        $o->execute([$pid, $u['id']]);
        $own = (bool)$o->fetch();
    }
    if (!$own) $rows = array_filter($rows, fn($r) => !$r['is_booked']);
    respond(array_map('slot_row', array_values($rows)));
}

// Le propriétaire génère des créneaux : date + heure début/fin + durée (minutes)
function slots_create(int $pid): never {
    own_property($pid);
    $b = body();
    $date = str($b, 'date', 10, true);
    $from = str($b, 'from', 5, true);
    $to = str($b, 'to', 5, true);
    $dur = (int)($b['duration'] ?? 30);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !preg_match('/^\d{2}:\d{2}$/', $from) || !preg_match('/^\d{2}:\d{2}$/', $to)) fail(422, 'Format date/heure invalide');
    if ($dur < 15 || $dur > 240) fail(422, 'Durée entre 15 et 240 minutes');
    $start = DateTime::createFromFormat('Y-m-d H:i', "$date $from");
    $end = DateTime::createFromFormat('Y-m-d H:i', "$date $to");
    if (!$start || !$end || $end <= $start) fail(422, 'Plage horaire invalide');
    if ($start < new DateTime()) fail(422, 'Choisissez une date future');
    $ins = db()->prepare(sqlInsertIgnore() . ' INTO visit_slots (property_id,starts_at,ends_at) VALUES (?,?,?)');
    $n = 0;
    for ($t = clone $start; $n < 50; $n++) {
        $e = (clone $t)->modify("+$dur minutes");
        if ($e > $end) break;
        $ins->execute([$pid, $t->format('Y-m-d H:i:s'), $e->format('Y-m-d H:i:s')]);
        $t = $e;
    }
    if ($n === 0) fail(422, 'La plage est plus courte que la durée d\'un créneau');
    slots_list($pid);
}

function slot_delete(int $sid): never {
    $u = requireUser();
    $st = db()->prepare('SELECT s.*,p.owner_id FROM visit_slots s JOIN properties p ON p.id=s.property_id WHERE s.id=?');
    $st->execute([$sid]);
    $s = $st->fetch() ?: fail(404, 'Créneau introuvable');
    if ((int)$s['owner_id'] !== (int)$u['id']) fail(403, 'Interdit');
    if ($s['is_booked']) fail(409, 'Créneau réservé : refusez d\'abord la visite');
    db()->prepare('DELETE FROM visit_slots WHERE id=?')->execute([$sid]);
    respond(['ok' => true]);
}

function slot_book(int $sid): never {
    $u = requireUser();
    $b = body();
    $pdo = db();
    beginTx($pdo);
    try {
        $st = $pdo->prepare('SELECT s.*,p.owner_id FROM visit_slots s JOIN properties p ON p.id=s.property_id WHERE s.id=?' . sqlForUpdate());
        $st->execute([$sid]);
        $s = $st->fetch() ?: fail(404, 'Créneau introuvable');
        if ((int)$s['owner_id'] === (int)$u['id']) fail(403, 'Vous ne pouvez pas visiter votre propre bien');
        if ($s['is_booked']) fail(409, 'Ce créneau vient d\'être réservé, choisissez-en un autre');
        if (new DateTime($s['starts_at']) <= new DateTime()) fail(422, 'Ce créneau est passé');
        $dup = $pdo->prepare("SELECT 1 FROM visits v JOIN visit_slots s ON s.id=v.slot_id WHERE v.visitor_id=? AND v.property_id=? AND v.status IN ('pending','confirmed') AND s.starts_at>" . sqlNow());
        $dup->execute([$u['id'], $s['property_id']]);
        if ($dup->fetch()) fail(409, 'Vous avez déjà une visite prévue pour ce bien');
        $pdo->prepare('UPDATE visit_slots SET is_booked=1 WHERE id=?')->execute([$sid]);
        $pdo->prepare('INSERT INTO visits (slot_id,property_id,visitor_id,phone,message) VALUES (?,?,?,?,?)')
            ->execute([$sid, $s['property_id'], $u['id'], str($b, 'phone', 30) ?? ($u['phone'] ?? null), str($b, 'message', 500)]);
        $id = (int)$pdo->lastInsertId();
        commitTx($pdo);
    } catch (Throwable $e) {
        rollbackTx($pdo);
        throw $e;
    }
    respond(['id' => $id, 'status' => 'pending'], 201);
}

function visit_base_sql(): string {
    return "SELECT v.id,v.status,v.message,v.phone AS visitor_phone,v.created_at,v.property_id,
                   s.starts_at,s.ends_at,p.title,p.city,p.quartier,
                   o.name AS owner_name,o.phone AS owner_phone,vu.name AS visitor_name,vu.email AS visitor_email
            FROM visits v
            JOIN visit_slots s ON s.id=v.slot_id
            JOIN properties p ON p.id=v.property_id
            JOIN users o ON o.id=p.owner_id
            JOIN users vu ON vu.id=v.visitor_id";
}

function visits_mine(): never {
    $st = db()->prepare(visit_base_sql() . ' WHERE v.visitor_id=? ORDER BY s.starts_at DESC');
    $st->execute([requireUser()['id']]);
    $rows = $st->fetchAll();
    foreach ($rows as &$r) { // téléphone du propriétaire visible seulement une fois la visite confirmée
        if ($r['status'] !== 'confirmed') $r['owner_phone'] = null;
        unset($r['visitor_email']);
    }
    unset($r);
    respond($rows);
}

function visits_received(): never {
    $st = db()->prepare(visit_base_sql() . ' WHERE p.owner_id=? ORDER BY s.starts_at DESC');
    $st->execute([requireUser()['id']]);
    respond($st->fetchAll());
}

function visit_update(int $vid): never {
    $u = requireUser();
    $new = (string)(body()['status'] ?? '');
    $pdo = db();
    beginTx($pdo);
    try {
    $st = $pdo->prepare('SELECT v.*,p.owner_id FROM visits v JOIN properties p ON p.id=v.property_id WHERE v.id=?' . sqlForUpdate());
    $st->execute([$vid]);
    $v = $st->fetch() ?: fail(404, 'Visite introuvable');
    $isOwner = (int)$v['owner_id'] === (int)$u['id'];
    $isVisitor = (int)$v['visitor_id'] === (int)$u['id'];
    $allowed = ($isOwner && in_array($new, ['confirmed', 'refused'], true)) || ($isVisitor && $new === 'cancelled');
    if (!$allowed) fail(403, 'Action non autorisée');
    if (!in_array($v['status'], ['pending', 'confirmed'], true)) fail(409, 'Cette visite est déjà clôturée');
    $pdo->prepare('UPDATE visits SET status=? WHERE id=?')->execute([$new, $vid]);
    if (in_array($new, ['refused', 'cancelled'], true)) // le créneau redevient disponible
        $pdo->prepare('UPDATE visit_slots SET is_booked=0 WHERE id=?')->execute([$v['slot_id']]);
    commitTx($pdo);
    } catch (Throwable $e) { rollbackTx($pdo); throw $e; }
    respond(['id' => $vid, 'status' => $new]);
}

// ============================ MESSAGES (contact / demande sur un bien) ============================
function message_create(): never {
    $b = body();
    $u = currentUser();
    $pid = !empty($b['property_id']) ? (int)$b['property_id'] : null;
    if ($pid) {
        $c = db()->prepare('SELECT 1 FROM properties WHERE id=?');
        $c->execute([$pid]);
        if (!$c->fetch()) fail(404, 'Annonce introuvable');
    }
    $email = str($b, 'email', 150);
    if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Email invalide');
    db()->prepare('INSERT INTO messages (property_id,user_id,name,email,phone,subject,body) VALUES (?,?,?,?,?,?,?)')
        ->execute([$pid, $u['id'] ?? null, str($b, 'name', 100, true), $email, str($b, 'phone', 30), str($b, 'subject', 100), str($b, 'message', 3000, true)]);
    respond(['ok' => true], 201);
}
