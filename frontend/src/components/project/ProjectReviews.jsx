import { useEffect, useState } from "react";
import Modal from "../ui/Modal.jsx";
import HoneypotField from "../ui/HoneypotField.jsx";
import Turnstile, { captchaEnabled } from "../ui/Turnstile.jsx";
import { useAdmin } from "../../context/AdminContext.jsx";

const EMOJIS = ["👍", "❤️", "😂", "🔥"];

function ProjectReviews({ projectId }) {
    const [reviews, setReviews] = useState([]);
    const [username, setUsername] = useState("");
    const [comment, setComment] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [sending, setSending] = useState(false);
    const [openReactionMenuId, setOpenReactionMenuId] = useState(null);
    const [website, setWebsite] = useState("");
    const [captchaToken, setCaptchaToken] = useState("");
    const [captchaKey, setCaptchaKey] = useState(0);
    const [reviewError, setReviewError] = useState("");

    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const { isAdmin, authFetch } = useAdmin();

    useEffect(() => {
        if (!projectId) return;

        const fetchReviews = async () => {
            try {
                const res = await fetch(`${backendUrl}/reviews/project/${projectId}`);
                setReviews(await res.json());
            } catch (err) {
                console.error("Error loading reviews:", err);
            }
        };

        fetchReviews();
    }, [projectId, backendUrl]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim() || !comment.trim()) return;
        if (captchaEnabled && !captchaToken) {
            setReviewError("Checking that you are not a robot, try again in a few seconds.");
            return;
        }

        setReviewError("");
        setSending(true);
        try {
            const res = await fetch(`${backendUrl}/reviews/${projectId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, comment, website, captchaToken }),
            });

            if (res.ok) {
                const result = await res.json();
                if (result.data) setReviews((prev) => [...prev, result.data]);
                setUsername("");
                setComment("");
                setShowForm(false);
            } else if (res.status === 429) {
                setReviewError("Too many reviews. Try again in 10 minutes.");
            } else {
                setReviewError(captchaEnabled ? "Captcha check failed. Try again." : "Failed to send review.");
            }
        } catch (err) {
            console.error("Error submitting review:", err);
            setReviewError("Server error.");
        } finally {
            setSending(false);
            setCaptchaKey(k => k + 1);
        }
    };

    const handleReact = async (reviewId, emoji) => {
        const review = reviews.find(r => r.id === reviewId);
        const reacted = review?.reactions?.some(r => r.emoji === emoji && r.reactedByMe);

        const url = reacted
            ? `${backendUrl}/reactions/review/${reviewId}?emoji=${encodeURIComponent(emoji)}`
            : `${backendUrl}/reactions/${reviewId}`;

        try {
            const res = await fetch(url, {
                method: reacted ? "DELETE" : "POST",
                headers: { "Content-Type": "application/json" },
                body: reacted ? null : JSON.stringify({ emoji }),
            });
            if (!res.ok) return;

            const { data } = await res.json();

            setReviews(prev => prev.map(r => {
                if (r.id !== reviewId) return r;

                const others = (r.reactions ?? []).filter(x => x.emoji !== emoji);
                const updated = data.count > 0 ? [...others, data] : others;
                const order = EMOJIS.reduce((acc, e, i) => ({ ...acc, [e]: i }), {});
                updated.sort((x, y) => (order[x.emoji] ?? 99) - (order[y.emoji] ?? 99));

                return { ...r, reactions: updated };
            }));
        } catch (err) {
            console.error("Failed to toggle reaction:", err);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm("Delete this review?")) return;

        try {
            const res = await authFetch(`${backendUrl}/reviews/${reviewId}`, { method: "DELETE" });
            if (res.ok) setReviews(prev => prev.filter(r => r.id !== reviewId));
        } catch (err) {
            console.error("Failed to delete review:", err);
        }
    };

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (!e.target.closest("[data-reaction-menu]")) {
                setOpenReactionMenuId(null);
            }
        };
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, []);

    return (
        <>
        <section className="card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold sm:text-2xl">Reviews ({reviews.length})</h2>
                <button className="btn rounded-full" onClick={() => setShowForm(true)}>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-hover text-sm leading-none text-white">+</span>
                    Add review
                </button>
            </div>

            {reviews.length === 0 && <p>No reviews yet.</p>}

            <div className="space-y-4">
                {reviews.map((review) => (
                    <article key={review.id} className="rounded-xl border border-line bg-surface p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <p className="font-semibold text-heading">{review.username}</p>
                            <div className="flex items-center gap-3">
                                <small className="text-xs text-muted">{new Date(review.createdAt).toLocaleString()}</small>
                                {isAdmin && (
                                    <button className="btn px-2 py-0.5 text-xs text-red-500" onClick={() => handleDeleteReview(review.id)}>Delete</button>
                                )}
                            </div>
                        </div>
                        <p className="mt-2 whitespace-pre-line break-words leading-relaxed">{review.comment}</p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            {review.reactions?.map((reaction) => (
                                <button key={reaction.emoji} className={`btn rounded-full px-3 py-1 ${reaction.reactedByMe ? "border-hover" : ""}`}
                                    aria-pressed={reaction.reactedByMe}
                                    onClick={() => handleReact(review.id, reaction.emoji)}>
                                    {reaction.emoji} {reaction.count}
                                </button>
                            ))}

                            <div className="relative" data-reaction-menu>
                                <button
                                    className="btn h-8 w-8 rounded-full p-0"
                                    aria-label="Add reaction"
                                    onClick={() =>
                                        setOpenReactionMenuId(
                                            openReactionMenuId === review.id ? null : review.id
                                        )
                                    }>
                                    +
                                </button>

                                {openReactionMenuId === review.id && (
                                    <div className="absolute bottom-full left-0 z-10 mb-2 flex gap-1 rounded-full border border-line bg-surface p-1 shadow-theme animate-slide-down">
                                        {EMOJIS.map((emoji) => (
                                            <button
                                                key={emoji}
                                                className="h-9 w-9 rounded-full text-lg transition-transform hover:scale-125"
                                                onClick={() => {
                                                    const mine = review.reactions?.some(r => r.emoji === emoji && r.reactedByMe);
                                                    if (!mine) handleReact(review.id, emoji);
                                                    setOpenReactionMenuId(null);
                                                }}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>

        {showForm && (
            <Modal title="Leave a review" onClose={() => setShowForm(false)}>
                <form className="relative space-y-4" onSubmit={handleReviewSubmit}>
                    <input
                        className="field"
                        type="text"
                        placeholder="Your name"
                        maxLength={50}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                    <textarea
                        className="field min-h-[7rem] resize-y"
                        placeholder="Your comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        required
                    />
                    <HoneypotField value={website} onChange={setWebsite} />
                    <Turnstile onToken={setCaptchaToken} resetKey={captchaKey} />
                    {reviewError && <p className="error-text">{reviewError}</p>}
                    <button type="submit" className="btn w-full py-2.5" disabled={sending}>
                        {sending ? "Sending..." : "Submit"}
                    </button>
                </form>
            </Modal>
        )}
        </>
    );
}

export default ProjectReviews;
