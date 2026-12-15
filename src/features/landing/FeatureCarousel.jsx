/* Feature carousel component */

import { useEffect, useRef, useState } from 'react';
import './FeatureCarousel.css';

const features = [
    {
        icon: 'apiary',
        title: 'إدارة المناحل والخلايا',
        description: 'أضف مناحلك وحدد مواقعها، ثم نظّم الخلايا التابعة لكل موقع في سجل واضح.',
    },
    {
        icon: 'hive',
        title: 'متابعة حالة الخلايا',
        description: 'استعرض حالة كل خلية وتابع نتائج الفحوصات المسجلة.',
    },
    {
        icon: 'alert',
        title: 'التنبيهات المبكرة',
        description: 'استعرض تنبيهات تجريبية تحاكي الحالات التي تستدعي الفحص.',
    },
    {
        icon: 'record',
        title: 'سجل الفحوصات',
        description: 'وثّق الزيارات وملاحظات الفحص لتعود إلى تاريخ الخلية عند الحاجة.',
    },
    {
        icon: 'weather',
        title: 'الطقس',
        description: 'تابع حالة الطقس في مواقع مناحلك، واستعد للتغيرات الجوية التي قد تؤثر على خلاياك.',
    },
];

const featureCount = features.length;
const swipeThreshold = 44;

function FeatureIcon({ name }) {
    const attributes = {
        viewBox: '0 0 48 48',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
    };

    switch (name) {
        case 'apiary':
            return (
                <svg {...attributes}>
                    <path d="m7 20 17-12 17 12M10 21h28M13 21v17h22V21M18 38V26h12v12" />
                    <path d="M5 42h38M17 15h.01M24 12h.01M31 15h.01" />
                </svg>
            );

        case 'hive':
            return (
                <svg {...attributes}>
                    <path d="M11 19h26l-3 21H14l-3-21Z" />
                    <path d="m8 19 16-12 16 12M17 24h14M16 30h16M19 35h10M24 7v4" />
                </svg>
            );

        case 'alert':
            return (
                <svg {...attributes}>
                    <path d="M14 33h20l-3-4v-8a7 7 0 0 0-14 0v8l-3 4Z" />
                    <path d="M21 37a3 3 0 0 0 6 0M24 7v4M9 21h3M36 21h3M34 10l2-2M12 10l-2-2" />
                </svg>
            );

        case 'weather':
            return (
                <svg {...attributes}>
                    <circle cx="18" cy="17" r="6" />
                    <path d="M18 5v3M18 26v3M6 17h3M27 17h3M9.5 8.5l2 2M24.5 23.5l2 2M9.5 25.5l2-2M24.5 10.5l2-2" />
                    <path d="M15 37h19a6 6 0 0 0 0-12 8 8 0 0 0-15-1 6.5 6.5 0 0 0-4 13Z" />
                </svg>
            );

        case 'record':
            return (
                <svg {...attributes}>
                    <path d="M13 9h18l5 5v25H13z" />
                    <path d="M31 9v7h5M19 22h11M19 28h11M19 34h7M9 14v25h22" />
                </svg>
            );

        default:
            return null;
    }
}

// Calculate the shortest distance between cards.
function getCardDistance(index, activeIndex) {
    let distance = index - activeIndex;

    if (distance > featureCount / 2) {
        distance -= featureCount;
    } else if (distance < -featureCount / 2) {
        distance += featureCount;
    }

    return distance;
}

