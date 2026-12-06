import { GithubIcon, LinkedinIcon, TelegramIcon } from "./Icons.jsx";
import { SOCIALS } from "../../content/profile.js";

const ICONS = { GitHub: GithubIcon, LinkedIn: LinkedinIcon, Telegram: TelegramIcon };

function SocialLinks({ className = "" }) {
    return (
        <ul className={`flex items-center gap-2 ${className}`}>
            {SOCIALS.map(s => {
                const Icon = ICONS[s.name];
                return (
                    <li key={s.name}>
                        <a
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={s.name}
                            title={s.name}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-link transition-colors hover:border-hover hover:text-hover"
                        >
                            <Icon className="h-5 w-5" />
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}

export default SocialLinks;
