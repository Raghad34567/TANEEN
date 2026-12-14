// Reusable interface components for workspace pages.
import { Link } from 'react-router-dom';
export function PageTitle({ eyebrow, title, description, action }) {
    return <div className="page-title">
        <div>
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
        </div>
        {action}
    </div>;
}
export function StatCard({ label, value, note, icon, tone = '' }) {
    return <article className={`stat-card ${tone}`}>
        <span className="stat-card__icon" aria-hidden="true">{icon}</span>
        <div>
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{note}</small>
        </div>
    </article>;
}
export function Badge({ children, tone = 'neutral' }) { return <span className={`badge badge--${tone}`}>{children}</span>; }
export function EmptyState({ title, text, action }) {
    return <div className="empty-state">
        <span aria-hidden="true">🐝</span>
        <h3>{title}</h3>
        <p>{text}</p>
        {action}
    </div>;
}
export function Panel({ title, to, linkText, children, className = '' }) {
    return <section className={`panel ${className}`}>
        <div className="panel__heading">
            <h2>{title}</h2>
            {to && <Link to={to}>{linkText || 'عرض الكل ←'}</Link>}
        </div>
        {children}
    </section>;
}
export function SearchBox({ value, onChange, placeholder = 'ابحث...' }) {
    return <label className="search-box">
        <span aria-hidden="true">⌕</span>
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>;
}
