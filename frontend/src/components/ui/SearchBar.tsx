interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export default function SearchBar({
    value,
    onChange,
    placeholder = 'Search trainees...',
}: SearchBarProps) {
    return (
        <div className="search-bar">
            <svg className="search-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
            </svg>
            <label className="sr-only" htmlFor="trainee-search">Search trainees</label>
            <input
                id="trainee-search"
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
            {value && (
                <button
                    type="button"
                    className="search-bar__clear"
                    onClick={() => onChange('')}
                    aria-label="Clear search"
                >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="m5 5 10 10M15 5 5 15" />
                    </svg>
                </button>
            )}
        </div>
    );
}
