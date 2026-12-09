import defaultTheme from "tailwindcss/defaultTheme";

export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                bg: "var(--bg-color)",
                surface: "var(--header-bg)",
                fg: "var(--text-color)",
                p: "var(--p-color)",
                muted: "var(--about-text-color)",
                heading: "var(--h-color)",
                link: "var(--link-color)",
                hover: "var(--link-hover)",
                anchor: "var(--anchor-color)",
                "anchor-hover": "var(--anchor-hover)",
                line: "var(--border)",
                btn: "var(--button-color)",
                input: "var(--input-text-color)",
                accent: "var(--add-review-button-color)",
                footer: "var(--footer-text-color)",
                chip: "var(--category-btn-color)",
            },
            fontFamily: {
                sans: ["'Inter Variable'", ...defaultTheme.fontFamily.sans],
                mono: ["'JetBrains Mono Variable'", ...defaultTheme.fontFamily.mono],
            },
            boxShadow: {
                theme: "var(--shadow)",
            },
            keyframes: {
                "fade-up": {
                    from: { opacity: "0", transform: "translateY(12px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                "slide-down": {
                    from: { opacity: "0", transform: "translateY(-8px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
            },
            animation: {
                "fade-up": "fade-up 0.5s ease-out both",
                "slide-down": "slide-down 0.2s ease-out both",
            },
        },
    },
    plugins: [],
};
