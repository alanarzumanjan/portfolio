function ChipGroups({ groups, className = "" }) {
    return (
        <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
            {groups.map(group => (
                <div key={group.title}>
                    <h3 className="mb-2.5 text-sm font-semibold uppercase tracking-wide">{group.title}</h3>
                    <ul className="flex flex-wrap gap-2">
                        {group.items.map(item => (
                            <li key={item} className="chip">{item}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

export default ChipGroups;
