/* Landing page component */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import brandIcon from '../../assets/brand/icon_logo_svg.svg';
import apiaryBackground from '../../assets/images/background.webp';

import LandingContactForm from './LandingContactForm';
import FeatureCarousel from './FeatureCarousel';

import './LandingHero.css';
import './LandingSections.css';

const CURRENT_YEAR = new Date().getFullYear();

const navigationItems = [
    { label: 'المميزات', href: '#features' },
    { label: 'تواصل معنا', href: '#contact' },
];

function BrandContent() {
    return (
        <>
            <img
                className="site-brand__icon"
                src={brandIcon}
                alt=""
            />
            <span className="site-brand__name">طنين</span>
        </>
    );
}

function HoneycombMark() {
    return (
        <svg
            className="landing-honeycomb"
            viewBox="0 0 180 150"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="m31 4 24 14v28L31 60 7 46V18L31 4Zm48 28 24 14v28L79 88 55 74V46l24-14Zm48-28 24 14v28l-24 14-24-14V18l24-14Zm0 56 24 14v28l-24 14-24-14V74l24-14Zm-48 28 24 14v28l-24 14-24-14v-28l24-14Z"
                stroke="currentColor"
                strokeWidth="2"
            />
        </svg>
    );
}

function LandingHero() {
    const [menuOpen, setMenuOpen] = useState(false);
    const rootRef = useRef(null);

    // Reveal sections when they enter the viewport.
    useEffect(() => {
        const root = rootRef.current;

        if (
            !root ||
            !('IntersectionObserver' in window) ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        root.classList.add('landing-page--reveal-ready');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.14,
                rootMargin: '0px 0px -40px 0px',
            }
        );

        root.querySelectorAll('[data-reveal]').forEach((element) => {
            observer.observe(element);
        });

        return () => {
            observer.disconnect();
            root.classList.remove('landing-page--reveal-ready');
        };
    }, []);

    function closeMenu() {
        setMenuOpen(false);
    }

    return (
        <div className="landing-page" ref={rootRef} dir="rtl">
            <main>
                <section
                    className="landing-hero"
                    id="home"
                    style={{
                        '--hero-image': `url("${apiaryBackground}")`,
                    }}
                    aria-labelledby="hero-title"
                >
                    <div
                        className="landing-hero__shade"
                        aria-hidden="true"
                    />

                    <header className="site-header">
                        <Link
                            className="site-brand"
                            to="/"
                            aria-label="طنين، الصفحة الرئيسية"
                            onClick={closeMenu}
                        >
                            <BrandContent />
                        </Link>

                        <button
                            className="site-menu-toggle"
                            type="button"
                            aria-expanded={menuOpen}
                            aria-controls="primary-navigation"
                            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                            onClick={() => setMenuOpen((open) => !open)}
                        >
                            <span />
                            <span />
                            <span />
                        </button>

                        <nav
                            className={`site-navigation${menuOpen ? ' site-navigation--open' : ''}`}
                            id="primary-navigation"
                            aria-label="التنقل الرئيسي"
                        >
                            <div className="site-navigation__links">
                                {navigationItems.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </div>

                            <div className="site-navigation__actions">
                                <Link
                                    className="button button--quiet"
                                    to="/login"
                                    onClick={closeMenu}
                                >
                                    تسجيل الدخول
                                </Link>

                                <Link
                                    className="button button--nav-primary"
                                    to="/register"
                                    onClick={closeMenu}
                                >
                                    إنشاء حساب
                                </Link>
                            </div>
                        </nav>
                    </header>

                    <div className="hero-copy">
                        <h1 id="hero-title">
                            طـنين؛ لمناحل مستدامة، وخلايا آمنة
                        </h1>

                        <p className="hero-copy__description">
                            منصة تساعد النحالين على إدارة المناحل والخلايا
                            وتوثيق الفحوصات ومتابعة الطقس، مع عرض تنبيهات تجريبية.
                        </p>

                        <div className="hero-copy__actions">
                            <Link
                                className="button button--primary"
                                to="/register"
                            >
                                ابدأ الآن
                                <span aria-hidden="true">←</span>
                            </Link>

                            <a
                                className="button button--outline"
                                href="#features"
                            >
                                اكتشف طنين
                            </a>
                        </div>
                    </div>
                </section>

                <section
                    className="landing-section landing-section--features"
                    id="features"
                    aria-labelledby="features-title"
                >
                    <div className="landing-section__inner" data-reveal>
                        <h2 id="features-title">
                            كل ما تحتاجه لمتابعة مناحلك
                        </h2>

                        <p className="landing-features__description">
                            أدوات متكاملة تسهّل عليك إدارة مناحلك ومتابعة خلاياك، من مكان واحد.
                        </p>

                        <FeatureCarousel />
                    </div>
                </section>

                <section
                    className="landing-section landing-section--contact"
                    id="contact"
                    aria-labelledby="contact-title"
                >
                    <div
                        className="landing-section__inner landing-contact"
                        data-reveal
                    >
                        <div className="landing-contact__intro">
                            <span className="landing-section__eyebrow">
                                تواصل معنا
                            </span>

                            <h2 id="contact-title">
                                معاً لمناحل أكثر استدامة
                            </h2>

                            <p>
                                للاستفسارات حول طنين أو فرص التعاون،
                                أرسل لنا رسالة.
                            </p>

                            <HoneycombMark />
                        </div>

                        <LandingContactForm />
                    </div>
                </section>
            </main>

            <footer className="landing-footer">
                <div className="landing-footer__inner">
                    <a
                        className="site-brand landing-footer__brand"
                        href="#home"
                        aria-label="طنين، العودة إلى أعلى الصفحة"
                    >
                        <BrandContent />
                    </a>

                    <p className="landing-footer__copyright">
                        © {CURRENT_YEAR} طنين. جميع الحقوق محفوظة.
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default LandingHero;