import { useState } from "react";
import { MailIcon, PhoneIcon } from "../../components/ui/Icons.jsx";
import HoneypotField from "../../components/ui/HoneypotField.jsx";
import Turnstile, { captchaEnabled } from "../../components/ui/Turnstile.jsx";

const SOCIALS = [
    { href: "https://www.linkedin.com/in/alan-arzumanjan/", badge: "https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white", alt: "LinkedIn" },
    { href: "https://github.com/alanarzumanjan", badge: "https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white", alt: "GitHub" },
    { href: "https://t.me/maindeline", badge: "https://img.shields.io/badge/Telegram-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white", alt: "Telegram" },
];

function Contacts() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [status, setStatus] = useState({ text: "", ok: true });
    const [sending, setSending] = useState(false);
    const [website, setWebsite] = useState("");
    const [captchaToken, setCaptchaToken] = useState("");
    const [captchaKey, setCaptchaKey] = useState(0);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (captchaEnabled && !captchaToken) {
            setStatus({ text: "Checking that you are not a robot, try again in a few seconds.", ok: false });
            return;
        }

        setSending(true);
        setStatus({ text: "Sending...", ok: true });
        try {
            const response = await fetch(`${backendUrl}/contacts`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, website, captchaToken }),
            });

            if (response.ok) {
                setStatus({ text: "Message sent successfully ✅", ok: true });
                setFormData({ name: "", email: "", message: "" });
            } else if (response.status === 429) {
                setStatus({ text: "Too many messages. Try again in 10 minutes.", ok: false });
            } else if (response.status === 400 && captchaEnabled) {
                setStatus({ text: "Captcha check failed. Try again.", ok: false });
            } else {
                setStatus({ text: "Failed to send message", ok: false });
            }
        }
        catch (error) {
            console.error("Error sending message:", error);
            setStatus({ text: "Server error.", ok: false });
        }
        finally {
            setSending(false);
            setCaptchaKey(k => k + 1);
        }
    };

    return (
        <div className="container-page">
            <h1 className="mb-8 text-center text-3xl font-bold sm:text-4xl">My Contacts</h1>

            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
                <div className="card space-y-5 p-6 animate-fade-up">
                    <a href="mailto:alanarzumanjan@gmail.com" className="group flex items-center gap-3 text-chip hover:text-anchor-hover">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-btn text-link transition-colors group-hover:bg-hover group-hover:text-white">
                            <MailIcon className="h-5 w-5" />
                        </span>
                        <span className="break-all text-base font-medium sm:text-lg">alanarzumanjan@gmail.com</span>
                    </a>
                    <a href="tel:+37126684439" className="group flex items-center gap-3 text-chip hover:text-anchor-hover">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-btn text-link transition-colors group-hover:bg-hover group-hover:text-white">
                            <PhoneIcon className="h-5 w-5" />
                        </span>
                        <span className="text-base font-medium sm:text-lg">+371 26 684 439</span>
                    </a>

                    <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                        {SOCIALS.map(s => (
                            <a key={s.alt} href={s.href} target="_blank" rel="noopener noreferrer" className="transition-transform hover:-translate-y-0.5">
                                <img className="h-8" src={s.badge} alt={s.alt} />
                            </a>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="card relative space-y-4 p-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                    <h2 className="text-2xl font-bold">Contact Me</h2>

                    <div>
                        <label className="label" htmlFor="name">Name</label>
                        <input className="field" type="text" id="name" name="name" value={formData.name} onChange={handleChange} required
                            placeholder="Enter your name" />
                    </div>

                    <div>
                        <label className="label" htmlFor="email">Email</label>
                        <input className="field" type="email" id="email" name="email" value={formData.email} onChange={handleChange} required
                            placeholder="Enter your email" />
                    </div>

                    <div>
                        <label className="label" htmlFor="message">Message</label>
                        <textarea className="field min-h-[8rem] resize-y" id="message" name="message" value={formData.message} onChange={handleChange} required
                            placeholder="Enter your message" />
                    </div>

                    <HoneypotField value={website} onChange={setWebsite} />
                    <Turnstile onToken={setCaptchaToken} resetKey={captchaKey} />

                    <button type="submit" id="submit" className="btn w-full py-2.5 text-base" disabled={sending}>
                        {sending ? "Sending..." : "Submit"}
                    </button>
                    {status.text && <p className={status.ok ? "text-sm" : "error-text"}>{status.text}</p>}
                </form>
            </div>
        </div>
    );
}

export default Contacts;
