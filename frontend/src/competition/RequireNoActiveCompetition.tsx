import { Navigate, Outlet } from "react-router";
import CompetitionLoadingScreen from "./CompetitionLoadingScreen";
import { useCompetition } from "./useCompetition";

export default function RequireNoActiveCompetition() {
    const { state, status, error, reconnect } = useCompetition();

    if (state === null) {
        return (
            <CompetitionLoadingScreen
                status={status}
                error={error}
                onRetry={reconnect}
            />
        );
    }

    if (state.competition !== null) {
        return <Navigate to="/admin/voting-dashboard" replace />;
    }

    return <Outlet />;
}
