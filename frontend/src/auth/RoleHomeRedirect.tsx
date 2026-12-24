import { Navigate } from "react-router";
import AuthLoadingScreen from "../components/layout/AuthLoadingScreen";
import { roleHomePath } from "./roles";
import { useAuth } from "./useAuth";

export default function RoleHomeRedirect() {
    const { status, user } = useAuth();

    if (status === "loading") {
        return <AuthLoadingScreen />;
    }

    if (status !== "authenticated" || !user) {
        return <Navigate to="/login" replace />;
    }

    return <Navigate to={roleHomePath(user.role)} replace />;
}
