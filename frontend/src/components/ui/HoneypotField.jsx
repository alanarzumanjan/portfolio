function HoneypotField({ value, onChange }) {
    return (
        <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </div>
    );
}

export default HoneypotField;
