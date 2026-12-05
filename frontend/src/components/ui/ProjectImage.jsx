function ProjectImage({ src, alt, className = "" }) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    if (!src) {
        return (
            <div className={`flex items-center justify-center bg-btn text-4xl font-bold text-link ${className}`}>
                {alt?.charAt(0)?.toUpperCase() ?? "?"}
            </div>
        );
    }

    return <img src={`${backendUrl}${src}`} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

export default ProjectImage;
