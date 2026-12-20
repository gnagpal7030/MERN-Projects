import mongoose from "mongoose";

const { model, Schema } = mongoose;

const cartItemSchema = new Schema(
    {
        product_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "product", // Matches your model("product", ...) name
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
        },
    },
    { _id: false }, // Prevents Mongoose from creating unnecessary sub-document IDs
);

const cartSchema = new Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            unique: true,
            sparse: true,
        },

        items: [cartItemSchema],

        expiresAt: {
            type: Date,
            default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
    },
    { timestamps: true, versionKey: false }

);

export default model('cart', cartSchema);