import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import AuthProvider from "./auth/AuthProvider";
import RequireAuth from "./auth/RequireAuth";
import RequireRole from "./auth/RequireRole";
import RoleHomeRedirect from "./auth/RoleHomeRedirect";
import CompetitionProvider from "./competition/CompetitionProvider";
import RequireActiveCompetition from "./competition/RequireActiveCompetition";
import RequireNoActiveCompetition from "./competition/RequireNoActiveCompetition";
import AdminLayout from "./components/layout/AdminLayout";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import FinalRankingPage from "./pages/admin/FinalRankingPage";
import OverviewPage from "./pages/admin/OverviewPage";
import VotingDashboardPage from "./pages/admin/VotingDashboardPage";
import CommitteeHomePage from "./pages/committee/CommitteeHomePage";
import DisplayPage from "./pages/display/DisplayPage";
import EditJudgePage from "./pages/admin/judges/EditJudgePage";
import JudgesPage from "./pages/admin/judges/JudgesPage";
import NewJudgePage from "./pages/admin/judges/NewJudgePage";
import EditTraineePage from "./pages/admin/trainees/EditTraineePage";
import NewTraineePage from "./pages/admin/trainees/NewTraineePage";
import TraineesPage from "./pages/admin/trainees/TraineesPage";

const router = createBrowserRouter([
    {
        path: "/login",
        element: <LoginPage />,
    },
    {
        path: "/display",
        element: <DisplayPage />,
    },
    {
        path: "/admin",
        element: <RequireAuth />,
        children: [
            {
                element: <RequireRole role="ADMIN" />,
                children: [
                    {
                        element: <RequireActiveCompetition />,
                        children: [
                            {
                                path: "voting-dashboard",
                                element: <VotingDashboardPage />,
                            },
                            {
                                path: "voting-dashboard/ranking",
                                element: <FinalRankingPage />,
                            },
                        ],
                    },
                    {
                        element: <RequireNoActiveCompetition />,
                        children: [
                            {
                                element: <AdminLayout />,
                                children: [
                                    {
                                        index: true,
                                        element: <OverviewPage />,
                                    },
                                    {
                                        path: "trainees",
                                        element: <TraineesPage />,
                                    },
                                    {
                                        path: "trainees/new",
                                        element: <NewTraineePage />,
                                    },
                                    {
                                        path: "trainees/:id/edit",
                                        element: <EditTraineePage />,
                                    },
                                    {
                                        path: "judges",
                                        element: <JudgesPage />,
                                    },
                                    {
                                        path: "judges/new",
                                        element: <NewJudgePage />,
                                    },
                                    {
                                        path: "judges/:id/edit",
                                        element: <EditJudgePage />,
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        path: "/committee",
        element: <RequireAuth />,
        children: [
            {
                element: <RequireRole role="COMMITTEE" />,
                children: [
                    {
                        index: true,
                        element: <CommitteeHomePage />,
                    },
                ],
            },
        ],
    },
    {
        path: "/",
        element: <RoleHomeRedirect />,
    },
    {
        path: "*",
        element: <NotFound />,
    },
]);

function App() {
    return (
        <AuthProvider>
            <CompetitionProvider>
                <RouterProvider router={router} />
            </CompetitionProvider>
        </AuthProvider>
    );
}

export default App;
