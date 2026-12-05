import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AdminContext = createContext(null);

const ADMIN_HEADERS = { "X-Requested-With": "XMLHttpRequest" };

export function AdminProvider({ children }) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [isAdmin, setIsAdmin] = useState(false);
    const [ready, setReady] = useState(false);
    const [unread, setUnread] = useState(0);

    const authFetch = useCallback(async (url, options = {}) => {
        const res = await fetch(url, {
            ...options,
            credentials: "include",
            headers: { ...ADMIN_HEADERS, ...(options.headers ?? {}) },
        });

        if (res.status === 401) {
            setIsAdmin(false);
            setUnread(0);
            throw new Error("Session expired. Log in again.");
        }

        return res;
    }, []);

    const refreshUnread = useCallback(async () => {
        try {
            const res = await authFetch(`${backendUrl}/contacts`);
            if (res.ok) {
                const result = await res.json();
                setUnread(result.unread ?? 0);
            }
        } catch (err) {
            console.error("Error loading unread messages:", err);
        }
    }, [authFetch, backendUrl]);

    useEffect(() => {
        try {
            localStorage.removeItem("adminToken");
        } catch {
        }

        const checkSession = async () => {
            try {
                const res = await fetch(`${backendUrl}/auth/me`, { credentials: "include" });
                setIsAdmin(res.ok);
            } catch (err) {
                console.error("Error checking admin session:", err);
            } finally {
                setReady(true);
            }
        };

        checkSession();
    }, [backendUrl]);

    useEffect(() => {
        if (isAdmin) refreshUnread();
    }, [isAdmin, refreshUnread]);

    const login = async (login, password) => {
        const res = await fetch(`${backendUrl}/auth/login`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login, password }),
        });

        if (res.status === 401) throw new Error("Wrong login or password.");
        if (res.status === 429) throw new Error("Too many attempts. Wait 10 minutes.");
        if (!res.ok) throw new Error("Login failed. Try again later.");

        setIsAdmin(true);
    };

    const logout = async () => {
        try {
            await fetch(`${backendUrl}/auth/logout`, { method: "POST", credentials: "include" });
        } catch (err) {
            console.error("Error logging out:", err);
        }
        setIsAdmin(false);
        setUnread(0);
    };

    return (
        <AdminContext.Provider value={{ isAdmin, ready, login, logout, authFetch, unread, setUnread, refreshUnread }}>
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    return useContext(AdminContext);
}
