import { Navigate, Outlet, useLocation } from "react-router";
import AuthLoadingScreen from "../components/layout/AuthLoadingScreen";
import { useAuth } from "./useAuth";

export default function RequireAuth() {
    const { status } = useAuth();
    const location = useLocation();

    if (status === "loading") {
        return <AuthLoadingScreen />;
    }

    if (status === "anonymous") {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: `${location.pathname}${location.search}${location.hash}`,
                }}
            />
        );
    }

    return <Outlet />;
}
