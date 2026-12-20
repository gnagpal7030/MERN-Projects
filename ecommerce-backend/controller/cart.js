import cartModel from "../models/cart.js";

export default class CartController {
    static addToCart = async (req, res) => {

        const { user_id, items } = req.body;

        try {

            let cart = await cartModel.findOne({ user_id: user_id });

            if (!cart) {
                cart = new cartModel({ user_id: user_id, items: items });
            } else {
                for (const item of items) {
                    const existing = cart.items.find(
                        (ele) => ele.product_id.toString() === item.product_id
                    );

                    if (existing) {
                        existing.quantity += item.quantity;
                    } else {
                        cart.items.push(item);
                    }
                }
            }
            await cart.save();
        } catch (err) {
            console.log(err);
            return res.status(500).json({
                message: "request not processed",
                success: false,
                error: err,
            })
        }

        res.status(201).json({
            message: "request is processed",
            success: true,
        });
    }


    static getCart = async (req, res) => {
        try {
            const userId = req.body.user_id;

            const cart = await cartModel.findOne({ user_id: userId })
                .populate({
                    path: "items.product_id",
                    select: "name description price", // Only fetch needed fields
                })
                .lean();

            if (!cart) {
                return res.status(200).json({ items: [] });
            }

            // Format items into your exact structure (and skip deleted products if any)
            const formattedItems = cart.items
                .filter((item) => item.product_id !== null)
                .map((item) => ({
                    product_id: item.product_id._id,
                    name: item.product_id.name,
                    description: item.product_id.description,
                    price: item.product_id.price,
                    quantity: item.quantity,
                }));

            // Calculate total bill
            let totalPayableAmountInRs = 0;
            for (let item of formattedItems) {
                totalPayableAmountInRs += item.price;
            }

            return res.status(200).json({
                cart_id: cart._id,
                items: formattedItems,
                total_payable: totalPayableAmountInRs,
            });
        } catch (error) {
            return res.status(500).json({ message: "Failed to fetch cart", error: error.message });
        }
    };

}