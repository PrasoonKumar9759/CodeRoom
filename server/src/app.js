import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import roomRoutes from './routes/room.routes.js'
import mongoose from 'mongoose'
const app=express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/',(req,res)=>{
    res.json({
        success:true,
        message:"Realtime code editor API",
    })
})

app.use('/api/auth',authRoutes);
app.use('/api/rooms',roomRoutes);

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.statusCode
        || (error.code === 11000 ? 409 : null)
        || (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError ? 400 : null)
        || (error.type === "entity.parse.failed" ? 400 : null)
        || error.status
        || 500;
    const message = statusCode >= 500
        ? "Internal server error"
        : error.code === 11000
            ? "An account with this email already exists"
            : error.type === "entity.parse.failed"
                ? "Invalid JSON request body"
                : error.message;

    if (statusCode >= 500) {
        console.error("Request failed:", error);
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
});

export default app;