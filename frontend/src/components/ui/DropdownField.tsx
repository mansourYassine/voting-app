import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface DropdownFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    icon: ReactNode;
    options: readonly string[];
    placeholder: string;
    menuPlacement?: 'auto' | 'below';
    required?: boolean;
}

export default function DropdownField({
    id,
    label,
    value,
    onChange,
    icon,
    options,
    placeholder,
    menuPlacement = 'auto',
    required = false,
}: DropdownFieldProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [placement, setPlacement] = useState<'above' | 'below'>('below');
    const [maxMenuHeight, setMaxMenuHeight] = useState(240);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
    const labelId = useId();
    const listboxId = useId();
    const selectedIndex = options.indexOf(value);

    useEffect(() => {
        if (!isOpen) return;
        const currentOption = optionRefs.current[activeIndex];
        currentOption?.focus();
        currentOption?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [isOpen]);

    const openMenu = () => {
        const control = rootRef.current?.getBoundingClientRect();
        const modalBody = rootRef.current?.closest<HTMLElement>('.modal__body');
        const body = modalBody?.getBoundingClientRect();

        if (control && body) {
            const desktopScale = window.matchMedia('(min-width: 1600px)').matches ? 1.25 : 1;
            const spaceAbove = Math.max(0, control.top - body.top - 8);
            const spaceBelow = Math.max(0, body.bottom - control.bottom - 8);
            const idealHeight = Math.min(
                360 * desktopScale,
                (options.length + 1) * 36 * desktopScale,
            );
            const openAbove = menuPlacement === 'auto' && spaceBelow < idealHeight && spaceAbove > spaceBelow;
            const availableSpace = openAbove ? spaceAbove : spaceBelow;

            setPlacement(openAbove ? 'above' : 'below');
            setMaxMenuHeight(Math.min(idealHeight, availableSpace));
        } else {
            setPlacement('below');
            setMaxMenuHeight(240);
        }

        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setIsOpen(true);
    };

    const closeMenu = (restoreFocus = false) => {
        setIsOpen(false);
        if (restoreFocus) triggerRef.current?.focus();
    };

    const selectOption = (option: string) => {
        onChange(option);
        closeMenu(true);
    };

    const moveActiveOption = (nextIndex: number) => {
        setActiveIndex(Math.max(0, Math.min(options.length - 1, nextIndex)));
    };

    const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (isOpen) return;
            openMenu();
        }
    };

    const handleOptionKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveActiveOption(index + 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveActiveOption(index - 1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            moveActiveOption(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            moveActiveOption(options.length - 1);
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            selectOption(options[index]);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            closeMenu(true);
        }
    };

    return (
        <div
            ref={rootRef}
            className={`form-field__control form-field__control--select${value ? ' has-value' : ''}${isOpen ? ' is-open' : ''}`}
        >
            <span className="form-field__icon" aria-hidden="true">
                {icon}
            </span>
            <button
                ref={triggerRef}
                id={id}
                type="button"
                className={`form-field__input form-field__select-trigger${selectedIndex < 0 ? ' is-placeholder' : ''}`}
                role="combobox"
                aria-labelledby={labelId}
                aria-required={required}
                aria-valuetext={selectedIndex >= 0 ? value : placeholder}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
                aria-activedescendant={isOpen ? `${id}-option-${activeIndex}` : undefined}
                onClick={() => (isOpen ? closeMenu() : openMenu())}
                onKeyDown={handleTriggerKeyDown}
            >
                <span>{selectedIndex >= 0 ? value : placeholder}</span>
            </button>
            <label id={labelId} className="form-field__label form-field__label--select" htmlFor={id}>
                {label}
                {required && <span className="form-field__required" aria-hidden="true"> *</span>}
            </label>
            {isOpen && (
                <div
                    id={listboxId}
                    className={`form-field__options form-field__options--${placement}`}
                    role="listbox"
                    aria-labelledby={labelId}
                    style={{ maxHeight: maxMenuHeight }}
                >
                    <div
                        className="form-field__option form-field__option--placeholder"
                        role="option"
                        aria-disabled="true"
                        aria-selected={selectedIndex < 0}
                    >
                        {placeholder}
                    </div>
                    {options.map((option, index) => (
                        <div
                            key={option}
                            ref={(element) => {
                                optionRefs.current[index] = element;
                            }}
                            id={`${id}-option-${index}`}
                            className="form-field__option"
                            role="option"
                            aria-selected={value === option}
                            tabIndex={activeIndex === index ? 0 : -1}
                            onClick={() => selectOption(option)}
                            onKeyDown={(event) => handleOptionKeyDown(event, index)}
                            onMouseEnter={() => setActiveIndex(index)}
                        >
                            {option}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
