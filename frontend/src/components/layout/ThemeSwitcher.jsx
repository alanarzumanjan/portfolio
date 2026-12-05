import { THEMES, useTheme } from "../../context/ThemeContext.jsx";

function formatName(theme) {
    return theme.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function ThemeSwitcher({ className = "" }) {
    const { theme, setTheme } = useTheme();

    return (
        <select
            aria-label="Theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className={`cursor-pointer rounded-lg border border-line bg-btn px-2 py-1.5 text-sm text-link transition-colors hover:bg-hover focus:outline-none focus:ring-1 focus:ring-hover ${className}`}
        >
            {THEMES.map(t => (
                <option key={t} value={t} className="bg-surface text-fg">
                    {formatName(t)}
                </option>
            ))}
        </select>
    );
}

export default ThemeSwitcher;
