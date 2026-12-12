export class DuplicateTraineeError extends Error {
    constructor() {
        super('A trainee with the same data already exists');
        this.name = 'DuplicateTraineeError';
    }
}
