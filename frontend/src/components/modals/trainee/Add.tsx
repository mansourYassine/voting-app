import { useState, type FormEvent } from 'react';
import Modal from '../../layout/Modal';
import Button from '../../ui/Button';
import DropdownField from '../../ui/DropdownField';
import FormField from '../../ui/FormField';
import { ACADEMIC_YEAR_OPTIONS, POLE_OPTIONS, type TraineeInput } from '../../../types/Trainees';
import { RiUserLine, RiGraduationCapLine, RiBuildingLine, RiCalendar2Line } from '@remixicon/react';

interface AddTraineeProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (trainee: TraineeInput) => void;
}

const emptyForm: TraineeInput = {
    first_name: '',
    last_name: '',
    field_of_study: null,
    pole: null,
    academic_year: null,
};

export default function Add({ isOpen, onClose, onSave }: AddTraineeProps) {
    const [form, setForm] = useState<TraineeInput>(emptyForm);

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

        onSave({
            first_name: form.first_name.trim(),
            last_name: form.last_name.trim(),
            field_of_study: form.field_of_study?.trim() || null,
            pole: form.pole?.trim() || null,
            academic_year: form.academic_year?.trim() || null,
        });
        setForm(emptyForm);
        onClose();
    };

    const handleClose = () => {
        setForm(emptyForm);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            title="Add trainee"
            description="Enter the trainee's information below."
            onClose={handleClose}
        >
            <form className="trainee-form" autoComplete="off" onSubmit={handleSubmit}>
                <div className="trainee-form__grid">
                    <FormField
                        id="add-first-name"
                        label="First name"
                        icon={<RiUserLine />}
                        value={form.first_name}
                        onChange={(value) => updateField('first_name', value)}
                        // placeholder="Enter first name"
                        required
                    />
                    <FormField
                        id="add-last-name"
                        label="Last name"
                        icon={<RiUserLine />}
                        value={form.last_name}
                        onChange={(value) => updateField('last_name', value)}
                        // placeholder="Enter last name"
                        required
                    />
                    <DropdownField
                        id="add-pole"
                        label="Pole"
                        icon={<RiBuildingLine />}
                        value={form.pole ?? ''}
                        onChange={(value) => updateField('pole', value)}
                        options={POLE_OPTIONS}
                        placeholder="Select pole"
                        required
                    />
                    <FormField
                        id="add-field-of-study"
                        label="Field of study"
                        icon={<RiGraduationCapLine />}
                        value={form.field_of_study ?? ''}
                        onChange={(value) => updateField('field_of_study', value)}
                        required
                    />
                    <DropdownField
                        id="add-academic-year"
                        label="Academic year"
                        icon={<RiCalendar2Line />}
                        value={form.academic_year ?? ''}
                        onChange={(value) => updateField('academic_year', value)}
                        options={ACADEMIC_YEAR_OPTIONS}
                        placeholder="Select academic year"
                        menuPlacement="below"
                        required
                    />
                </div>

                <div className="trainee-form__actions">
                    <Button variant="subtle" onClick={handleClose}>Cancel</Button>
                    <Button type="submit" disabled={!isFormValid}>
                        Add trainee
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
