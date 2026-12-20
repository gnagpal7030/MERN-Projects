import "dotenv/config";
import express from "express"
import authRouter from "./auth/auth.js"
import { API_VERSION, API_PREFIX } from "./constants/api.js";
import connectToDB from "./database/mongodb.js"
import { cartRouter, productRouter, checkoutRouter } from "./routes/index.js"

const app = express();
const PORT = process.env.APP_PORT || 3000;

connectToDB();

app.use(express.json());
app.use(`${API_PREFIX}/${API_VERSION}`, authRouter)
app.use(`${API_PREFIX}/${API_VERSION}`, productRouter)
app.use(`${API_PREFIX}/${API_VERSION}`, cartRouter)
app.use(`${API_PREFIX}/${API_VERSION}`, checkoutRouter)

app.listen(PORT, () => {
    console.log(`Server has started on the PORT: ${PORT}`);
})