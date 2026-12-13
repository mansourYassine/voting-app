export function fullName(person: { firstName: string; lastName: string }): string {
    return `${person.firstName} ${person.lastName}`;
}

export function initials(person: { firstName: string; lastName: string }): string {
    return `${firstLetter(person.firstName)}${firstLetter(person.lastName)}`.toUpperCase();
}

function firstLetter(value: string): string {
    return Array.from(value.trim())[0] ?? "";
}
