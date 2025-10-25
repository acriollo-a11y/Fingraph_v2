<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

include("conexion.php");

// Manejar preflight request
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Obtener usuario_id del request (por defecto 1)
$usuario_id = $_GET['usuario_id'] ?? 1;

// Obtener totales de ingresos y gastos para el usuario específico
$sqlIngresos = "SELECT IFNULL(SUM(monto), 0) AS totalIngresos FROM ingresos WHERE usuario_id = ?";
$sqlGastos = "SELECT IFNULL(SUM(monto), 0) AS totalGastos FROM gastos WHERE usuario_id = ?";

// Preparar y ejecutar consulta de ingresos
$stmtIngresos = $conexion->prepare($sqlIngresos);
$stmtIngresos->bind_param("i", $usuario_id);
$stmtIngresos->execute();
$resIngresos = $stmtIngresos->get_result();
$totalIngresos = $resIngresos->fetch_assoc()['totalIngresos'];
$stmtIngresos->close();

// Preparar y ejecutar consulta de gastos
$stmtGastos = $conexion->prepare($sqlGastos);
$stmtGastos->bind_param("i", $usuario_id);
$stmtGastos->execute();
$resGastos = $stmtGastos->get_result();
$totalGastos = $resGastos->fetch_assoc()['totalGastos'];
$stmtGastos->close();

$balance = $totalIngresos - $totalGastos;

// Últimas transacciones
$sqlTrans = "
    (SELECT id, descripcion, monto, 'Ingreso' AS tipo, fecha FROM ingresos WHERE usuario_id = ?)
    UNION ALL
    (SELECT id, descripcion, monto, 'Gasto' AS tipo, fecha FROM gastos WHERE usuario_id = ?)
    ORDER BY fecha DESC
    LIMIT 5
";

$stmtTrans = $conexion->prepare($sqlTrans);
$stmtTrans->bind_param("ii", $usuario_id, $usuario_id);
$stmtTrans->execute();
$resTrans = $stmtTrans->get_result();

$transacciones = [];
while ($row = $resTrans->fetch_assoc()) {
    $transacciones[] = $row;
}
$stmtTrans->close();

// Devolver respuesta JSON
echo json_encode([
    "success" => true,
    "totalIngresos" => floatval($totalIngresos),
    "totalGastos" => floatval($totalGastos),
    "balance" => floatval($balance),
    "transacciones" => $transacciones,
    "usuario_id" => $usuario_id
]);

$conexion->close();
?>