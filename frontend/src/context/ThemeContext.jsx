import { createContext, useContext, useEffect, useState } from "react";

export const THEMES = ["light", "dark", "choco", "dracula", "ocean", "sepia", "blush", "blush-dark", "evergreen", "midnight-aurora", "sunset-sorbet", "matrix"];
const DARK_THEMES = ["dark", "dracula", "blush-dark", "midnight-aurora", "matrix"];

const ThemeContext = createContext(null);

function readTheme() {
    try {
        const saved = localStorage.getItem("theme");
        return THEMES.includes(saved) ? saved : "light";
    } catch {
        return "light";
    }
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(readTheme);

    useEffect(() => {
        document.body.classList.remove(...THEMES.map(t => `theme-${t}`));
        document.body.classList.add(`theme-${theme}`);
        try {
            localStorage.setItem("theme", theme);
        } catch {
        }
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme, isDark: DARK_THEMES.includes(theme) }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}
