<?php
// Usage : php install.php   (crée les tables, le compte agent de démo et les annonces de démo)
require __DIR__ . '/src/bootstrap.php';
$pdo = db();
$pdo->exec(file_get_contents(__DIR__ . '/database/' . (isSqlite() ? 'schema_sqlite.sql' : 'schema.sql')));
echo 'Tables créées (' . (isSqlite() ? 'SQLite' : 'MySQL') . ").\n";

$has = $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
if ($has == 0) {
    $pdo->prepare('INSERT INTO users (id,name,email,phone,password_hash) VALUES (1,?,?,?,?)')
        ->execute(['Agence Dari', 'agent@dari.ma', '+212600000000', password_hash('dari1234', PASSWORD_DEFAULT)]);
    $pdo->exec(file_get_contents(__DIR__ . '/database/seed_properties.sql'));
    echo "Données de démo insérées. Compte agent : agent@dari.ma / dari1234\n";
} else {
    echo "Base déjà remplie, seed ignoré.\n";
}
