function Avatar({ className = "", size, priority = false }) {
    return (
        <img
            className={`rounded-full object-cover shadow-theme ${className}`}
            src="/alan.webp"
            width={size}
            height={size}
            alt="Alan Arzumanjan"
            fetchPriority={priority ? "high" : undefined}
        />
    );
}

export default Avatar;
