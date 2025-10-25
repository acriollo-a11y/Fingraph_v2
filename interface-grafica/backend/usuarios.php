<?php
include("conexion.php");
header("Content-Type: application/json");

$accion = $_GET["accion"] ?? "";

switch ($accion) {
    case "login":
        $correo = $_POST["correo"] ?? "";
        $contrasena = $_POST["contrasena"] ?? "";

        $sql = "SELECT * FROM usuarios WHERE correo='$correo' AND contrasena='$contrasena'";
        $result = $conexion->query($sql);

        if ($result->num_rows > 0) {
            $usuario = $result->fetch_assoc();
            echo json_encode(["estado" => "ok", "usuario" => $usuario]);
        } else {
            echo json_encode(["estado" => "error", "mensaje" => "Usuario o contraseña incorrectos"]);
        }
        break;

    default:
        echo json_encode(["estado" => "error", "mensaje" => "Acción no válida"]);
}
?>
