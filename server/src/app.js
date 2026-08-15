import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import roomRoutes from './routes/room.routes.js'
const app=express();

app.use(cors({
    origin: "http://localhost:5173",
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
export default app;