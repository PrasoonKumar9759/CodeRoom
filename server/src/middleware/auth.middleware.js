import jwt from 'jsonwebtoken'
import User from "../models/User.js"
export const protect=async (req,res,next)=>{
    // Check Authorization header
    const authHeader=req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
    }

    // Extract token
    const token=authHeader.split(" ")[1];

   try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
        throw new Error("Unauthorized");
    }

    req.user = user;

    next();

} catch (error) {

    throw new Error("Unauthorized");

}
}