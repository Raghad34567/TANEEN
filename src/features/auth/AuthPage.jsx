/* Login and registration page. */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import iconLogo from '../../assets/brand/icon_logo_svg.svg';

import './AuthPage.css';
import './AuthTheme.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function PasswordField({ label, name, autoComplete, placeholder }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="auth-password-field">
            <label htmlFor={name}>{label}</label>

            <div className="auth-password-control">
                <input
                    id={name}
                    name={name}
                    type={visible ? 'text' : 'password'}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    dir="ltr"
                    required
                    minLength={6}
                />

                <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setVisible((current) => !current)}
                    aria-label={visible ? `إخفاء ${label}` : `إظهار ${label}`}
                    aria-controls={name}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {visible ? (
                            <>
                                <path d="M3 3l18 18" />
                                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                                <path d="M9.9 5.2A10.9 10.9 0 0 1 12 5c6 0 10 7 10 7a15.6 15.6 0 0 1-3 3.7" />
                                <path d="M6.2 6.2C3.5 8 2 12 2 12s4 7 10 7a10 10 0 0 0 4.2-.9" />
                            </>
                        ) : (
                            <>
                                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                                <circle cx="12" cy="12" r="3" />
                            </>
                        )}
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default function AuthPage({ mode = 'login' }) {
    const registering = mode === 'register';
    const { login, register } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    // Validate and submit the form.
    async function submit(event) {
        event.preventDefault();
        setError('');

        const form = new FormData(event.currentTarget);

        const name = String(form.get('name') || '').trim();
        const email = String(form.get('email') || '').trim().toLowerCase();
        const password = String(form.get('password') || '');
        const confirm = String(form.get('confirm') || '');
        const remember = form.get('remember') === 'on';

        if (registering && name.length < 2) {
            setError('أدخل الاسم الكامل (حرفان على الأقل).');
            return;
        }

        if (!emailPattern.test(email)) {
            setError('أدخل بريدًا إلكترونيًا صحيحًا.');
            return;
        }

        if (password.length < 6) {
            setError('يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.');
            return;
        }

        if (registering && password !== confirm) {
            setError('كلمتا المرور غير متطابقتين.');
            return;
        }

        setBusy(true);

        try {
            const issue = registering
                ? await register(name, email, password)
                : await login(email, password, remember);

            if (issue) {
                setError(issue);
            } else {
                navigate(location.state?.from || '/dashboard', {
                    replace: true,
                });
            }
        } catch {
            setError('تعذر إتمام الطلب. حاول مرة أخرى لاحقًا.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-page" dir="rtl">
            <section className="auth-card" aria-labelledby="auth-title">
                <Link
                    to="/"
                    className="auth-brand"
                    aria-label="طنين، الصفحة الرئيسية"
                >
                    <img src={iconLogo} alt="" />
                </Link>

                <h1 id="auth-title">
                    {registering ? 'أنشئ حسابك' : 'مرحبًا بعودتك'}
                </h1>

                <p className="auth-description">
                    {registering
                        ? 'ابدأ بإدارة مناحلك وخلاياك في مكان واحد.'
                        : 'سجّل الدخول لمتابعة صحة خلاياك ومناحلك.'}
                </p>

                <form
                    className="auth-form"
                    onSubmit={submit}
                    noValidate
                    aria-busy={busy}
                >
                    {registering && (
                        <label>
                            الاسم الكامل
                            <input
                                type="text"
                                name="name"
                                autoComplete="name"
                                required
                                minLength={2}
                                placeholder="مثال: عبدالله العتيبي"
                            />
                        </label>
                    )}

                    <label>
                        البريد الإلكتروني
                        <input
                            type="email"
                            name="email"
                            autoComplete="email"
                            required
                            placeholder="name@example.com"
                            dir="ltr"
                        />
                    </label>

                    <PasswordField
                        key={mode}
                        label="كلمة المرور"
                        name="password"
                        autoComplete={
                            registering ? 'new-password' : 'current-password'
                        }
                        placeholder="٦ أحرف على الأقل"
                    />

                    {registering && (
                        <>
                            <p className="password-hint">
                                استخدم ٦ أحرف على الأقل، واختر كلمة مرور
                                لا تستخدمها في مواقع أخرى.
                            </p>

                            <PasswordField
                                label="تأكيد كلمة المرور"
                                name="confirm"
                                autoComplete="new-password"
                                placeholder="أعد كتابة كلمة المرور"
                            />
                        </>
                    )}

                    {!registering && (
                        <div className="auth-options">
                            <label className="remember-option">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    defaultChecked
                                />
                                تذكرني على هذا الجهاز
                            </label>
                        </div>
                    )}

                    {error && (
                        <p role="alert" className="form-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="app-button app-button--primary auth-submit"
                        disabled={busy}
                    >
                        {busy
                            ? 'جارٍ المعالجة…'
                            : registering
                                ? 'إنشاء الحساب'
                                : 'تسجيل الدخول'}
                    </button>
                </form>

                <p className="auth-switch">
                    {registering
                        ? 'لديك حساب بالفعل؟ '
                        : 'ليس لديك حساب؟ '}

                    <Link to={registering ? '/login' : '/register'}>
                        {registering ? 'تسجيل الدخول' : 'إنشاء حساب'}
                    </Link>
                </p>

                <Link className="auth-home-link" to="/">
                    العودة إلى الموقع الرئيسي
                </Link>
            </section>
        </main>
    );
}