import Modal from '../../layout/Modal';
import Button from '../../ui/Button';
import type { Trainee } from '../../../types/Trainees';
import { RiDeleteBinLine, RiAlarmWarningLine } from '@remixicon/react';

interface DeleteTraineeProps {
    isOpen: boolean;
    trainee: Trainee;
    onClose: () => void;
    onConfirm: (id: string) => void;
}

export default function Delete({
    isOpen,
    trainee,
    onClose,
    onConfirm,
}: DeleteTraineeProps) {
    const fullName = `${trainee.first_name} ${trainee.last_name}`;
    const initials = `${trainee.first_name.charAt(0)}${trainee.last_name.charAt(0)}`.toUpperCase();

    return (
        <Modal
            isOpen={isOpen}
            title="Delete trainee"
            description="Confirm the trainee below should be removed."
            onClose={onClose}
            size="small"
        >
            <div className="delete-confirmation">
                <div className="delete-confirmation__card">
                    <span className="delete-confirmation__avatar" aria-hidden="true">
                        {initials}
                    </span>
                    <div className="delete-confirmation__identity">
                        <span className="delete-confirmation__eyebrow">Trainee to remove</span>
                        <strong>{fullName}</strong>
                        <span className="delete-confirmation__detail">
                            This trainee will be removed from the competition list.
                        </span>
                    </div>
                </div>

                <div className="delete-confirmation__warning" role="note">
                    <RiAlarmWarningLine aria-hidden="true" />
                    <p>This action is permanent and cannot be undone.</p>
                </div>

                <div className="trainee-form__actions delete-confirmation__actions">
                    <Button variant="subtle" onClick={onClose}>Cancel</Button>
                    <Button variant="danger" onClick={() => onConfirm(trainee.id)}>
                        <RiDeleteBinLine aria-hidden="true" />
                        Delete trainee
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
