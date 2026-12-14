// Display the feature cards and navigation controls.
import { useEffect, useRef, useState } from 'react';
import './FeatureCarousel.css';
const features = [
    { icon: 'apiary', title: 'إدارة المناحل والخلايا', description: 'أضف مناحلك وحدد مواقعها، ثم نظّم الخلايا التابعة لكل موقع في سجل واضح.' },
    { icon: 'hive', title: 'متابعة حالة الخلايا', description: 'استعرض حالة كل خلية وتابع نتائج الفحوصات المسجلة.' },
    { icon: 'alert', title: 'التنبيهات المبكرة', description: 'استعرض تنبيهات تجريبية تحاكي الحالات التي تستدعي الفحص.' },
    { icon: 'record', title: 'سجل الفحوصات', description: 'وثّق الزيارات وملاحظات الفحص لتعود إلى تاريخ الخلية عند الحاجة.' },
    { icon: 'weather', title: 'الطقس', description: 'تابع حالة الطقس في مواقع مناحلك، واستعد للتغيرات الجوية التي قد تؤثر على خلاياك.' },
];
function FeatureIcon({ name }) {
    const attributes = { viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
    switch (name) {
        case 'apiary': return <svg {...attributes}>
            <path d="m7 20 17-12 17 12M10 21h28M13 21v17h22V21M18 38V26h12v12" />
            <path d="M5 42h38M17 15h.01M24 12h.01M31 15h.01" />
        </svg>;
        case 'hive': return <svg {...attributes}>
            <path d="M11 19h26l-3 21H14l-3-21Z" />
            <path d="m8 19 16-12 16 12M17 24h14M16 30h16M19 35h10M24 7v4" />
        </svg>;
        case 'alert': return <svg {...attributes}>
            <path d="M14 33h20l-3-4v-8a7 7 0 0 0-14 0v8l-3 4Z" />
            <path d="M21 37a3 3 0 0 0 6 0M24 7v4M9 21h3M36 21h3M34 10l2-2M12 10l-2-2" />
        </svg>;
        case 'weather': return <svg {...attributes}>
            <circle cx="18" cy="17" r="6" />
            <path d="M18 5v3M18 26v3M6 17h3M27 17h3M9.5 8.5l2 2M24.5 23.5l2 2M9.5 25.5l2-2M24.5 10.5l2-2" />
            <path d="M15 37h19a6 6 0 0 0 0-12 8 8 0 0 0-15-1 6.5 6.5 0 0 0-4 13Z" />
        </svg>;
        default: return <svg {...attributes}>
            <path d="M13 9h18l5 5v25H13z" />
            <path d="M31 9v7h5M19 22h11M19 28h11M19 34h7M9 14v25h22" />
        </svg>;
    }
}
function FeatureCarousel() {
    const [active, setActive] = useState(0);
    const [metrics, setMetrics] = useState({ stage: 0, card: 0 });
    const stageRef = useRef(null);
    const pointerStart = useRef(null);
    const didSwipe = useRef(false);
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage)
            return undefined;
        const measure = () => {
            const card = stage.querySelector('.feature-slide');
            if (card)
                setMetrics({ stage: stage.clientWidth, card: card.offsetWidth });
        };
        measure();
        if (!('ResizeObserver' in window))
            return undefined;
        const observer = new ResizeObserver(measure);
        observer.observe(stage);
        return () => observer.disconnect();
    }, []);
    function moveTo(index) {
        setActive((index + features.length) % features.length);
    }
    function handlePointerDown(event) {
        if (event.button !== undefined && event.button !== 0)
            return;
        const captureTarget = event.target.closest?.('.feature-slide') || event.currentTarget;
        captureTarget.setPointerCapture?.(event.pointerId);
        pointerStart.current = event.clientX;
        didSwipe.current = false;
    }
    function handlePointerUp(event) {
        if (pointerStart.current === null)
            return;
        const difference = event.clientX - pointerStart.current;
        pointerStart.current = null;
        if (Math.abs(difference) > 44) {
            didSwipe.current = true;
            // Dragging left advances to the next card in the RTL sequence.
            moveTo(active + (difference < 0 ? 1 : -1));
        }
    }
    function handleCardClick(index) {
        if (didSwipe.current) {
            didSwipe.current = false;
            return;
        }
        moveTo(index);
    }
    function handleKeys(event) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            moveTo(active + 1);
        }
        else if (event.key === 'ArrowRight') {
            event.preventDefault();
            moveTo(active - 1);
        }
    }
    function cardPosition(index) {
        const count = features.length;
        let distance = index - active;
        if (distance > count / 2)
            distance -= count;
        if (distance < -count / 2)
            distance += count;
        const { stage, card } = metrics;
        const peek = Math.min(card * 0.46, stage * 0.24);
        const offset = stage && card ? stage / 2 + card / 2 - peek : 0;
        const isActive = distance === 0;
        const visibleNeighbor = Math.abs(distance) === 1;
        return {
            '--slide-position': `${visibleNeighbor ? -distance * offset : Math.sign(-distance) * (stage + card)}px`,
            '--slide-rotation': isActive ? '0deg' : visibleNeighbor ? `${-distance * 8}deg` : `${Math.sign(-distance) * 12}deg`,
            '--slide-scale': isActive ? '1' : visibleNeighbor ? '0.88' : '0.72',
            '--slide-opacity': isActive ? '1' : visibleNeighbor ? '0.66' : '0',
            '--slide-layer': isActive ? 3 : visibleNeighbor ? 2 : 0,
            visibility: Math.abs(distance) <= 1 ? 'visible' : 'hidden',
        };
    }
    const go = (delta) => moveTo(active + delta);
    return (<div className="feature-carousel" dir="rtl" role="region" aria-roledescription="عارض" aria-label="مميزات طنين">
        <div className="feature-carousel__stage" ref={stageRef} role="group" aria-label="اسحب لتصفح المميزات" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { pointerStart.current = null; }} onKeyDown={handleKeys}>
            {features.map((feature, index) => (<button className={`feature-slide${active === index ? ' is-active' : ''}`} key={feature.title} onClick={() => handleCardClick(index)} type="button" style={cardPosition(index)} aria-pressed={active === index} aria-hidden={Math.abs(((index - active + features.length + features.length / 2) % features.length) - features.length / 2) > 1} tabIndex={Math.abs(((index - active + features.length + features.length / 2) % features.length) - features.length / 2) > 1 ? -1 : 0} aria-label={`${feature.title}، ميزة ${index + 1} من ${features.length}`}>
                <span className="feature-slide__top">
                    <span className="feature-slide__icon">
                        <FeatureIcon name={feature.icon} />
                    </span>
                </span>
                <span className="feature-slide__content">
                    <span className="feature-slide__title">{feature.title}</span>
                    <span className="feature-slide__description">{feature.description}</span>
                </span>
            </button>))}
        </div>
        <div className="feature-carousel__controls">
            <button className="feature-carousel__arrow" type="button" onClick={() => go(-1)} aria-label="الميزة السابقة">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
                </svg>
            </button>
            <div className="feature-carousel__progress" role="progressbar" aria-label="التقدم بين المميزات" aria-valuemin="1" aria-valuemax={features.length} aria-valuenow={active + 1}>
                <span style={{ '--progress': `${((active + 1) / features.length) * 100}%` }} />
            </div>
            <button className="feature-carousel__arrow" type="button" onClick={() => go(1)} aria-label="الميزة التالية">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14m0 0-6-6m6 6-6 6" />
                </svg>
            </button>
        </div>
    </div>);
}
export default FeatureCarousel;
