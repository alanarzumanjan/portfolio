import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAdmin } from "../context/AdminContext.jsx";

const GOATCOUNTER_URL = import.meta.env.VITE_GOATCOUNTER_URL;
const SCRIPT_ID = "goatcounter";

function loadScript() {
    if (document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.dataset.goatcounter = GOATCOUNTER_URL;
    script.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
    document.body.appendChild(script);
}

function Analytics() {
    const location = useLocation();
    const { isAdmin, ready } = useAdmin();

    useEffect(() => {
        if (!GOATCOUNTER_URL || !ready || isAdmin) return;
        if (location.pathname.startsWith("/admin")) return;

        loadScript();
        const path = location.pathname + location.search;
        const count = () => window.goatcounter?.count({ path });

        if (window.goatcounter?.count) {
            count();
            return;
        }

        const script = document.getElementById(SCRIPT_ID);
        script.addEventListener("load", count, { once: true });
        return () => script.removeEventListener("load", count);
    }, [location, ready, isAdmin]);

    return null;
}

export default Analytics;
