import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SECTIONS } from "../content/defaults.js";

export function useSections() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [sections, setSections] = useState(DEFAULT_SECTIONS);

    useEffect(() => {
        const fetchSections = async () => {
            try {
                const res = await fetch(`${backendUrl}/sections`);
                if (!res.ok) return;

                const result = await res.json();
                const loaded = {};
                result.data.forEach(s => { loaded[s.key] = s.content; });
                setSections(prev => ({ ...prev, ...loaded }));
            } catch (err) {
                console.error("Error loading page sections:", err);
            }
        };

        fetchSections();
    }, [backendUrl]);

    const handleSaved = useCallback((key, content) => {
        setSections(prev => ({ ...prev, [key]: content }));
    }, []);

    return [sections, handleSaved];
}
