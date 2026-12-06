import { useState } from "react";
import { Link } from "react-router-dom";

const VISIBLE = 5;
const CHIP = "rounded-full border border-line px-3 py-1 text-xs font-medium";

function ConceptCard({ group, icon: Icon, projectIds }) {
    const [expanded, setExpanded] = useState(false);
    const hidden = group.items.length - VISIBLE;
    const items = expanded ? group.items : group.items.slice(0, VISIBLE);

    return (
        <article className="card flex flex-col gap-4 p-5">
            <h3 className="flex items-center gap-2.5 text-lg font-semibold">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-btn text-hover">
                    <Icon className="h-5 w-5" />
                </span>
                {group.title}
            </h3>

            <ul className="flex flex-wrap gap-2" id={`concepts-${group.id}`}>
                {items.map(item => (
                    <li key={item} className={`${CHIP} text-muted`}>{item}</li>
                ))}
                {hidden > 0 && (
                    <li>
                        <button
                            type="button"
                            className={`${CHIP} border-dashed text-heading transition-colors hover:border-hover hover:text-hover`}
                            onClick={() => setExpanded(!expanded)}
                            aria-expanded={expanded}
                            aria-controls={`concepts-${group.id}`}
                        >
                            {expanded ? "Show less" : `+${hidden} more`}
                        </button>
                    </li>
                )}
            </ul>

            {group.usedIn.length > 0 && (
                <p className="mt-auto text-sm leading-relaxed text-muted">
                    Used in:{" "}
                    {group.usedIn.map((use, i) => {
                        const id = use.project ? projectIds[use.project] : null;
                        const label = use.note ? `${use.title} (${use.note})` : use.title;
                        return (
                            <span key={use.title}>
                                {i > 0 && ", "}
                                {id
                                    ? <Link className="font-medium text-heading underline decoration-line underline-offset-2 transition-colors hover:text-hover" to={`/projects/${id}`}>{label}</Link>
                                    : label}
                            </span>
                        );
                    })}
                </p>
            )}
        </article>
    );
}

export default ConceptCard;
