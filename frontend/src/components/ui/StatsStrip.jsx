import { useEffect, useRef, useState } from "react";

const DURATION = 2200;

const parse = (value) => {
    const match = String(value).match(/^([^\d]*)([\d,]+)(.*)$/);
    if (!match) return null;
    return { prefix: match[1], number: Number(match[2].replace(/,/g, "")), suffix: match[3], grouped: match[2].includes(",") };
};

const format = (n, grouped) => grouped ? n.toLocaleString("en-US") : String(n);

function useGithubContributions(user) {
    const [count, setCount] = useState(null);
    const [failed, setFailed] = useState(false);
    const year = new Date().getFullYear();

    useEffect(() => {
        if (!user) return;
        const controller = new AbortController();

        const fetchCount = async () => {
            try {
                const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=${year}`, { signal: controller.signal });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const result = await res.json();
                const total = result?.total?.[year];
                if (!Number.isFinite(total)) throw new Error("No total in response");
                setCount(total);
            } catch (err) {
                if (err.name === "AbortError") return;
                console.error("Error loading GitHub contributions:", err);
                setFailed(true);
            }
        };

        fetchCount();
        return () => controller.abort();
    }, [user, year]);

    return { count, failed, year };
}

function CountUp({ value, start }) {
    const target = parse(value);
    const number = target?.number;
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (!start || number == null) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let frame;
        const begin = performance.now();
        const tick = (now) => {
            const progress = reduced ? 1 : Math.min((now - begin) / DURATION, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCurrent(Math.round(number * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [start, number]);

    if (!target) return value;
    const suffix = current === 1 && target.number !== 1 ? target.suffix.replace(/s$/, "") : target.suffix;
    return `${target.prefix}${format(current, target.grouped)}${suffix}`;
}

function GithubStat({ stat, start }) {
    const { count, failed, year } = useGithubContributions(stat.github);

    if (failed) {
        return (
            <Cell label={stat.label}>
                <CountUp value={stat.value} start={start} />
            </Cell>
        );
    }

    const value = count != null ? count.toLocaleString("en-US") : null;

    return (
        <Cell label={value ? `${stat.label} in ${year}` : stat.label}>
            {value ? <CountUp value={value} start={start} /> : <span className="opacity-40">—</span>}
        </Cell>
    );
}

function Cell({ label, children }) {
    return (
        <div className="flex flex-col gap-1 bg-bg px-4 py-5 text-center sm:px-6">
            <dt className="order-2 text-xs text-muted sm:text-sm">{label}</dt>
            <dd className="order-1 font-mono text-2xl font-bold tabular-nums text-heading sm:text-3xl">{children}</dd>
        </div>
    );
}

function StatsStrip({ stats }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setVisible(true);
                observer.disconnect();
            }
        }, { threshold: 0.4 });

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <dl ref={ref} aria-label="Highlights" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
            {stats.map(stat => stat.github
                ? <GithubStat key={stat.label} stat={stat} start={visible} />
                : (
                    <Cell key={stat.label} label={stat.label}>
                        <CountUp value={stat.value} start={visible} />
                    </Cell>
                ))}
        </dl>
    );
}

export default StatsStrip;
