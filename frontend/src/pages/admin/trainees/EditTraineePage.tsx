import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { RiRefreshLine } from "@remixicon/react";
import { ApiError, getTrainee, updateTrainee } from "../../../api";
import { fullName } from "../../../lib/format";
import { type Trainee, type TraineeInput, type TraineePayload } from "../../../types/trainee";
import BackLink from "../../../components/layout/BackLink";
import PageHeader from "../../../components/layout/PageHeader";
import TraineeForm from "../../../components/trainees/TraineeForm";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Panel from "../../../components/ui/Panel";

type LoadStatus = "loading" | "ready" | "error";

export default function EditTraineePage() {
    const { id } = useParams();
    const traineeId = Number(id);
    const isValidId = Number.isSafeInteger(traineeId) && traineeId > 0;

    if (!isValidId) {
        return (
            <EditShell>
                <Alert tone="error" title="This trainee is unavailable">
                    Trainee not found.
                </Alert>
            </EditShell>
        );
    }

    return <EditTraineeForm key={traineeId} traineeId={traineeId} />;
}

function EditTraineeForm({ traineeId }: { traineeId: number }) {
    const navigate = useNavigate();
    const [trainee, setTrainee] = useState<Trainee | null>(null);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const data = await getTrainee(traineeId, controller.signal);

                if (controller.signal.aborted) {
                    return;
                }

                setTrainee(data);
                setStatus("ready");
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "Could not load this trainee."
                );
                setStatus("error");
            }
        }

        void load();

        return () => controller.abort();
    }, [traineeId, reloadKey]);

    async function handleSubmit(payload: TraineePayload) {
        const updated = await updateTrainee(traineeId, payload);

        navigate("/admin/trainees", {
            state: { flash: `${fullName(updated)} was updated.` },
        });
    }

    function retryLoad() {
        setStatus("loading");
        setLoadError(null);
        setReloadKey((key) => key + 1);
    }

    return (
        <EditShell>
            {status === "loading" ? <FormSkeleton /> : null}

            {status === "error" ? (
                <Alert tone="error" title="This trainee is unavailable">
                    <p>{loadError}</p>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3"
                        onClick={retryLoad}
                    >
                        <RiRefreshLine aria-hidden="true" className="size-4" />
                        Try again
                    </Button>
                </Alert>
            ) : null}

            {status === "ready" && trainee ? (
                <Panel className="p-5 sm:p-6">
                    <TraineeForm
                        initialValues={toInput(trainee)}
                        initialPhotoUrl={trainee.photoUrl}
                        submitLabel="Save changes"
                        onSubmit={handleSubmit}
                        onCancel={() => navigate("/admin/trainees")}
                    />
                </Panel>
            ) : null}
        </EditShell>
    );
}

function EditShell({ children }: { children: ReactNode }) {
    return (
        <div className="space-y-6">
            <BackLink to="/admin/trainees">Trainees</BackLink>

            <div className="max-w-3xl space-y-6">
                <PageHeader
                    title="Edit trainee"
                    description="Update this speaker's details and save the changes."
                />
                {children}
            </div>
        </div>
    );
}

function toInput(trainee: Trainee): TraineeInput {
    const { firstName, lastName, fieldOfStudy, pole, academicYear } = trainee;

    return { firstName, lastName, fieldOfStudy, pole, academicYear };
}

function FormSkeleton() {
    return (
        <Panel className="p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <div
                        key={index}
                        className={index === 2 ? "sm:col-span-2" : undefined}
                    >
                        <div className="h-3 w-24 animate-pulse rounded bg-neutral-200" />
                        <div className="mt-2 h-11 animate-pulse rounded-xl bg-neutral-100" />
                    </div>
                ))}
            </div>
            <p role="status" className="sr-only">
                Loading trainee
            </p>
        </Panel>
    );
}
