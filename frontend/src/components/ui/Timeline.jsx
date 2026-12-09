function Timeline({ items, compact = false }) {
    return (
        <ol className="relative space-y-6 border-l border-line pl-6">
            {items.map(job => (
                <li key={job.company} className="relative">
                    <span className="absolute -left-[1.85rem] top-1.5 h-3 w-3 rounded-full border-2 border-hover bg-bg" aria-hidden="true" />
                    <p className="font-mono text-xs uppercase tracking-wide text-muted">{job.period}</p>
                    <h3 className="mt-1 text-base font-semibold sm:text-lg">
                        {job.role} <span className="font-normal text-muted">· {job.company}</span>
                    </h3>
                    {compact
                        ? <p className="mt-1 text-sm leading-relaxed text-muted sm:text-base">{job.summary}</p>
                        : (
                            <ul className="mt-2 space-y-1.5">
                                {job.points.map(point => (
                                    <li key={point} className="flex gap-2 text-sm leading-relaxed text-muted sm:text-base">
                                        <span className="text-anchor-hover">•</span>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                </li>
            ))}
        </ol>
    );
}

export default Timeline;
