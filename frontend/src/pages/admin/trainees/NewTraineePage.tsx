import { useNavigate } from "react-router";
import { createTrainee } from "../../../api";
import { fullName } from "../../../lib/format";
import { type TraineePayload } from "../../../types/trainee";
import BackLink from "../../../components/layout/BackLink";
import PageHeader from "../../../components/layout/PageHeader";
import Panel from "../../../components/ui/Panel";
import TraineeForm from "../../../components/trainees/TraineeForm";

export default function NewTraineePage() {
    const navigate = useNavigate();

    async function handleSubmit(payload: TraineePayload) {
        const trainee = await createTrainee(payload);

        navigate("/admin/trainees", {
            state: { flash: `${fullName(trainee)} was added.` },
        });
    }

    return (
        <div className="space-y-6">
            <BackLink to="/admin/trainees">Trainees</BackLink>

            <div className="max-w-3xl space-y-6">
                <PageHeader
                    title="Add trainee"
                    description="Enter the speaker's details. They appear in the competition list right away."
                />
                <Panel className="p-5 sm:p-6">
                    <TraineeForm
                        submitLabel="Add trainee"
                        onSubmit={handleSubmit}
                        onCancel={() => navigate("/admin/trainees")}
                    />
                </Panel>
            </div>
        </div>
    );
}
