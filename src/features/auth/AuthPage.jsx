
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import iconLogo from '../../assets/brand/icon_logo_svg.svg';

import './AuthPage.css';
import './AuthTheme.css';

// Email validation pattern
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ mode = 'login' }) {
    const registering = mode === 'register';
    const { login, register } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    // Form state
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Handle form submission
    async function submit(event) {
        event.preventDefault();
        setError('');

        const form = new FormData(event.currentTarget);

        const name = String(form.get('name') || '').trim();
        const email = String(form.get('email') || '').trim().toLowerCase();
        const password = String(form.get('password') || '');
        const confirm = String(form.get('confirm') || '');
        const remember = form.get('remember') === 'on';

        // Validate the full name
        if (registering && name.length < 2) {
            setError('أدخل الاسم الكامل (حرفان على الأقل).');
            return;
        }

        // Validate the email
        if (!emailPattern.test(email)) {
            setError('أدخل بريدًا إلكترونيًا صحيحًا.');
            return;
        }

        // Validate the password
        if (password.length < 6) {
            setError('يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.');
            return;
        }

        // Check if the passwords match
        if (registering && password !== confirm) {
            setError('كلمتا المرور غير متطابقتين.');
            return;
        }

        setBusy(true);

        try {
            let issue;

            // Register or sign in
            if (registering) {
                issue = await register(name, email, password);
            } else {
                issue = await login(email, password, remember);
            }

            // Show errors or open the dashboard
            if (issue) {
                setError(issue);
            } else {
                navigate(location.state?.from || '/dashboard', {
                    replace: true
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

            <section className="auth-card">

                {/* Brand logo */}
                <Link to="/" className="auth-brand">
                    <img src={iconLogo} alt="" />
                    <span>طنين</span>
                </Link>

                {/* Page title */}
                <span className="eyebrow">
                    مساحة النحّال
                </span>

                <h1>
                    {registering
                        ? 'أنشئ حسابك'
                        : 'مرحبًا بعودتك'}
                </h1>

                <p className="auth-description">
                    {registering
                        ? 'ابدأ بإدارة مناحلك وخلاياك في مكان واحد.'
                        : 'سجّل الدخول لمتابعة صحة خلاياك ومناحلك.'}
                </p>

                {/* Authentication form */}
                <form
                    className="auth-form"
                    onSubmit={submit}
                    noValidate
                >

                    {/* Full name field */}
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

                    {/* Email field */}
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

                    {/* Password field */}
                    <label className="auth-password-field">
                        كلمة المرور

                        <span className="auth-password-control">

                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                autoComplete={
                                    registering
                                        ? 'new-password'
                                        : 'current-password'
                                }
                                required
                                minLength={6}
                                placeholder="٦ أحرف على الأقل"
                                dir="rtl"
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? 'إخفاء كلمة المرور'
                                        : 'إظهار كلمة المرور'
                                }
                            >
                                {showPassword ? 'إخفاء' : 'إظهار'}
                            </button>

                        </span>
                    </label>

                    {/* Confirm password for registration */}
                    {registering && (
                        <>
                            <p className="password-hint">
                                استخدم ٦ أحرف على الأقل، واختر كلمة مرور
                                لا تستخدمها في مواقع أخرى.
                            </p>

                            <label>
                                تأكيد كلمة المرور

                                <input
                                    type="password"
                                    name="confirm"
                                    autoComplete="new-password"
                                    required
                                    minLength={6}
                                    placeholder="أعد كتابة كلمة المرور"
                                />
                            </label>
                        </>
                    )}

                    {/* Remember the login session */}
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

                    {/* Display form errors */}
                    {error && (
                        <p role="alert" className="form-error">
                            {error}
                        </p>
                    )}

                    {/* Submit button */}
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

                {/* Switch between login and registration */}
                <p className="auth-switch">

                    {registering
                        ? 'لديك حساب بالفعل؟ '
                        : 'ليس لديك حساب؟ '}

                    <Link to={registering ? '/login' : '/register'}>
                        {registering
                            ? 'تسجيل الدخول'
                            : 'إنشاء حساب'}
                    </Link>

                </p>

                {/* Return to the home page */}
                <Link className="auth-home-link" to="/">
                    العودة إلى الموقع الرئيسي
                </Link>

            </section>

        </main>
    );
}
