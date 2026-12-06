export function MailIcon({ className = "" }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
    );
}

export function PhoneIcon({ className = "" }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 4h3.2l1.6 4-2 1.3a11 11 0 0 0 6.9 6.9l1.3-2 4 1.6V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
    );
}

function Svg({ className, children }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {children}
        </svg>
    );
}

export function ShieldIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" />
            <path d="m9 12 2 2 4-4" />
        </Svg>
    );
}

export function DatabaseIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
            <path d="M4.5 5.5v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V5.5" />
            <path d="M4.5 12v6.5c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V12" />
        </Svg>
    );
}

export function NetworkIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <rect x="9" y="3" width="6" height="5" rx="1.2" />
            <rect x="3" y="16" width="6" height="5" rx="1.2" />
            <rect x="15" y="16" width="6" height="5" rx="1.2" />
            <path d="M12 8v4M6 16v-2h12v2" />
        </Svg>
    );
}

export function CodeIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
        </Svg>
    );
}

function Brand({ className, d }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={d} />
        </svg>
    );
}

export function GithubIcon({ className = "" }) {
    return <Brand className={className} d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />;
}

export function LinkedinIcon({ className = "" }) {
    return <Brand className={className} d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z" />;
}

export function TelegramIcon({ className = "" }) {
    return <Brand className={className} d="M21.9 4.3 18.7 19.4c-.24 1.07-.87 1.33-1.76.83l-4.87-3.59-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.96 9.03-8.16c.39-.35-.09-.54-.61-.2L6.35 13.1 1.54 11.6c-1.05-.33-1.07-1.05.22-1.55l18.8-7.25c.87-.32 1.64.2 1.34 1.5Z" />;
}

export function ArrowIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </Svg>
    );
}

export function DownloadIcon({ className = "" }) {
    return (
        <Svg className={className}>
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
        </Svg>
    );
}
