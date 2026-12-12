import { useMemo, useState } from 'react';
import Header from '../../components/layout/Header';
import Add from '../../components/modals/trainee/Add';
import Delete from '../../components/modals/trainee/Delete';
import Edit from '../../components/modals/trainee/Edit';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import type { Trainee, TraineeInput } from '../../types/Trainees';
import { RiAddLine, RiDeleteBinLine, RiPencilFill } from '@remixicon/react';

type ActiveModal = 'add' | 'edit' | 'delete' | null;

export default function Trainees() {
    const [trainees, setTrainees] = useState<Trainee[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeModal, setActiveModal] = useState<ActiveModal>(null);
    const [selectedTrainee, setSelectedTrainee] = useState<Trainee | null>(null);

    const filteredTrainees = useMemo(() => {
        const query = searchQuery.trim().toLocaleLowerCase();
        if (!query) return trainees;

        return trainees.filter((trainee) => {
            const searchableValues = [
                trainee.first_name,
                trainee.last_name,
                trainee.field_of_study ?? '',
                trainee.pole ?? '',
                trainee.academic_year ?? '',
            ];

            return searchableValues.some((value) =>
                value.toLocaleLowerCase().includes(query),
            );
        });
    }, [trainees, searchQuery]);

    const openEditModal = (trainee: Trainee) => {
        setSelectedTrainee(trainee);
        setActiveModal('edit');
    };

    const openDeleteModal = (trainee: Trainee) => {
        setSelectedTrainee(trainee);
        setActiveModal('delete');
    };

    const closeModal = () => {
        setActiveModal(null);
        setSelectedTrainee(null);
    };

    const addTrainee = (input: TraineeInput) => {
        const newTrainee: Trainee = {
            ...input,
            id: crypto.randomUUID(),
        };
        setTrainees((current) => [...current, newTrainee]);
    };

    const updateTrainee = (id: string, input: TraineeInput) => {
        setTrainees((current) =>
            current.map((trainee) =>
                trainee.id === id ? { ...input, id } : trainee,
            ),
        );
    };

    const deleteTrainee = (id: string) => {
        setTrainees((current) => current.filter((trainee) => trainee.id !== id));
        closeModal();
    };

    return (
        <main className="trainees-page">
            <div className="trainees-shell">
                <Header />

                <section id="trainees" className="trainees-content" aria-labelledby="trainees-heading">
                    <div className="trainees-content__heading">
                        <h1 id="trainees-heading">Trainees</h1>
                        <Button onClick={() => setActiveModal('add')}>
                            <RiAddLine aria-hidden="true" />
                            Add trainee
                        </Button>
                    </div>

                    <div className="trainees-toolbar">
                        <SearchBar
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Search by name"
                        />
                    </div>

                    <TraineeDirectory
                        trainees={filteredTrainees}
                        hasSearchQuery={searchQuery.trim().length > 0}
                        onEdit={openEditModal}
                        onDelete={openDeleteModal}
                        onAdd={() => setActiveModal('add')}
                    />
                </section>
            </div>

            {activeModal === 'add' && (
                <Add isOpen onClose={closeModal} onSave={addTrainee} />
            )}

            {activeModal === 'edit' && selectedTrainee && (
                <Edit
                    isOpen
                    trainee={selectedTrainee}
                    onClose={closeModal}
                    onSave={updateTrainee}
                />
            )}

            {activeModal === 'delete' && selectedTrainee && (
                <Delete
                    isOpen
                    trainee={selectedTrainee}
                    onClose={closeModal}
                    onConfirm={deleteTrainee}
                />
            )}
        </main>
    );
}

interface TraineeDirectoryProps {
    trainees: Trainee[];
    hasSearchQuery: boolean;
    onEdit: (trainee: Trainee) => void;
    onDelete: (trainee: Trainee) => void;
    onAdd: () => void;
}

