import type { ReactNode } from 'react';

interface FormFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    icon: ReactNode;
    placeholder?: string;
    required?: boolean;
}

export default function FormField({
    id,
    label,
    value,
    onChange,
    icon,
    placeholder,
    required = false,
}: FormFieldProps) {
    return (
        <div className="form-field">
            <div className={`form-field__control${value ? ' has-value' : ''}`}>
                <span className="form-field__icon" aria-hidden="true">
                    {icon}
                </span>
                <input
                    id={id}
                    name={id}
                    className="form-field__input"
                    type="text"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder ?? ' '}
                    required={required}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                />
                <label className="form-field__label" htmlFor={id}>
                    {label}
                    {required && <span className="form-field__required" aria-hidden="true"> *</span>}
                </label>
            </div>
        </div>
    );
}
