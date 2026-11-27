import jwt from "jsonwebtoken";
import User from "../models/User.js";

const rejectUnauthorized = (res) => res.status(401).json({
    success: false,
    message: "Unauthorized",
});

export const protect = async (req, res, next) => {
    const match = req.headers.authorization?.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return rejectUnauthorized(res);
    }

    if (!process.env.JWT_SECRET) {
        return next(new Error("JWT_SECRET is not configured"));
    }

    let decoded;
    try {
        decoded = jwt.verify(match[1].trim(), process.env.JWT_SECRET);
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.NotBeforeError) {
            return rejectUnauthorized(res);
        }
        return next(error);
    }

    if (!decoded || typeof decoded !== "object" || !decoded.id) {
        return rejectUnauthorized(res);
    }

    try {
        const user = await User.findById(decoded.id);
        if (!user) {
            return rejectUnauthorized(res);
        }

        req.user = user;
        return next();
    } catch (error) {
        return next(error);
    }
};