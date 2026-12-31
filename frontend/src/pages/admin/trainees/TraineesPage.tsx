import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import {
    RiAddLine,
    RiDeleteBinLine,
    RiEditLine,
    RiRefreshLine,
    RiUserAddLine,
} from "@remixicon/react";
import { ApiError, deleteTrainee, listTrainees } from "../../../api";
import { buttonClasses } from "../../../lib/button-styles";
import { readFlash } from "../../../lib/flash";
import { fullName } from "../../../lib/format";
import { type Trainee } from "../../../types/trainee";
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

export default function TraineesPage() {
    const location = useLocation();
    const [trainees, setTrainees] = useState<Trainee[]>([]);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [notice, setNotice] = useState<string | null>(() =>
        readFlash(location.state)
    );
    const [target, setTarget] = useState<Trainee | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const data = await listTrainees(controller.signal);

                if (controller.signal.aborted) {
                    return;
                }

                setTrainees(data);
                setStatus("ready");
            } catch (error: unknown) {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "Could not load the trainee list."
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
            await deleteTrainee(target.id);
            setTrainees((current) =>
                current.filter((trainee) => trainee.id !== target.id)
            );
            setNotice(`${fullName(target)} was removed.`);
            setTarget(null);
        } catch (error) {
            setDeleteError(
                error instanceof ApiError
                    ? error.message
                    : "Could not delete this trainee."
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

    function openDeleteDialog(trainee: Trainee) {
        setDeleteError(null);
        setTarget(trainee);
    }

    function closeDeleteDialog() {
        if (isDeleting) {
            return;
        }

        setTarget(null);
        setDeleteError(null);
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title="Trainees"
                description="Everyone competing in this year's public speaking competition."
                actions={
                    <Link
                        to="/admin/trainees/new"
                        className={buttonClasses("primary")}
                    >
                        <RiAddLine aria-hidden="true" className="size-4" />
                        Add trainee
                    </Link>
                }
            />

            {notice ? <Alert tone="success" title={notice} /> : null}

            {status === "loading" ? <LoadingRows /> : null}

            {status === "error" ? (
                <Alert tone="error" title="Trainees didn't load">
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

            {status === "ready" && trainees.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={<RiUserAddLine aria-hidden="true" className="size-6" />}
                        title="No trainees yet"
                        description="Add the first speaker to open the competition."
                        action={
                            <Link
                                to="/admin/trainees/new"
                                className={buttonClasses("primary")}
                            >
                                <RiAddLine aria-hidden="true" className="size-4" />
                                Add trainee
                            </Link>
                        }
                    />
                </Panel>
            ) : null}

            {status === "ready" && trainees.length > 0 ? (
                <Panel className="overflow-hidden">
                    <div className="hidden md:block">
                        <Table label="Trainees">
                            <THead>
                                <tr>
                                    <Th>Speaker</Th>
                                    <Th>Pole</Th>
                                    <Th>Field of study</Th>
                                    <Th>Year</Th>
                                    <Th className="text-right">Actions</Th>
                                </tr>
                            </THead>
                            <TBody>
                                {trainees.map((trainee) => (
                                    <Tr key={trainee.id}>
                                        <Td>
                                            <div className="flex items-center gap-3">
                                                <Avatar
                                                    firstName={trainee.firstName}
                                                    lastName={trainee.lastName}
                                                    photoUrl={trainee.photoUrl}
                                                />
                                                <p className="min-w-0 truncate font-medium text-neutral-900">
                                                    {fullName(trainee)}
                                                </p>
                                            </div>
                                        </Td>
                                        <Td className="text-neutral-600">
                                            {trainee.pole}
                                        </Td>
                                        <Td className="text-neutral-600">
                                            {trainee.fieldOfStudy}
                                        </Td>
                                        <Td>
                                            <Badge>{trainee.academicYear}</Badge>
                                        </Td>
                                        <Td>
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    to={`/admin/trainees/${trainee.id}/edit`}
                                                    className={buttonClasses(
                                                        "secondary",
                                                        "sm"
                                                    )}
                                                    aria-label={`Edit ${fullName(trainee)}`}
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
                                                        openDeleteDialog(trainee)
                                                    }
                                                    aria-label={`Delete ${fullName(trainee)}`}
                                                >
                                                    <RiDeleteBinLine
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                    Delete
                                                </Button>
                                            </div>
                                        </Td>
                                    </Tr>
                                ))}
                            </TBody>
                        </Table>
                    </div>

                    <ul className="divide-y divide-neutral-100 md:hidden">
                        {trainees.map((trainee) => (
                            <li key={trainee.id} className="p-4">
                                <div className="flex items-start gap-3">
                                    <Avatar
                                        firstName={trainee.firstName}
                                        lastName={trainee.lastName}
                                        photoUrl={trainee.photoUrl}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium text-neutral-900">
                                            {fullName(trainee)}
                                        </p>
                                        <p className="mt-0.5 text-sm text-neutral-600">
                                            {trainee.pole}
                                        </p>
                                        <p className="text-sm text-neutral-500">
                                            {trainee.fieldOfStudy}
                                        </p>
                                        <p className="mt-1 text-xs text-neutral-500">
                                            {trainee.academicYear}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-3 flex gap-2 pl-12">
                                    <Link
                                        to={`/admin/trainees/${trainee.id}/edit`}
                                        className={buttonClasses("secondary", "sm")}
                                        aria-label={`Edit ${fullName(trainee)}`}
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
                                        onClick={() => openDeleteDialog(trainee)}
                                        aria-label={`Delete ${fullName(trainee)}`}
                                    >
                                        <RiDeleteBinLine
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Delete
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            ) : null}

            <Dialog
                open={target !== null}
                title="Delete trainee"
                description={
                    target
                        ? `Delete ${fullName(target)}? Their votes are removed too.`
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
                        Keep trainee
                    </Button>
                    <Button
                        variant="danger"
                        onClick={() => {
                            void confirmDelete();
                        }}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting…" : "Delete trainee"}
                    </Button>
                </div>
            </Dialog>
        </div>
    );
}

function LoadingRows() {
    return (
        <Panel className="overflow-hidden">
            <div className="divide-y divide-neutral-100">
                {Array.from({ length: 5 }, (_, index) => (
                    <div key={index} className="flex items-center gap-4 px-5 py-4">
                        <div className="size-9 shrink-0 animate-pulse rounded-full bg-neutral-200" />
                        <div className="h-3 w-40 animate-pulse rounded bg-neutral-200" />
                        <div className="ml-auto h-3 w-24 animate-pulse rounded bg-neutral-200" />
                    </div>
                ))}
            </div>
            <p role="status" className="sr-only">
                Loading trainees
            </p>
        </Panel>
    );
}


