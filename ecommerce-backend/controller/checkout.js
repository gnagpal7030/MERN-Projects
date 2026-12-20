import crypto from "crypto";
import { razorpay } from "../razorpay/config.js";

export default class CheckoutController {
    // 1. Create Order Endpoint (POST /api/payment/create-order)
    static createOrder = async (req, res) => {
        try {
            // In production, fetch cart from MongoDB using req.user.id and calculate total
            const amountInINR = req.body.amount ?? 0;

            const options = {
                amount: amountInINR * 100, // Razorpay expects amount in paise
                currency: "INR",
                receipt: `receipt_${Date.now()}`,
            };

            const order = await razorpay.orders.create(options);

            // Optional: Save order in your MongoDB Order collection with status: "pending"
            res.status(200).json({
                success: true,
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    };

    // 2. Verify Payment Endpoint (POST /api/payment/verify)
    static verifyPayment = async (req, res) => {
        try {
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

            if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
                return res.status(400).json({ success: false, message: "Missing payment details" });
            }

            // Generate expected signature using your Key Secret
            const signBody = `${razorpay_order_id}|${razorpay_payment_id}`;
            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(signBody)
                .digest("hex");

            if (expectedSignature !== razorpay_signature) {
                return res.status(400).json({ success: false, message: "Invalid payment signature" });
            }

            // Payment verified: update order status to "paid" in MongoDB and clear user's cart
            res.status(200).json({
                success: true,
                message: "Payment verified successfully",
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    };

    // 1. Create Payment Link (POST /api/payment/create-link)
    static createPaymentLink = async (req, res) => {
        try {
            const amountInINR = req.body.amount || 0;

            const paymentLink = await razorpay.paymentLink.create({
                amount: amountInINR * 100, // Amount in paise
                currency: "INR",
                description: "E-Commerce Cart Payment",
                reference_id: `ref_${Date.now()}`, // Must be unique per link
                customer: {
                    name: "Test User",
                    email: "test@example.com",
                    contact: "+91989767568",
                },
                notify: {
                    sms: false,
                    email: false,
                },
                // Razorpay redirects the browser here with query params after payment
                callback_url: "http://localhost:5000/api/payment/link-callback",
                callback_method: "get",
            });

            res.status(200).json({
                success: true,
                paymentUrl: paymentLink.short_url, // Open this link in your browser!
                paymentLinkId: paymentLink.id,
            });
        } catch (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error.message });
        }
    };

    // 2. Verify Callback Signature (GET /api/payment/link-callback)
    static verifyPaymentLink = async (req, res) => {
        try {
            const {
                razorpay_payment_id,
                razorpay_payment_link_id,
                razorpay_payment_link_reference_id,
                razorpay_payment_link_status,
                razorpay_signature,
            } = req.query;

            // Payment Links use a 4-part payload separated by pipes (|)
            const signBody = [
                razorpay_payment_link_id,
                razorpay_payment_link_reference_id,
                razorpay_payment_link_status,
                razorpay_payment_id,
            ].join("|");

            const expectedSignature = crypto
                .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
                .update(signBody)
                .digest("hex");

            if (expectedSignature !== razorpay_signature) {
                return res.status(400).json({ success: false, message: "Invalid signature" });
            }

            // Payment verified! Update order status to "paid" in MongoDB and clear cart
            res.status(200).json({
                success: true,
                message: "Payment Link verified successfully",
                paymentId: razorpay_payment_id,
                status: razorpay_payment_link_status,
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    };

}

