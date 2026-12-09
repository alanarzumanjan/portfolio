import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext.jsx";

function formatDate(value) {
    return new Date(value).toLocaleString();
}

function Messages() {
    const { isAdmin, ready, authFetch, setUnread } = useAdmin();
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);

    const applyList = useCallback((list) => {
        setMessages(list);
        setUnread(list.filter(m => !m.isRead).length);
    }, [setUnread]);

    useEffect(() => {
        if (!isAdmin) return;

        const load = async () => {
            try {
                const res = await authFetch(`${backendUrl}/contacts`);
                if (!res.ok) throw new Error("Failed to load messages.");
                const result = await res.json();
                applyList(result.data ?? []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [isAdmin, backendUrl, authFetch, applyList]);

    if (!ready) return <p className="container-page text-center">Loading...</p>;
    if (!isAdmin) return <Navigate to="/admin" replace />;

    const replaceMessage = (updated) => {
        applyList(messages.map(m => m.id === updated.id ? updated : m));
    };

    const run = async (id, action) => {
        setError("");
        setBusyId(id);
        try {
            await action();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const toggleRead = (m) => run(m.id, async () => {
        const res = await authFetch(`${backendUrl}/contacts/${m.id}/read`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isRead: !m.isRead }),
        });
        if (!res.ok) throw new Error("Failed to update message.");
        const result = await res.json();
        replaceMessage(result.data);
    });

    const resend = (m) => run(m.id, async () => {
        const res = await authFetch(`${backendUrl}/contacts/${m.id}/resend`, { method: "POST" });
        if (!res.ok) throw new Error("Failed to resend email.");
        const result = await res.json();
        replaceMessage(result.data);
        if (!result.data.emailSent) throw new Error(`Email failed again: ${result.data.emailError}`);
    });

    const remove = (m) => {
        if (!window.confirm(`Delete message from ${m.name}?`)) return;
        run(m.id, async () => {
            const res = await authFetch(`${backendUrl}/contacts/${m.id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete message.");
            applyList(messages.filter(x => x.id !== m.id));
        });
    };

    const unreadCount = messages.filter(m => !m.isRead).length;
    const failedCount = messages.filter(m => !m.emailSent).length;
    const visible = messages.filter(m =>
        filter === "unread" ? !m.isRead : filter === "failed" ? !m.emailSent : true);

    const FILTERS = [
        { key: "all", label: `All (${messages.length})` },
        { key: "unread", label: `Unread (${unreadCount})` },
        { key: "failed", label: `Email failed (${failedCount})` },
    ];

    return (
        <div className="container-page">
            <div className="mb-8 flex flex-col items-center gap-5">
                <h1 className="text-3xl font-bold sm:text-4xl">Messages</h1>
                <div className="flex flex-wrap justify-center gap-2">
                    {FILTERS.map(f => (
                        <button key={f.key} onClick={() => setFilter(f.key)}
                            className={`btn rounded-full px-4 py-1.5 ${filter === f.key ? "btn-active" : ""}`}>
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && <p className="error-text mb-4 text-center">{error}</p>}

            {loading ? (
                <p className="text-center">Loading...</p>
            ) : visible.length === 0 ? (
                <p className="text-center">No messages here.</p>
            ) : (
                <div className="mx-auto max-w-3xl space-y-4">
                    {visible.map(m => (
                        <article key={m.id} className={`card p-5 animate-fade-up ${m.isRead ? "opacity-80" : "border-hover"}`}>
                            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                                <div className="min-w-0">
                                    <p className="flex items-center gap-2 font-semibold text-heading">
                                        {!m.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-hover" aria-label="Unread" />}
                                        {m.name}
                                    </p>
                                    <a href={`mailto:${m.email}`} className="break-all text-sm text-anchor hover:underline">{m.email}</a>
                                </div>
                                <div className="flex flex-col items-end gap-1 text-right">
                                    <small className="text-xs text-muted">{formatDate(m.createdAt)}</small>
                                    {m.emailSent ? (
                                        <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">✓ Email sent</span>
                                    ) : (
                                        <span className="rounded-full border border-red-500 px-2 py-0.5 text-xs text-red-500" title={m.emailError ?? ""}>✕ Email failed</span>
                                    )}
                                </div>
                            </div>

                            <p className="mt-3 whitespace-pre-line break-words leading-relaxed">{m.message}</p>

                            {!m.emailSent && m.emailError && (
                                <p className="mt-3 break-words rounded-lg border border-line bg-surface p-2 text-xs text-muted">{m.emailError}</p>
                            )}

                            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`} className="btn px-3 py-1.5">Reply</a>
                                <button className="btn px-3 py-1.5" disabled={busyId === m.id} onClick={() => toggleRead(m)}>
                                    {m.isRead ? "Mark unread" : "Mark read"}
                                </button>
                                {!m.emailSent && (
                                    <button className="btn px-3 py-1.5" disabled={busyId === m.id} onClick={() => resend(m)}>Resend email</button>
                                )}
                                <button className="btn ml-auto px-3 py-1.5 text-red-500" disabled={busyId === m.id} onClick={() => remove(m)}>Delete</button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Messages;
