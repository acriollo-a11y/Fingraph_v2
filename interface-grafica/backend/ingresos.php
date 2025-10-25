<?php
include("conexion.php");
header("Content-Type: application/json");

$accion = $_GET["accion"] ?? "";

switch ($accion) {
    case "listar":
        $usuario_id = $_GET["usuario_id"];
        $sql = "SELECT * FROM ingresos WHERE usuario_id=$usuario_id ORDER BY fecha DESC";
        $result = $conexion->query($sql);
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    case "agregar":
        $usuario_id = $_POST["usuario_id"];
        $descripcion = $_POST["descripcion"];
        $monto = $_POST["monto"];
        $fuente = $_POST["fuente"];

        $sql = "INSERT INTO ingresos (usuario_id, descripcion, monto, fuente)
                VALUES ('$usuario_id', '$descripcion', '$monto', '$fuente')";
        $conexion->query($sql);
        echo json_encode(["estado" => "ok"]);
        break;

    case "eliminar":
        $id = $_POST["id"];
        $conexion->query("DELETE FROM ingresos WHERE id=$id");
        echo json_encode(["estado" => "ok"]);
        break;
}
?>
