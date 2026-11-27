import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function ProtectedRoute({ children }) {
    const { loading, token } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="loading-screen"><span className="loader" />Checking your session</div>;
    }

    return token
        ? children
        : <Navigate to="/login" replace state={{ from: location }} />;
}

export default ProtectedRoute;