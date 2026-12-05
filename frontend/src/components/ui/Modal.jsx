import { useEffect } from "react";

function Modal({ title, onClose, children, size = "max-w-lg" }) {
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleKey);
        return () => {
            document.body.style.overflow = overflow;
            document.removeEventListener("keydown", handleKey);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`card relative flex max-h-[92vh] w-full ${size} animate-fade-up flex-col rounded-b-none sm:rounded-b-2xl`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
                    <h2 className="text-lg font-semibold sm:text-xl">{title}</h2>
                    <button type="button" className="btn h-9 w-9 shrink-0 p-0 text-base" onClick={onClose} aria-label="Close">✕</button>
                </div>
                <div className="overflow-y-auto px-5 py-5 sm:px-6">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Modal;
