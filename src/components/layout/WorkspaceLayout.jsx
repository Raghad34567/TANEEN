
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { useAppData } from '../../context/appDataContext';
import iconLogo from '../../assets/brand/icon_logo_svg.svg';

import './WorkspaceLayout.css';
import './WorkspaceTheme.css';

// Sidebar navigation links
const links = [
    { to: '/dashboard', label: 'الرئيسية', icon: '⌂' },
    { to: '/apiaries', label: 'المناحل والخلايا', icon: '⬡' },
    { to: '/alerts', label: 'التنبيهات', icon: '♧' },
    { to: '/inspections', label: 'سجل الفحوصات', icon: '☷' }
];

export default function WorkspaceLayout() {
    const [open, setOpen] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [error, setError] = useState('');

    const { user, logout } = useAuth();
    const { dataLoading, dataLoadError } = useAppData();

    const navigate = useNavigate();

    // Get the current user's name
    const userName = user?.name || 'النحّال';

    // Sign out and return to the home page
    async function signOut() {
        setError('');
        setSigningOut(true);

        try {
            await logout();
            navigate('/', { replace: true });
        } catch {
            setError('تعذر تسجيل الخروج. حاول مرة أخرى.');
        } finally {
            setSigningOut(false);
        }
    }

    return (
        <div className="workspace" dir="rtl">

            {/* Mobile sidebar overlay */}
            {open && (
                <button
                    className="sidebar-scrim"
                    onClick={() => setOpen(false)}
                    aria-label="إغلاق القائمة"
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar${open ? ' sidebar--open' : ''}`}>

                <NavLink className="sidebar-brand" to="/dashboard">
                    <img src={iconLogo} alt="" />
                    <span>طنين</span>
                </NavLink>

                <div className="sidebar-label">
                    مساحة العمل
                </div>

                {/* Navigation menu */}
                <nav className="sidebar-nav" aria-label="قائمة المنصة">

                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                                `sidebar-link${isActive ? ' is-active' : ''}`
                            }
                        >
                            <span aria-hidden="true">
                                {link.icon}
                            </span>

                            {link.label}
                        </NavLink>
                    ))}

                </nav>

                {/* Sidebar footer */}
                <div className="sidebar-bottom">

                    <div className="sidebar-note">
                        <span>🌿</span>
                        <strong>رعاية تبدأ بالمعرفة</strong>
                        <small>تابع خلاياك بثقة كل يوم</small>
                    </div>

                    <Link
                        className="sidebar-home"
                        to="/"
                        onClick={() => setOpen(false)}
                    >
                        ← العودة إلى الموقع الرئيسي
                    </Link>

                    {/* Logout button */}
                    <button
                        className="sidebar-logout"
                        onClick={signOut}
                        disabled={signingOut}
                    >
                        {signingOut
                            ? 'جارٍ تسجيل الخروج...'
                            : '↪ تسجيل الخروج'}
                    </button>

                    {error && (
                        <p role="alert" className="form-error">
                            {error}
                        </p>
                    )}

                </div>

            </aside>

            {/* Main workspace */}
            <section className="workspace-main">

                {/* Top navigation bar */}
                <header className="workspace-topbar">

                    <button
                        className="mobile-menu"
                        onClick={() => setOpen(true)}
                        aria-label="فتح القائمة"
                    >
                        ☰
                    </button>

                    <div className="topbar-context">
                        <span>منصة طنين</span>
                        <strong>إدارة المناحل بذكاء</strong>
                    </div>

                    {/* User profile link */}
                    <Link
                        to="/profile"
                        className="topbar-user"
                        style={{
                            textDecoration: 'none',
                            color: 'inherit'
                        }}
                    >
                        <span className="avatar">
                            {userName.slice(0, 1)}
                        </span>

                        <div>
                            <strong>{userName}</strong>
                            <small>الملف الشخصي</small>
                        </div>

                    </Link>

                </header>

                {/* Page content */}
                <main className="workspace-content">

                    {dataLoading ? (

                        <div className="workspace-loading" role="status">
                            جارٍ تحميل المحتوى...
                        </div>

                    ) : dataLoadError ? (

                        <section
                            className="workspace-unavailable"
                            role="alert"
                        >
                            <span aria-hidden="true">⬡</span>

                            <h1>تعذر تحميل أو حفظ البيانات</h1>

                            <p>حاول إعادة تحميل الصفحة.</p>

                            <button
                                className="app-button app-button--secondary"
                                onClick={() => window.location.reload()}
                            >
                                إعادة المحاولة
                            </button>

                        </section>

                    ) : (

                        <Outlet />

                    )}

                </main>

            </section>

        </div>
    );
}
