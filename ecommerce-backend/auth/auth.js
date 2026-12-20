import express from "express";
import UserModel from "../models/user.js";
import jwt from "jsonwebtoken";
import jwtVerify from "../middlewares/jwt.js"

const router = express.Router();

router.post("/sign-up", async (req, res) => {
    //  User registration

    // Get user_email and password fetch from req body. 
    const { user_email, password } = req.body;

    try {
        const newUser = await UserModel.create({
            user_email: user_email,
            password: password,
        })

        res.status(200).json({
            success: true,
            message: "request processed succesfully",
            user_email: newUser.user_email,
        })
    } catch (err) {
        console.log("error creating new user while sign up", err.message);
        res.status(500).json({
            success: false,
            message: "error creating new user while sign up"
        });
    }

})

router.post("/sign-in", async (req, res) => {

    try {
        //  Check the existence of the user who is trying to log in
        const { user_email, password } = req.body;

        const user = await UserModel.findOne({ user_email: user_email }).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "user does not exist, please first sign up on our application"
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "user_email or password is incorrect"
            });
        }

        const jwtToken = jwt.sign(
            { user_email: user_email, user_id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
        );

        res.status(200).json(
            { message: 'Login successful', token: jwtToken }
        );

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }

})

router.get("/test-jwt", jwtVerify, (req, res) => {
    console.log(req.decodedToken);
    return res.status(200).json({});
})

export default router;