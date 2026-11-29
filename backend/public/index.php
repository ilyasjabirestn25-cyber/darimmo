<?php
declare(strict_types=1);

// Serveur de dev PHP : laisser passer les fichiers statiques (uploads)
if (PHP_SAPI === 'cli-server') {
    $f = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (is_file($f)) return false;
}

require __DIR__ . '/../src/bootstrap.php';
require __DIR__ . '/../src/routes.php';

// CORS (utile seulement si le front est sur un autre domaine ; avec le proxy Vite ce n'est pas nécessaire)
$origin = cfg('FRONTEND_ORIGIN', 'http://localhost:5173');
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$path = '/' . trim(preg_replace('#^/api#', '', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/');
$method = $_SERVER['REQUEST_METHOD'];

// [méthode, motif, fonction]
$routes = [
    ['POST', '#^/auth/register$#', 'auth_register'],
    ['POST', '#^/auth/login$#', 'auth_login'],
    ['POST', '#^/auth/logout$#', 'auth_logout'],
    ['GET',  '#^/auth/me$#', 'auth_me'],

    ['GET',  '#^/properties$#', 'properties_list'],
    ['POST', '#^/properties$#', 'property_create'],
    ['GET',  '#^/properties/(\d+)$#', 'property_get'],
    ['PUT',  '#^/properties/(\d+)$#', 'property_update'],
    ['DELETE', '#^/properties/(\d+)$#', 'property_delete'],
    ['GET',  '#^/my/properties$#', 'my_properties'],
    ['GET',  '#^/compare$#', 'compare'],
    ['POST', '#^/uploads$#', 'upload'],

    ['GET',  '#^/favorites$#', 'favorites_list'],
    ['PUT',  '#^/favorites/(\d+)$#', 'favorite_add'],
    ['DELETE', '#^/favorites/(\d+)$#', 'favorite_remove'],

    ['GET',  '#^/properties/(\d+)/reviews$#', 'reviews_list'],
    ['POST', '#^/properties/(\d+)/reviews$#', 'review_save'],
    ['DELETE', '#^/properties/(\d+)/reviews$#', 'review_delete'],

    ['GET',  '#^/properties/(\d+)/slots$#', 'slots_list'],
    ['POST', '#^/properties/(\d+)/slots$#', 'slots_create'],
    ['DELETE', '#^/slots/(\d+)$#', 'slot_delete'],
    ['POST', '#^/slots/(\d+)/book$#', 'slot_book'],

    ['GET',  '#^/visits/mine$#', 'visits_mine'],
    ['GET',  '#^/visits/received$#', 'visits_received'],
    ['PATCH', '#^/visits/(\d+)$#', 'visit_update'],

    ['POST', '#^/messages$#', 'message_create'],
];

try {
    $pathMatched = false;
    foreach ($routes as [$m, $re, $fn]) {
        if (preg_match($re, $path, $mt)) {
            $pathMatched = true;
            if ($m !== $method) continue;
            array_shift($mt);
            $fn(...array_map('intval', $mt));
        }
    }
    fail($pathMatched ? 405 : 404, $pathMatched ? 'Méthode non autorisée' : 'Route inconnue');
} catch (HttpError $e) {
    respond(['error' => $e->getMessage()], $e->status);
} catch (Throwable $e) {
    error_log($e->getMessage() . "\n" . $e->getTraceAsString());
    respond(['error' => 'Erreur serveur'], 500);
}
