import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import socket from "../socket.js";
import { useNavigate } from "react-router-dom";

const Login = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate=useNavigate()
    const handleLogin = async (e) => {
        e.preventDefault();

        try {

            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                {
                    email,
                    password
                }
            );

            const token = response.data.token;

            localStorage.setItem("token", token);

            // Give JWT to Socket.IO
            socket.auth = {
                token
            };

            // Connect socket
            socket.connect();

            toast.success("Login successful");
            navigate('/dashboard')

        } catch (error) {

            toast.error(
                error.response?.data?.message || "Login failed"
            );

        }
    };

    return (
        <div>

            <h1>CodeRoom</h1>

            <form onSubmit={handleLogin}>

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit">
                    Login
                </button>

            </form>

        </div>
    );
};

export default Login;