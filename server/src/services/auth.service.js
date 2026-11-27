import User from "../models/User.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/generateToken.js";
import AppError from "../utils/AppError.js";

const normalizeEmail = (email) => {
    if (typeof email !== "string") {
        throw new AppError("A valid email address is required", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AppError("A valid email address is required", 400);
    }

    return normalizedEmail;
};

export const registerService = async (payload = {}) => {
    const { name, email, password } = payload || {};
    const normalizedName = typeof name === "string" ? name.trim() : "";

    if (normalizedName.length < 3 || normalizedName.length > 50) {
        throw new AppError("Name must be between 3 and 50 characters", 400);
    }

    const normalizedEmail = normalizeEmail(email);
    if (typeof password !== "string" || password.length < 6) {
        throw new AppError("Password must be at least 6 characters", 400);
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        throw new AppError("An account with this email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        name: normalizedName,
        email: normalizedEmail,
        password: hashedPassword,
    });

    const token = generateToken(user._id);
    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
        token,
    };
};

export const loginService = async (payload = {}) => {
    const { email, password } = payload || {};

    if (typeof password !== "string" || password.length === 0) {
        throw new AppError("Email and password are required", 400);
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    const isPasswordValid = user && await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    const token = generateToken(user._id);
    return {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
        },
        token,
    };
};