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

// Obtener datos
$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    $data = $_POST;
}

$descripcion = $data['descripcion'] ?? null;
$monto = $data['monto'] ?? null;
$fuente = $data['fuente'] ?? null;
$usuario_id = $data['usuario_id'] ?? 1;

if (!$descripcion || !$monto || !$fuente) {
    http_response_code(400);
    echo json_encode(["error" => "❌ Faltan datos: descripcion, monto o fuente"]);
    exit();
}

// Consulta preparada
$sql = "INSERT INTO ingresos (usuario_id, descripcion, monto, fuente, fecha) VALUES (?, ?, ?, ?, NOW())";
$stmt = $conexion->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "❌ Error al preparar consulta: " . $conexion->error]);
    exit();
}

$stmt->bind_param("isds", $usuario_id, $descripcion, $monto, $fuente);

if ($stmt->execute()) {
    echo json_encode(["success" => "✅ Ingreso agregado exitosamente"]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "❌ Error al agregar ingreso: " . $stmt->error]);
}

$stmt->close();
$conexion->close();
?>