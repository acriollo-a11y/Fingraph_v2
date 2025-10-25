<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include("conexion.php");

// Manejar preflight request
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Obtener datos del POST
$data = json_decode(file_get_contents('php://input'), true);

// Si no llega JSON, usar POST normal
if (!$data) {
    $data = $_POST;
}

$descripcion = $data['descripcion'] ?? null;
$monto = $data['monto'] ?? null;
$categoria = $data['categoria'] ?? null;
$usuario_id = $data['usuario_id'] ?? 1; // Por defecto usuario 1

if (!$descripcion || !$monto || !$categoria) {
    http_response_code(400);
    echo json_encode(["error" => "❌ Faltan datos requeridos"]);
    exit();
}

// Consulta preparada para seguridad
$sql = "INSERT INTO gastos (usuario_id, descripcion, monto, categoria, fecha) VALUES (?, ?, ?, ?, NOW())";
$stmt = $conexion->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "❌ Error al preparar consulta: " . $conexion->error]);
    exit();
}

$stmt->bind_param("isds", $usuario_id, $descripcion, $monto, $categoria);

if ($stmt->execute()) {
    echo json_encode(["success" => "✅ Gasto agregado exitosamente"]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "❌ Error al agregar gasto: " . $stmt->error]);
}

$stmt->close();
$conexion->close();
?>