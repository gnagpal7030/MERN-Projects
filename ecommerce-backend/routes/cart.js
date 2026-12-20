import express from "express";
import jwt from "../middlewares/jwt.js";
import CartController from "../controller/cart.js";

const router = express.Router();

router.post("/cart", jwt, CartController.addToCart);
router.get("/cart", jwt, CartController.getCart);

export default router;