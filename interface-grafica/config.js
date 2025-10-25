import dotenv from "dotenv";
dotenv.config();

// Exportación en formato ES Module
export const MERCADOPAGO_API_KEY = process.env.MERCADOPAGO_API_KEY || "TU_TOKEN_AQUI";
