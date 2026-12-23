import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import {
    RiAddLine,
    RiDeleteBinLine,
    RiEditLine,
    RiRefreshLine,
    RiShieldUserLine,
    RiUserAddLine,
} from "@remixicon/react";
import { ApiError, deleteJudge, listJudges } from "../../../api";
import { buttonClasses } from "../../../lib/button-styles";
import { cn } from "../../../lib/cn";
import { readFlash } from "../../../lib/flash";
import { fullName } from "../../../lib/format";
import { type Judge, type JudgeRole } from "../../../types/judge";
import PageHeader from "../../../components/layout/PageHeader";
import Alert from "../../../components/ui/Alert";
import Avatar from "../../../components/ui/Avatar";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";
import Dialog from "../../../components/ui/Dialog";
import EmptyState from "../../../components/ui/EmptyState";
import Panel from "../../../components/ui/Panel";
import { Table, TBody, Td, Th, THead, Tr } from "../../../components/ui/Table";

type LoadStatus = "loading" | "ready" | "error";

export default function JudgesPage() {
    const location = useLocation();
    const [judges, setJudges] = useState<Judge[]>([]);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [notice, setNotice] = useState<string | null>(() =>
        readFlash(location.state)
    );
    const [target, setTarget] = useState<Judge | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const data = await listJudges(controller.signal);

                if (controller.signal.aborted) {
                    return;
                }

                setJudges(data);
                setStatus("ready");
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "Could not load the judges panel."
                );
                setStatus("error");
            }
        }

        void load();

        return () => controller.abort();
    }, [reloadKey]);

    useEffect(() => {
        if (!notice) {
            return;
        }

        const timer = window.setTimeout(() => setNotice(null), 6000);

        return () => window.clearTimeout(timer);
    }, [notice]);

    async function confirmDelete() {
        if (!target) {
            return;
        }

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await deleteJudge(target.id);
            setJudges((current) =>
                current.filter((judge) => judge.id !== target.id)
            );
            setNotice(`${fullName(target)} was removed from the panel.`);
            setTarget(null);
        } catch (error) {
            setDeleteError(
                error instanceof ApiError
                    ? error.message
                    : "Could not remove this judge."
            );
        } finally {
            setIsDeleting(false);
        }
    }

    function retryLoad() {
        setStatus("loading");
        setLoadError(null);
        setReloadKey((key) => key + 1);
    }

    function openDeleteDialog(judge: Judge) {
        setDeleteError(null);
        setTarget(judge);
    }

    function closeDeleteDialog() {
        if (isDeleting) {
            return;
        }

        setTarget(null);
        setDeleteError(null);
    }

    const judgeCount = judges.filter((judge) => judge.role === "COMMITTEE").length;
    const adminCount = judges.length - judgeCount;
    const activeCount = judges.filter((judge) => judge.isActive).length;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Judges"
                description="The English teachers who score each speech. The admin sits on the panel and votes with them."
                actions={
                    <Link
                        to="/admin/judges/new"
                        className={buttonClasses("primary")}
                    >
                        <RiAddLine aria-hidden="true" className="size-4" />
                        Add judge
                    </Link>
                }
            />

            {status === "ready" ? (
                <p className="-mt-2 text-sm text-neutral-500">
                    {judgeCount} {judgeCount === 1 ? "judge" : "judges"}
                    {adminCount > 0
                        ? ` · ${adminCount === 1 ? "1 admin" : `${adminCount} admins`}`
                        : ""}
                    {` · ${activeCount} active`}
                </p>
            ) : null}

            {notice ? <Alert tone="success" title={notice} /> : null}

            {status === "loading" ? <LoadingRows /> : null}

            {status === "error" ? (
                <Alert tone="error" title="Judges didn't load">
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

            {status === "ready" && judges.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={
                            <RiUserAddLine aria-hidden="true" className="size-6" />
                        }
                        title="No judges yet"
                        description="Add the first teacher to the panel. The admin can vote too."
                        action={
                            <Link
                                to="/admin/judges/new"
                                className={buttonClasses("primary")}
                            >
                                <RiAddLine aria-hidden="true" className="size-4" />
                                Add judge
                            </Link>
                        }
                    />
                </Panel>
            ) : null}

            {status === "ready" && judges.length > 0 ? (
                <Panel className="overflow-hidden">
                    <div className="hidden md:block">
                        <Table label="Judges">
                            <THead>
                                <tr>
                                    <Th>Judge</Th>
                                    <Th>Access</Th>
                                    <Th>Status</Th>
                                    <Th className="text-right">Actions</Th>
                                </tr>
                            </THead>
                            <TBody>
                                {judges.map((judge) => (
                                    <Tr key={judge.id}>
                                        <Td>
                                            <div className="flex items-center gap-3">
                                                <Avatar
                                                    firstName={judge.firstName}
                                                    lastName={judge.lastName}
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-neutral-900">
                                                        {fullName(judge)}
                                                    </p>
                                                    <p className="truncate text-xs text-neutral-500">
                                                        @{judge.username}
                                                    </p>
                                                </div>
                                            </div>
                                        </Td>
                                        <Td>
                                            <AccessBadge role={judge.role} />
                                        </Td>
                                        <Td>
                                            <StatusBadge active={judge.isActive} />
                                        </Td>
                                        <Td>
                                            {judge.role === "ADMIN" ? (
                                                <div className="flex justify-end">
                                                    <ProtectedNote />
                                                </div>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        to={`/admin/judges/${judge.id}/edit`}
                                                        className={buttonClasses(
                                                            "secondary",
                                                            "sm"
                                                        )}
                                                        aria-label={`Edit ${fullName(judge)}`}
                                                    >
                                                        <RiEditLine
                                                            aria-hidden="true"
                                                            className="size-4"
                                                        />
                                                        Edit
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-danger hover:bg-danger-light"
                                                        onClick={() =>
                                                            openDeleteDialog(judge)
                                                        }
                                                        aria-label={`Remove ${fullName(judge)}`}
                                                    >
                                                        <RiDeleteBinLine
                                                            aria-hidden="true"
                                                            className="size-4"
                                                        />
                                                        Remove
                                                    </Button>
                                                </div>
                                            )}
                                        </Td>
                                    </Tr>
                                ))}
                            </TBody>
                        </Table>
                    </div>

                    <ul className="divide-y divide-neutral-100 md:hidden">
                        {judges.map((judge) => (
                            <li key={judge.id} className="p-4">
                                <div className="flex items-start gap-3">
                                    <Avatar
                                        firstName={judge.firstName}
                                        lastName={judge.lastName}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium text-neutral-900">
                                            {fullName(judge)}
                                        </p>
                                        <p className="truncate text-xs text-neutral-500">
                                            @{judge.username}
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            <AccessBadge role={judge.role} />
                                            <StatusBadge active={judge.isActive} />
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-3 flex gap-2 pl-12">
                                    {judge.role === "ADMIN" ? (
                                        <ProtectedNote />
                                    ) : (
                                        <>
                                            <Link
                                                to={`/admin/judges/${judge.id}/edit`}
                                                className={buttonClasses(
                                                    "secondary",
                                                    "sm"
                                                )}
                                                aria-label={`Edit ${fullName(judge)}`}
                                            >
                                                <RiEditLine
                                                    aria-hidden="true"
                                                    className="size-4"
                                                />
                                                Edit
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-danger hover:bg-danger-light"
                                                onClick={() =>
                                                    openDeleteDialog(judge)
                                                }
                                                aria-label={`Remove ${fullName(judge)}`}
                                            >
                                                <RiDeleteBinLine
                                                    aria-hidden="true"
                                                    className="size-4"
                                                />
                                                Remove
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            ) : null}

            <Dialog
                open={target !== null}
                title="Remove judge"
                description={
                    target
                        ? `Remove ${fullName(target)} from the panel? Judges who have already voted can't be removed.`
                        : undefined
                }
                onClose={closeDeleteDialog}
            >
                {deleteError ? (
                    <Alert tone="error" className="mt-4">
                        {deleteError}
                    </Alert>
                ) : null}
                <div className="mt-6 flex flex-wrap justify-end gap-2">
                    <Button
                        variant="secondary"
                        onClick={closeDeleteDialog}
                        disabled={isDeleting}
                    >
                        Keep judge
                    </Button>
                    <Button
                        variant="danger"
                        onClick={() => {
                            void confirmDelete();
                        }}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Removing…" : "Remove judge"}
                    </Button>
                </div>
            </Dialog>
        </div>
    );
}

function AccessBadge({ role }: { role: JudgeRole }) {
    return role === "ADMIN" ? (
        <Badge tone="gold">Admin</Badge>
    ) : (
        <Badge tone="navy">Judge</Badge>
    );
}

function StatusBadge({ active }: { active: boolean }) {
    return (
        <Badge
            tone={active ? "success" : "neutral"}
            className="gap-1.5"
        >
            <span
                aria-hidden="true"
                className={cn(
                    "size-1.5 rounded-full",
                    active ? "bg-success" : "bg-neutral-400"
                )}
            />
            {active ? "Active" : "Inactive"}
        </Badge>
    );
}

function ProtectedNote() {
    return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <RiShieldUserLine aria-hidden="true" className="size-4" />
            Protected
        </span>
    );
}

function LoadingRows() {
    return (
        <Panel className="overflow-hidden">
            <div className="divide-y divide-neutral-100">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="flex items-center gap-4 px-5 py-4">
                        <div className="size-9 shrink-0 animate-pulse rounded-full bg-neutral-200" />
                        <div className="space-y-2">
                            <div className="h-3 w-40 animate-pulse rounded bg-neutral-200" />
                            <div className="h-2.5 w-24 animate-pulse rounded bg-neutral-100" />
                        </div>
                        <div className="ml-auto h-5 w-16 animate-pulse rounded-full bg-neutral-200" />
                    </div>
                ))}
            </div>
            <p role="status" className="sr-only">
                Loading judges
            </p>
        </Panel>
    );
}
