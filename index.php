<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once 'conexion.php';

if (!$conn) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión a la base de datos."]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$request = $_SERVER['REQUEST_URI'];

$parsedUrl = parse_url($request, PHP_URL_PATH);
$segments = explode('/', trim($parsedUrl, '/'));

$indexPosition = array_search('index.php', $segments);

// El siguiente segmento será tu endpoint: "drivers", "routes", "stops"
$endpoint = $segments[$indexPosition + 1] ?? null;

switch ($endpoint) {
    case 'drivers':
        require_once 'endpoints/drivers.php';
        break;

    case 'routes':
        require_once 'endpoints/routes.php';
        break;

    case 'stops':
        require_once 'endpoints/stops.php';
        break;

    default:
        http_response_code(404);
        echo json_encode(["error" => "Endpoint no encontrado."]);
        break;
}
?>