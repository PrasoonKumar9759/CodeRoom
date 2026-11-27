import { loginService, registerService } from "../services/auth.service.js";

export const register = async (req, res) => {
    const result = await registerService(req.body || {});

    res.status(201).json({ success: true, ...result });
};

export const login = async (req, res) => {
    const result = await loginService(req.body || {});

    res.status(200).json({ success: true, ...result });
};

export const getCurrentUser = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user,
    });
};

export const logout = async (req, res) => {
    res.clearCookie("token");
    res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
};