<?php
include("conexion.php");

echo "✅ Conexión exitosa a la base de datos!<br>";

// Probar consulta de usuarios
$sql = "SELECT COUNT(*) as total FROM usuarios";
$result = $conexion->query($sql);
$row = $result->fetch_assoc();
echo "Total usuarios: " . $row['total'] . "<br>";

// Probar consulta de ingresos
$sql = "SELECT SUM(monto) as total_ingresos FROM ingresos WHERE usuario_id = 1";
$result = $conexion->query($sql);
$row = $result->fetch_assoc();
echo "Total ingresos usuario 1: $" . $row['total_ingresos'] . "<br>";

$conexion->close();
?>
