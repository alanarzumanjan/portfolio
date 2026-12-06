import { NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from "react";
import ThemeSwitcher from "./ThemeSwitcher.jsx";
import { useAdmin } from "../../context/AdminContext.jsx";

const LINKS = [
    { to: "/home", label: "Home" },
    { to: "/projects", label: "Projects" },
    { to: "/contacts", label: "Contacts" },
    { to: "/about", label: "About" },
];

const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:text-base ${isActive ? "bg-hover text-white" : "text-link hover:bg-hover"}`;

function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const { isAdmin, logout, unread } = useAdmin();

    const messagesLink = (
        <NavLink to="/admin/messages" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
                Messages
                {unread > 0 && (
                    <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-bold leading-none text-white">{unread}</span>
                )}
            </span>
        </NavLink>
    );
    const location = useLocation();

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    return (
        <header className="sticky top-0 z-40 border-b border-line bg-surface">
            <div className="container-page flex h-16 items-center justify-between gap-4">
                <NavLink to="/home" className="shrink-0 text-xl font-bold tracking-tight text-fg">
                    maindeline
                </NavLink>

                <nav className="hidden items-center gap-1 md:flex">
                    {LINKS.map(l => (
                        <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
                    ))}
                    {isAdmin && messagesLink}
                    {isAdmin && (
                        <button className="btn ml-2" onClick={logout}>Logout</button>
                    )}
                </nav>

                <div className="flex items-center gap-2">
                    <ThemeSwitcher className="max-w-[8.5rem]" />
                    <button
                        className="btn h-10 w-10 p-0 text-xl md:hidden"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label="Menu"
                        aria-expanded={isOpen}
                    >
                        {isOpen ? "✕" : "☰"}
                    </button>
                </div>
            </div>

            {isOpen && (
                <nav className="animate-slide-down border-t border-line bg-surface md:hidden">
                    <div className="container-page flex flex-col gap-1 py-3">
                        {LINKS.map(l => (
                            <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
                        ))}
                        {isAdmin && messagesLink}
                        {isAdmin && (
                            <button className="btn mt-1 w-full" onClick={() => { logout(); setIsOpen(false); }}>Logout</button>
                        )}
                    </div>
                </nav>
            )}
        </header>
    );
}

export default Header;
