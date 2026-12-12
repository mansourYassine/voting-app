import epscLogo from '../../assets/images/logo/epsc.svg';
import NavBar, { type AdminSection } from '../ui/NavBar';

interface HeaderProps {
    activeItem?: AdminSection;
}

export default function Header({ activeItem = 'Trainees' }: HeaderProps) {
    return (
        <header className="app-header">
            <div className="app-header__brand">
                <div className="app-header__logo-wrap">
                    <img src={epscLogo} alt="EPSC42" className="app-header__logo" />
                </div>

                <div className="app-header__brand-copy">
                    <span className="app-header__brand-name">
                        EPSC<span className="app-header__brand-name-accent">42</span>
                    </span>
                    <span className="app-header__brand-description">
                        CMC CS · English Public Speaking Competition
                    </span>
                </div>
            </div>

            <NavBar activeItem={activeItem} />
        </header>
    );
}
