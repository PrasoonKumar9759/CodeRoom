import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./auth-context";
import api from "../services/api";

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

    useEffect(() => {
        if (!token) return undefined;

        let active = true;
        api.get("/auth/me")
            .then(({ data }) => {
                if (active) setUser(data.user);
            })
            .catch(() => {
                if (!active) return;
                localStorage.removeItem("token");
                setToken(null);
                setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [token]);

    const login = useCallback((nextToken, nextUser) => {
        localStorage.setItem("token", nextToken);
        setToken(nextToken);
        setUser(nextUser);
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post("/auth/logout");
        } finally {
            localStorage.removeItem("token");
            setToken(null);
            setUser(null);
        }
    }, []);

    const value = useMemo(() => ({ token, user, loading, login, logout }), [token, user, loading, login, logout]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
