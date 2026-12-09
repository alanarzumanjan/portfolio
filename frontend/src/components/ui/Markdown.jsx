export const MARKDOWN_COMPONENTS = {
    h3: ({ children }) => <h3 className="mb-2 mt-6 text-lg font-semibold first:mt-0">{children}</h3>,
    p: ({ children }) => <p className="mt-4 leading-relaxed text-muted first:mt-0 [h3+&]:mt-0">{children}</p>,
    ul: ({ children }) => <ul className="mt-4 space-y-2 first:mt-0 [h3+&]:mt-0">{children}</ul>,
    ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted first:mt-0 [h3+&]:mt-0">{children}</ol>,
    li: ({ children }) => (
        <li className="flex gap-2 leading-relaxed text-muted">
            <span className="text-anchor-hover">•</span>
            <span>{children}</span>
        </li>
    ),
    strong: ({ children }) => <strong className="text-anchor-hover">{children}</strong>,
    a: ({ href, children }) => <a className="text-anchor underline hover:text-anchor-hover" href={href} target="_blank" rel="noreferrer">{children}</a>,
    code: ({ children }) => <code className="rounded bg-btn px-1 py-0.5 text-sm">{children}</code>,
};
