import { useEffect, useId, useRef, type ReactNode } from "react";
import { RiCloseLine } from "@remixicon/react";

interface DialogProps {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children?: ReactNode;
}

export default function Dialog({
    open,
    title,
    description,
    onClose,
    children,
}: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    if (!open) {
        return null;
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-neutral-200 bg-white p-0 text-left shadow-2xl backdrop:bg-secondary-950/60"
        >
            <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                    <h2
                        id={titleId}
                        className="font-display text-xl font-semibold text-secondary-900"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="-m-2 rounded-full p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
                    >
                        <RiCloseLine aria-hidden="true" className="size-5" />
                    </button>
                </div>
                {description ? (
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        {description}
                    </p>
                ) : null}
                {children}
            </div>
        </dialog>
    );
}
