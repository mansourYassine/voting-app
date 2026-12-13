import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import AdminLayout from "./components/layout/AdminLayout";
import NotFound from "./pages/NotFound";
import EditJudgePage from "./pages/admin/judges/EditJudgePage";
import JudgesPage from "./pages/admin/judges/JudgesPage";
import NewJudgePage from "./pages/admin/judges/NewJudgePage";
import EditTraineePage from "./pages/admin/trainees/EditTraineePage";
import NewTraineePage from "./pages/admin/trainees/NewTraineePage";
import TraineesPage from "./pages/admin/trainees/TraineesPage";

const router = createBrowserRouter([
    {
        path: "/admin",
        element: <AdminLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="/admin/trainees" replace />,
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
    {
        path: "/",
        element: <Navigate to="/admin/trainees" replace />,
    },
    {
        path: "*",
        element: <NotFound />,
    },
]);

function App() {
    return <RouterProvider router={router} />;
}

export default App;
