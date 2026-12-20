import mongoose from "mongoose";

const { model, Schema } = mongoose;

const productSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        required: true,
    },
    ratings: {
        type: Number,
    },
    image: {
        type: String,
        required: true,
    },
},
    {
        timestamps: {
            createdAt: 'created_at', // Custom field name
            updatedAt: 'updated_at', // Custom field name
        },
        versionKey: false,
    },
);

export default model("product", productSchema);
export { productSchema }
