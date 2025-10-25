<?php
include("conexion.php");
header("Content-Type: application/json");

$accion = $_GET["accion"] ?? "";

switch ($accion) {
    case "listar":
        $usuario_id = $_GET["usuario_id"];
        $sql = "SELECT * FROM gastos WHERE usuario_id=$usuario_id ORDER BY fecha DESC";
        $result = $conexion->query($sql);
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    case "agregar":
        $usuario_id = $_POST["usuario_id"];
        $descripcion = $_POST["descripcion"];
        $monto = $_POST["monto"];
        $categoria = $_POST["categoria"];

        $sql = "INSERT INTO gastos (usuario_id, descripcion, monto, categoria)
                VALUES ('$usuario_id', '$descripcion', '$monto', '$categoria')";
        $conexion->query($sql);
        echo json_encode(["estado" => "ok"]);
        break;

    case "eliminar":
        $id = $_POST["id"];
        $conexion->query("DELETE FROM gastos WHERE id=$id");
        echo json_encode(["estado" => "ok"]);
        break;
}
?>
