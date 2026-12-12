import { useState, type FormEvent } from 'react';
import Modal from '../../layout/Modal';
import Button from '../../ui/Button';
import DropdownField from '../../ui/DropdownField';
import FormField from '../../ui/FormField';
import {
    ACADEMIC_YEAR_OPTIONS,
    POLE_OPTIONS,
    type Trainee,
    type TraineeInput,
} from '../../../types/Trainees';
import {
    RiUserLine,
    RiUser3Line,
    RiBookOpenLine,
    RiBuilding2Line,
    RiCalendarLine,
} from '@remixicon/react';

interface EditTraineeProps {
    isOpen: boolean;
    trainee: Trainee;
    onClose: () => void;
    onSave: (id: string, trainee: TraineeInput) => void;
}

export default function Edit({ isOpen, trainee, onClose, onSave }: EditTraineeProps) {
    const [form, setForm] = useState<TraineeInput>(() => ({
        first_name: trainee.first_name,
        last_name: trainee.last_name,
        field_of_study: trainee.field_of_study,
        pole: trainee.pole,
        academic_year: trainee.academic_year,
    }));

    const updateField = (field: keyof TraineeInput, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const isFormValid = Boolean(
        form.first_name.trim()
        && form.last_name.trim()
        && form.field_of_study?.trim()
        && form.pole?.trim()
        && form.academic_year?.trim(),
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isFormValid) return;

        onSave(trainee.id, {
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
            field_of_study: form.field_of_study?.trim() || null,
            pole: form.pole?.trim() || null,
            academic_year: form.academic_year?.trim() || null,
        });
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            title="Edit trainee"
            description={`Update the information for ${trainee.first_name} ${trainee.last_name}.`}
            onClose={onClose}
        >
            <form className="trainee-form" autoComplete="off" onSubmit={handleSubmit}>
                <div className="trainee-form__grid">
                    <FormField
                        id="edit-first-name"
                        label="First name"
                        icon={<RiUserLine />}
                        value={form.first_name}
                        onChange={(value) => updateField('first_name', value)}
                        required
                    />
                    <FormField
                        id="edit-last-name"
                        label="Last name"
                        icon={<RiUser3Line />}
                        value={form.last_name}
                        onChange={(value) => updateField('last_name', value)}
                        required
                    />
                    <DropdownField
                        id="edit-pole"
                        label="Pole"
                        icon={<RiBuilding2Line />}
                        value={form.pole ?? ''}
                        onChange={(value) => updateField('pole', value)}
                        options={POLE_OPTIONS}
                        placeholder="Select pole"
                        required
                    />
                    <FormField
                        id="edit-field-of-study"
                        label="Field of study"
                        icon={<RiBookOpenLine />}
                        value={form.field_of_study ?? ''}
                        onChange={(value) => updateField('field_of_study', value)}
                        required
                    />
                    <DropdownField
                        id="edit-academic-year"
                        label="Academic year"
                        icon={<RiCalendarLine />}
                        value={form.academic_year ?? ''}
                        onChange={(value) => updateField('academic_year', value)}
                        options={ACADEMIC_YEAR_OPTIONS}
                        placeholder="Select academic year"
                        menuPlacement="below"
                        required
                    />
                </div>

                <div className="trainee-form__actions">
                    <Button variant="subtle" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={!isFormValid}>
                        Save changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
