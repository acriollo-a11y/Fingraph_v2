import { Router } from "express";
import { createOrder } from "../Controlador/payment.controller.js";

const router = Router();

// ✅ Crear una orden en Stripe
router.post("/create-order", createOrder);

// ✅ Página de éxito y cancelación
router.get("/success", (req, res) => {
  res.send(`
    <h1>✅ Pago completado con éxito</h1>
    <p>Gracias por tu compra. Tu plan ha sido actualizado correctamente.</p>
    <a href="http://localhost/app_fingraph/interface-grafica/Vista/dashboard.html">Volver al panel</a>
  `);
});

router.get("/cancel", (req, res) => {
  res.send(`
    <h1>❌ Pago cancelado</h1>
    <p>No se completó el pago. Puedes intentarlo nuevamente.</p>
    <a href="http://localhost/app_fingraph/interface-grafica/Vista/dashboard.html">Volver al panel</a>
  `);
});

export default router;