function FeatureCarousel() {
    const [active, setActive] = useState(0);
    const [metrics, setMetrics] = useState({ stage: 0, card: 0 });

    const stageRef = useRef(null);
    const pointerStart = useRef(null);
    const didSwipe = useRef(false);

    // Update card spacing when the carousel size changes.
    useEffect(() => {
        const stage = stageRef.current;
        const card = stage?.querySelector('.feature-slide');

        if (!stage || !card) {
            return;
        }

        function measure() {
            const stageWidth = stage.clientWidth;
            const cardWidth = card.offsetWidth;

            setMetrics((previous) => {
                if (
                    previous.stage === stageWidth &&
                    previous.card === cardWidth
                ) {
                    return previous;
                }

                return { stage: stageWidth, card: cardWidth };
            });
        }

        measure();

        if (!('ResizeObserver' in window)) {
            window.addEventListener('resize', measure);
            return () => window.removeEventListener('resize', measure);
        }

        const observer = new ResizeObserver(measure);

        observer.observe(stage);
        observer.observe(card);

        return () => observer.disconnect();
    }, []);

    function go(delta) {
        setActive((current) =>
            (current + delta + featureCount) % featureCount
        );
    }

    function handlePointerDown(event) {
        if (!event.isPrimary || event.button !== 0) {
            return;
        }

        const target =
            event.target.closest('.feature-slide') || event.currentTarget;

        target.setPointerCapture?.(event.pointerId);

        pointerStart.current = event.clientX;
        didSwipe.current = false;
    }

    function handlePointerUp(event) {
        if (!event.isPrimary || pointerStart.current === null) {
            return;
        }

        const difference = event.clientX - pointerStart.current;
        pointerStart.current = null;

        if (Math.abs(difference) > swipeThreshold) {
            didSwipe.current = true;
            go(difference < 0 ? 1 : -1);
        }
    }

    function handlePointerCancel() {
        pointerStart.current = null;
        didSwipe.current = false;
    }

    function handleCardClick(event, index) {
        if (didSwipe.current && event.detail !== 0) {
            didSwipe.current = false;
            return;
        }

        didSwipe.current = false;
        setActive(index);
    }

    function handleKeys(event) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            go(1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            go(-1);
        }
    }

    function cardPosition(distance) {
        const { stage, card } = metrics;
        const isActive = distance === 0;
        const isVisible = Math.abs(distance) <= 1;
        const offset = Math.min(card * 0.875, stage * 0.32);

        const position = isVisible
            ? -distance * offset
            : Math.sign(-distance) * (stage + card);

        return {
            '--slide-position': `${position}px`,
            '--slide-rotation': `${Math.sign(-distance) * 7}deg`,
            '--slide-scale': isActive ? '1' : '0.88',
            '--slide-opacity': isActive ? '1' : isVisible ? '0.9' : '0',
            '--slide-layer': isActive ? 3 : isVisible ? 2 : 0,
            visibility: isVisible ? 'visible' : 'hidden',
        };
    }

    return (
        <div
            className="feature-carousel"
            dir="rtl"
            role="region"
            aria-roledescription="عارض"
            aria-label="مميزات طنين"
        >
            <div
                className="feature-carousel__stage"
                ref={stageRef}
                role="group"
                aria-label="اسحب لتصفح المميزات"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
            >
                {features.map((feature, index) => {
                    const distance = getCardDistance(index, active);
                    const isActive = distance === 0;
                    const isVisible = Math.abs(distance) <= 1;

                    return (
                        <button
                            key={feature.icon}
                            className={`feature-slide${isActive ? ' is-active' : ''}`}
                            type="button"
                            style={cardPosition(distance)}
                            onClick={(event) => handleCardClick(event, index)}
                            aria-pressed={isActive}
                            aria-hidden={!isVisible}
                            tabIndex={isVisible ? 0 : -1}
                            aria-label={`${feature.title}، ${feature.description}، ميزة ${index + 1} من ${featureCount}`}
                        >
                            <span className="feature-slide__top">
                                <span className="feature-slide__icon">
                                    <FeatureIcon name={feature.icon} />
                                </span>
                            </span>

                            <span className="feature-slide__content">
                                <span className="feature-slide__title">
                                    {feature.title}
                                </span>

                                <span className="feature-slide__description">
                                    {feature.description}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="feature-carousel__controls">
                <button
                    className="feature-carousel__arrow"
                    type="button"
                    onClick={() => go(-1)}
                    onKeyDown={handleKeys}
                    aria-label="الميزة السابقة"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12h14m0 0-6-6m6 6-6 6" />
                    </svg>
                </button>

                <button
                    className="feature-carousel__arrow"
                    type="button"
                    onClick={() => go(1)}
                    onKeyDown={handleKeys}
                    aria-label="الميزة التالية"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default FeatureCarousel;