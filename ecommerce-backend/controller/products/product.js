import product from "../../models/product.js";
import mongoose from "mongoose";

export default class ProductControler {
    static createProducts = async (req, res) => {
        // decode data from req.body

        const { data } = req.body;

        if (!data) {
            return res.status(400).json({
                success: false,
                messsage: "request body missing",
            });
        }

        try {
            const result = await product.insertMany(data);
            res.status(200).json({
                sucess: true,
                message: "request was successful",
                data: result,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "request was unsucessfull",
            })
        }
    }

    static getProducts = async (req, res) => {
        try {
            const result = await product.find();
            res.status(200).json({
                sucess: true,
                message: "request was successful",
                data: result,
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: "request was unsucessfull",
            })
        }
    }

    static deleteProduct = async (req, res) => {
        const productID = req.params.id;

        console.log(productID);

        if (!productID || !mongoose.isValidObjectId(productID)) {
            return res.status(400).json({
                success: false,
                messsage: "id should be a valid mongoDB objectID",
            });
        }

        try {
            const deletedDocument = await product.findByIdAndDelete(productID);

            if (!deletedDocument) {
                return res.status(404).json({
                    sucess: false,
                    message: "document does not exist",
                });
            }

            res.status(200).json({
                sucess: true,
                message: "document deleted sucessfully",
                data: deletedDocument,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "request was unsucessfull",
            })
        }
    }

    static updateProduct = async (req, res) => {
        const { data } = req.body;

        if (!data) {
            return res.status(400).json({
                success: false,
                messsage: "request body missing",
            });
        }

        try {
            const { id }=req.params;
            const updatedProduct=await product.findByIsAndUpdate{
                id,
                {$set: data},
                {
                    new: true,
                    runValidators: true
                }
            );
                if(!updatedProduct){
                    return res.status(404).json({
                        success:false,
                        message:"Product not found"
                    });
                }
                return res.status(202).json({
                    success:true,
                    message:"product updated successfully",
                    data:updatedProduct
                });
                    
            
            // TODO: update logic
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "request was unsucessfull",
            })
        }
    }
}
