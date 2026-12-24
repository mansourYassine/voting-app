import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { RiRefreshLine } from "@remixicon/react";
import { ApiError, getJudge, updateJudge } from "../../../api";
import { withFieldError } from "../../../lib/api-errors";
import { fullName } from "../../../lib/format";
import { type Judge, type JudgeUpdateInput } from "../../../types/judge";
import BackLink from "../../../components/layout/BackLink";
import PageHeader from "../../../components/layout/PageHeader";
import { EditJudgeForm } from "../../../components/judges/JudgeForm";
import Alert from "../../../components/ui/Alert";
import Avatar from "../../../components/ui/Avatar";
import Button from "../../../components/ui/Button";
import Panel from "../../../components/ui/Panel";

type LoadStatus = "loading" | "ready" | "error";

export default function EditJudgePage() {
    const { id } = useParams();
    const judgeId = Number(id);
    const isValidId = Number.isSafeInteger(judgeId) && judgeId > 0;

    if (!isValidId) {
        return (
            <EditShell>
                <Alert tone="error" title="This judge is unavailable">
                    Judge not found.
                </Alert>
            </EditShell>
        );
    }

    return <EditJudgeFormPage key={judgeId} judgeId={judgeId} />;
}

function EditJudgeFormPage({ judgeId }: { judgeId: number }) {
    const navigate = useNavigate();
    const [judge, setJudge] = useState<Judge | null>(null);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const data = await getJudge(judgeId, controller.signal);

                if (controller.signal.aborted) {
                    return;
                }

                setJudge(data);
                setStatus("ready");
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "Could not load this judge."
                );
                setStatus("error");
            }
        }

        void load();

        return () => controller.abort();
    }, [judgeId, reloadKey]);

    async function handleSubmit(values: JudgeUpdateInput) {
        try {
            const updated = await updateJudge(judgeId, values);

            navigate("/admin/judges", {
                state: { flash: `${fullName(updated)} was updated.` },
            });
        } catch (error) {
            withFieldError(error, "username", 409);
        }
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
                <Alert tone="error" title="This judge is unavailable">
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

            {status === "ready" && judge ? (
                judge.role === "ADMIN" ? (
                    <Alert tone="info" title="Protected account">
                        {fullName(judge)} administers the competition and can't
                        be edited from the judges panel.
                    </Alert>
                ) : (
                    <Panel>
                        <div className="flex items-center gap-3 border-b border-neutral-100 p-5">
                            <Avatar
                                firstName={judge.firstName}
                                lastName={judge.lastName}
                                size="lg"
                            />
                            <div className="min-w-0">
                                <p className="truncate font-display text-lg font-semibold text-secondary-900">
                                    {fullName(judge)}
                                </p>
                                <p className="truncate text-sm text-neutral-500">
                                    @{judge.username}
                                </p>
                            </div>
                        </div>
                        <div className="p-5 sm:p-6">
                            <EditJudgeForm
                                initialValues={toInput(judge)}
                                onSubmit={handleSubmit}
                                onCancel={() => navigate("/admin/judges")}
                            />
                        </div>
                    </Panel>
                )
            ) : null}
        </EditShell>
    );
}

function EditShell({ children }: { children: ReactNode }) {
    return (
        <div className="space-y-6">
            <BackLink to="/admin/judges">Judges</BackLink>

            <div className="max-w-3xl space-y-6">
                <PageHeader
                    title="Edit judge"
                    description="Update this judge's details, access and password."
                />
                {children}
            </div>
        </div>
    );
}

function toInput(judge: Judge): JudgeUpdateInput {
    return {
        firstName: judge.firstName,
        lastName: judge.lastName,
        username: judge.username,
        isActive: judge.isActive,
        password: "",
    };
}

function FormSkeleton() {
    return (
        <Panel className="p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index}>
                        <div className="h-3 w-24 animate-pulse rounded bg-neutral-200" />
                        <div className="mt-2 h-11 animate-pulse rounded-xl bg-neutral-100" />
                    </div>
                ))}
            </div>
            <p role="status" className="sr-only">
                Loading judge
            </p>
        </Panel>
    );
}