function TraineeDirectory({
    trainees,
    hasSearchQuery,
    onEdit,
    onDelete,
    onAdd,
}: TraineeDirectoryProps) {
    return (
        <div className="trainee-directory">
            <div className="trainee-directory__table-view">
                <table className={`trainee-table${trainees.length === 0 ? ' trainee-table--empty' : ''}`}>
                    <thead>
                        <tr>
                            <th scope="col">Trainee</th>
                            <th scope="col">Pôle</th>
                            <th scope="col">Field</th>
                            <th scope="col">Academic Year</th>
                            <th scope="col" className="trainee-table__actions-heading">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {trainees.length === 0 ? (
                            <tr>
                                <td colSpan={5}>
                                    <EmptyState hasSearchQuery={hasSearchQuery} onAdd={onAdd} />
                                </td>
                            </tr>
                        ) : (
                            trainees.map((trainee) => (
                                <TraineeRow
                                    key={trainee.id}
                                    trainee={trainee}
                                    onEdit={() => onEdit(trainee)}
                                    onDelete={() => onDelete(trainee)}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="trainee-directory__cards">
                {trainees.length === 0 ? (
                    <EmptyState hasSearchQuery={hasSearchQuery} onAdd={onAdd} />
                ) : (
                    trainees.map((trainee) => (
                        <TraineeCard
                            key={trainee.id}
                            trainee={trainee}
                            onEdit={() => onEdit(trainee)}
                            onDelete={() => onDelete(trainee)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

interface EmptyStateProps {
    hasSearchQuery: boolean;
    onAdd: () => void;
}

function EmptyState({ hasSearchQuery, onAdd }: EmptyStateProps) {
    return (
        <div className="table-empty-state">
            <p className="table-empty-state__title">
                {hasSearchQuery ? 'No matching trainees' : 'No trainees yet'}
            </p>
            <p className="table-empty-state__description">
                {hasSearchQuery
                    ? 'Try another search term.'
                    : 'Add a trainee to start building the competition list.'}
            </p>
            {!hasSearchQuery && (
                <Button onClick={onAdd}>Add first trainee</Button>
            )}
        </div>
    );
}

interface TraineeRowProps {
    trainee: Trainee;
    onEdit: () => void;
    onDelete: () => void;
}

function TraineeRow({ trainee, onEdit, onDelete }: TraineeRowProps) {
    const initials = `${trainee.first_name.charAt(0)}${trainee.last_name.charAt(0)}`.toUpperCase();

    return (
        <tr>
            <td>
                <div className="trainee-cell">
                    <span className="trainee-avatar" aria-hidden="true">{initials}</span>
                    <span className="trainee-cell__name">
                        {trainee.first_name} {trainee.last_name}
                    </span>
                </div>
            </td>
            <td>{trainee.pole || <span className="table-muted">—</span>}</td>
            <td>{trainee.field_of_study || <span className="table-muted">—</span>}</td>
            <td>
                {trainee.academic_year
                    ? <span className="trainee-year-badge">{trainee.academic_year}</span>
                    : <span className="table-muted">—</span>}
            </td>
            <td>
                <div className="trainee-row-actions">
                    <button
                        type="button"
                        className="row-action row-action--edit"
                        onClick={onEdit}
                        aria-label={`Edit ${trainee.first_name} ${trainee.last_name}`}
                        title="Edit trainee"
                    >
                        <RiPencilFill aria-hidden="true" />
                        <span>Edit</span>
                    </button>
                    <button
                        type="button"
                        className="row-action row-action--delete"
                        onClick={onDelete}
                        aria-label={`Delete ${trainee.first_name} ${trainee.last_name}`}
                        title="Delete trainee"
                    >
                        <RiDeleteBinLine aria-hidden="true" />
                        <span>Delete</span>
                    </button>
                </div>
            </td>
        </tr>
    );
}

interface TraineeCardProps {
    trainee: Trainee;
    onEdit: () => void;
    onDelete: () => void;
}

function TraineeCard({ trainee, onEdit, onDelete }: TraineeCardProps) {
    const initials = `${trainee.first_name.charAt(0)}${trainee.last_name.charAt(0)}`.toUpperCase();

    return (
        <article className="trainee-card">
            <span className="trainee-avatar trainee-card__avatar" aria-hidden="true">
                {initials}
            </span>

            <div className="trainee-card__content">
                <div className="trainee-card__heading">
                    <h2 className="trainee-card__name">
                        {trainee.first_name} {trainee.last_name}
                    </h2>
                    {trainee.academic_year && (
                        <span className="trainee-year-badge">{trainee.academic_year}</span>
                    )}
                </div>

                <div className="trainee-card__details">
                    {trainee.field_of_study && <p>{trainee.field_of_study}</p>}
                    {trainee.pole && <p>{trainee.pole}</p>}
                    {!trainee.field_of_study && !trainee.pole && (
                        <p className="table-muted">No study details provided</p>
                    )}
                </div>

                <div className="trainee-card__actions">
                    <button
                        type="button"
                        className="trainee-card__action"
                        onClick={onEdit}
                        aria-label={`Edit ${trainee.first_name} ${trainee.last_name}`}
                    >
                        <RiPencilFill aria-hidden="true" />
                        <span>Edit</span>
                    </button>
                    <button
                        type="button"
                        className="trainee-card__action trainee-card__action--delete"
                        onClick={onDelete}
                        aria-label={`Delete ${trainee.first_name} ${trainee.last_name}`}
                    >
                        <RiDeleteBinLine aria-hidden="true" />
                        <span>Delete</span>
                    </button>
                </div>
            </div>
        </article>
    );
}
