import { useEffect, useId, type MouseEvent, type ReactNode } from 'react';

interface ModalProps {
    isOpen: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    size?: 'default' | 'small';
}

export default function Modal({
    isOpen,
    title,
    description,
    onClose,
    children,
    size = 'default',
}: ModalProps) {
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) onClose();
    };

    return (
        <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
            <section
                className={`modal modal--${size}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
            >
                <div className="modal__header">
                    <div>
                        <h2 id={titleId} className="modal__title">{title}</h2>
                        {description && (
                            <p id={descriptionId} className="modal__description">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="modal__close"
                        onClick={onClose}
                        aria-label="Close dialog"
                    >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d="m5 5 10 10M15 5 5 15" />
                        </svg>
                    </button>
                </div>

                <div className="modal__body">{children}</div>
            </section>
        </div>
    );
}
