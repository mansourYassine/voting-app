import { useNavigate } from "react-router";
import { createJudge } from "../../../api";
import { withFieldError } from "../../../lib/api-errors";
import { fullName } from "../../../lib/format";
import { type JudgeInput } from "../../../types/judge";
import BackLink from "../../../components/layout/BackLink";
import PageHeader from "../../../components/layout/PageHeader";
import { NewJudgeForm } from "../../../components/judges/JudgeForm";
import Panel from "../../../components/ui/Panel";

export default function NewJudgePage() {
    const navigate = useNavigate();

    async function handleSubmit(values: JudgeInput) {
        try {
            const judge = await createJudge(values);

            navigate("/admin/judges", {
                state: { flash: `${fullName(judge)} was added to the panel.` },
            });
        } catch (error) {
            withFieldError(error, "username", 409);
        }
    }

    return (
        <div className="space-y-6">
            <BackLink to="/admin/judges">Judges</BackLink>

            <div className="max-w-3xl space-y-6">
                <PageHeader
                    title="Add judge"
                    description="Judges sign in with the username and password set here, then vote on every speech."
                />
                <Panel className="p-5 sm:p-6">
                    <NewJudgeForm
                        onSubmit={handleSubmit}
                        onCancel={() => navigate("/admin/judges")}
                    />
                </Panel>
            </div>
        </div>
    );
}
