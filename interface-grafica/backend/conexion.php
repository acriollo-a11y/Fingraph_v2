<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "fingraph_db";

// Crear conexión
$conexion = new mysqli($servername, $username, $password, $dbname);

// Verificar conexión
if ($conexion->connect_error) {
    http_response_code(500);
    die(json_encode(["error" => "❌ Error de conexión: " . $conexion->connect_error]));
}

// Configurar charset
$conexion->set_charset("utf8mb4");
?>