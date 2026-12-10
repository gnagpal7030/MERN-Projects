import express from "express";
import ProductControler from "../controller/products/product.js";
import jwt from "../middlewares/jwt.js";

const router = express.Router();

// Admin routes
router.post("/admin/products", jwt, ProductControler.createProducts);
router.delete("/admin/products/:id", jwt, ProductControler.deleteProduct);
router.put("/admin/products", jwt, ProductControler.getProducts);
router.patch("/admin/products",jwt, ProductControler.updateProduct);

// User Routes
router.get("/products", ProductControler.getProducts);

export default router;