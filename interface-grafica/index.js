import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import paymentRoutes from "./routes/payment.routes.js";
import path from "path";
import { fileURLToPath } from "url";


// 🔐 Cargar variables de entorno (.env)
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir los archivos estáticos del frontend
app.use(express.static(path.join(__dirname, "Vista")));


// Verificar si la clave de Stripe se cargó correctamente
if (process.env.STRIPE_SECRET_KEY) {
  console.log("🔑 Stripe key: Cargada correctamente ✅");
} else {
  console.log("⚠️  Stripe key: No encontrada. Revisa tu archivo .env");
}

// ✅ Rutas para Stripe (antes eran de Mercado Pago)
app.use("/api", paymentRoutes);

// Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});
