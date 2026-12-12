export type AdminSection = 'Dashboard' | 'Trainees' | 'Committee' | 'Results';

interface NavBarProps {
    activeItem?: AdminSection;
}

const navigationItems: { label: AdminSection; href: string }[] = [
    { label: 'Dashboard', href: '#dashboard' },
    { label: 'Trainees', href: '#trainees' },
    { label: 'Committee', href: '#committee' },
    { label: 'Results', href: '#results' },
];

export default function NavBar({ activeItem = 'Trainees' }: NavBarProps) {
    return (
        <nav className="admin-nav" aria-label="Admin navigation">
            {navigationItems.map((item) => {
                const isActive = item.label === activeItem;

                return (
                    <a
                        key={item.label}
                        href={item.href}
                        className={`admin-nav__link${isActive ? ' admin-nav__link--active' : ''}`}
                        aria-current={isActive ? 'page' : undefined}
                    >
                        {item.label}
                    </a>
                );
            })}
        </nav>
    );
}
