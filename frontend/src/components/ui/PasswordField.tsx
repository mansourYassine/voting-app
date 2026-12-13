import { useState, type InputHTMLAttributes } from "react";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import Field from "./Field";
import Input from "./Input";

interface PasswordFieldProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
}

export default function PasswordField({
    id,
    label,
    error,
    hint,
    className,
    ...props
}: PasswordFieldProps) {
    const [isVisible, setIsVisible] = useState(false);
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <Field id={id} label={label} error={error} hint={hint} className={className}>
            <div className="relative">
                <Input
                    id={id}
                    type={isVisible ? "text" : "password"}
                    invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    className="pr-11"
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setIsVisible((visible) => !visible)}
                    aria-label={isVisible ? "Hide password" : "Show password"}
                    aria-controls={id}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-neutral-500 transition-colors hover:text-neutral-800"
                >
                    {isVisible ? (
                        <RiEyeOffLine aria-hidden="true" className="size-4" />
                    ) : (
                        <RiEyeLine aria-hidden="true" className="size-4" />
                    )}
                </button>
            </div>
        </Field>
    );
}
