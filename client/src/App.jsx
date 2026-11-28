import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import "./App.css";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Room from "./pages/Room";

function App() {
    const [theme, setTheme] = useState(() => localStorage.getItem("coderoom.theme") === "dark" ? "dark" : "light");

    useEffect(() => {
        localStorage.setItem("coderoom.theme", theme);
    }, [theme]);

    const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");

    return (
        <div className={`app-root app-theme-${theme}`}>
            <Routes>
                <Route path="/" element={<Home theme={theme} onThemeToggle={toggleTheme} />} />
                <Route path="/login" element={<Login theme={theme} onThemeToggle={toggleTheme} />} />
                <Route path="/register" element={<Register theme={theme} onThemeToggle={toggleTheme} />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard theme={theme} onThemeToggle={toggleTheme} />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/room/:roomId"
                    element={
                        <ProtectedRoute>
                            <Room theme={theme} onThemeToggle={toggleTheme} />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
}

export default App;
