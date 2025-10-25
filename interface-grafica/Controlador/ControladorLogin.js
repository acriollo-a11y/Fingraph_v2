document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const correo = document.getElementById("email").value.trim();
        const contrasena = document.getElementById("password").value.trim();

        if (!correo || !contrasena) {
            alert("Por favor completa todos los campos.");
            return;
        }

        const formData = new FormData();
        formData.append("correo", correo);
        formData.append("contrasena", contrasena);

        try {
            const response = await fetch(
                "http://localhost/app_fingraph/interface-grafica/backend/usuarios.php?accion=login",
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await response.json();

            if (data.estado === "ok") {
                localStorage.setItem("usuario", JSON.stringify(data.usuario));
                alert("✅ Inicio de sesión exitoso");
                window.location.href = "dashboard.html";
            } else {
                alert("❌ " + data.mensaje);
            }
        } catch (error) {
            console.error("Error en la conexión:", error);
            alert("❌ No se pudo conectar con el servidor.");
        }
    });
});
