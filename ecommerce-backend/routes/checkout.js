import express from "express";
import CheckoutController from "../controller/checkout.js";
import jwt from "../middlewares/jwt.js";

const router = express.Router();

router.post("/checkout", jwt, CheckoutController.createOrder);
router.post("/create-link", jwt, CheckoutController.createPaymentLink);
router.get("/link-callback", jwt, CheckoutController.verifyPaymentLink);

export default router;
