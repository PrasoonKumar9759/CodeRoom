import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import authRoutes from './routes/auth.routes.js'
import roomRoutes from './routes/room.routes.js'
const app=express();

app.use(
    cors({
        origin:process.env.CLIENT_URL,
        credentials:true
    })
);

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