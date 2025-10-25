export default class Usuario {
    constructor(correo, contrasena, nombre, tipo = "Gratis") {
        this.id = Date.now() + Math.floor(Math.random() * 1000);
        this.correo = correo;
        this.contrasena = contrasena;
        this.nombre = nombre;
        this.tipo = tipo;
        this.telefono = "";
        this.fotoPerfil = "";
        this.moneda = "USD";
        this.idioma = "es";
        this.tema = "oscuro";
        this.notificaciones = true;
        this.dosFactores = false;
        this.fechaRegistro = new Date().toISOString();
    }

    validarLogin(correo, contrasena) {
        console.log('Validando:', correo, contrasena);
        console.log('Contra usuario:', this.correo, this.contrasena);
        return this.correo === correo && this.contrasena === contrasena;
    }

    cambiarContrasena(actual, nueva) {
        if (this.contrasena === actual) {
            this.contrasena = nueva;
            this.guardar();
            return true;
        }
        return false;
    }

    actualizarPerfil(datos) {
        Object.keys(datos).forEach(key => {
            if (this.hasOwnProperty(key) && key !== 'id' && key !== 'contrasena') {
                this[key] = datos[key];
            }
        });
        this.guardar();
    }

    guardar() {
        console.log('Guardando usuario:', this);
        localStorage.setItem("usuario", JSON.stringify(this));
    }

    static cargar() {
        try {
            const data = localStorage.getItem("usuario");
            console.log('Datos raw de usuario:', data);
            
            if (!data) {
                console.log('No hay usuario en localStorage');
                return null;
            }
            
            const parsedData = JSON.parse(data);
            console.log('Usuario parseado:', parsedData);
            
            const usuario = new Usuario(
                parsedData.correo, 
                parsedData.contrasena, 
                parsedData.nombre, 
                parsedData.tipo
            );
            
            // Copiar todas las propiedades
            Object.keys(parsedData).forEach(key => {
                usuario[key] = parsedData[key];
            });
            
            console.log('Usuario cargado exitosamente:', usuario);
            return usuario;
        } catch (error) {
            console.error('Error cargando usuario:', error);
            return null;
        }
    }

    static cerrarSesion() {
        localStorage.removeItem("usuario");
        localStorage.removeItem("finanzas");
        localStorage.removeItem("tarjetas");
    }
}