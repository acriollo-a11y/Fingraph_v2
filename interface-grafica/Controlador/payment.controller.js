import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

// Inicializa Stripe con tu clave secreta
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createOrder = async (req, res) => {
  try {
    const amount = 29900; // 💰 Precio del plan (COP)
    const description = "Plan Premium Fingraph";

    // Crea la sesión de pago
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "cop",
            product_data: { name: description },
            unit_amount: amount * 100, // Stripe usa centavos
          },
          quantity: 1,
        },
      ],
      // 🔁 Después del pago vuelve al login (no usamos success.html)
      success_url: "http://localhost/app_fingraph/interface-grafica/Vista/login.html?status=success",
      cancel_url: "http://localhost/app_fingraph/interface-grafica/Vista/dashboard.html?status=cancel",
    });

    // 🧾 Mostrar detalles del pago en la terminal
    console.log("✅ Nueva sesión de pago creada:");
    console.log(`💳 ID: ${session.id}`);
    console.log(`💰 Monto: ${amount} COP`);
    console.log(`📦 Descripción: ${description}`);

    // Enviar la URL al frontend
    res.json({ url: session.url, amount, description });
  } catch (error) {
    console.error("❌ Error al crear la orden:", error.message);
    res.status(500).json({ error: error.message });
  }
};
