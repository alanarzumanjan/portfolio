import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext.jsx";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
let scriptPromise;

function loadScript() {
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
            script.async = true;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    return scriptPromise;
}

function Turnstile({ onToken, resetKey = 0 }) {
    const containerRef = useRef(null);
    const { isDark } = useTheme();

    useEffect(() => {
        if (!SITE_KEY) return;

        let widgetId;
        let cancelled = false;
        onToken("");

        loadScript()
            .then(() => {
                if (cancelled || !containerRef.current) return;
                widgetId = window.turnstile.render(containerRef.current, {
                    sitekey: SITE_KEY,
                    theme: isDark ? "dark" : "light",
                    appearance: "interaction-only",
                    size: "flexible",
                    callback: onToken,
                    "expired-callback": () => onToken(""),
                    "error-callback": () => onToken(""),
                });
            })
            .catch(err => console.error("Error loading captcha:", err));

        return () => {
            cancelled = true;
            if (widgetId !== undefined) window.turnstile?.remove(widgetId);
        };
    }, [resetKey, isDark, onToken]);

    if (!SITE_KEY) return null;
    return <div ref={containerRef} className="w-full overflow-hidden rounded-lg empty:hidden" />;
}

export const captchaEnabled = Boolean(SITE_KEY);

export default Turnstile;
