import { useEffect, useRef, useState } from "react";

function Reveal({ as: Tag = "section", className = "", children, ...props }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        if (!("IntersectionObserver" in window)) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setVisible(true);
                observer.disconnect();
            }
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <Tag ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`} {...props}>
            {children}
        </Tag>
    );
}

export default Reveal;
