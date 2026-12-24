import { Navigate, Outlet } from "react-router";
import AuthLoadingScreen from "../components/layout/AuthLoadingScreen";
import Forbidden from "../pages/Forbidden";
import { type JudgeRole } from "../types/judge";
import { useAuth } from "./useAuth";

interface RequireRoleProps {
    role: JudgeRole;
}

export default function RequireRole({ role }: RequireRoleProps) {
    const { status, user } = useAuth();

    if (status === "loading") {
        return <AuthLoadingScreen />;
    }

    if (status !== "authenticated" || !user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== role) {
        return <Forbidden />;
    }

    return <Outlet />;
}
