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
