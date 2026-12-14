
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { useAppData } from '../../context/appDataContext';
import { getWeather } from '../../services/weatherService';

import {
    Badge,
    EmptyState,
    PageTitle
} from '../../components/common/UI';

import {
    id,
    dateText,
    alertStatus,
    hiveStatusLabel
} from './workspaceUtils';

import './workspace.css';
import { useDialog } from '../../components/common/useDialog';

// Display current weather
function WeatherCard({ apiary }) {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load weather for the selected location
    useEffect(() => {
        const controller = new AbortController();

        async function loadWeather() {
            try {
                const data = await getWeather({
                    coordinates: apiary.coordinates,
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setWeather(data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error instanceof TypeError
                            ? 'تعذر الاتصال بخدمة الطقس. تحقق من الإنترنت.'
                            : error.message
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadWeather();

        return () => controller.abort();
    }, [apiary.coordinates]);

    return (
        <section className="weather-card" aria-live="polite">
            <div>
                <span className="eyebrow">
                    الطقس في موقع المنحل
                </span>

                {loading ? (
                    <>
                        <h2>جارٍ تحميل الطقس...</h2>
                        <p>جارٍ جلب بيانات الطقس.</p>
                    </>
                ) : error ? (
                    <>
                        <h2>الطقس غير متاح حاليًا</h2>
                        <p>{error}</p>
                    </>
                ) : weather ? (
                    <>
                        <h2>
                            {weather.condition} · {weather.temperature}°م
                        </h2>

                        <p>
                            {weather.humidity}% رطوبة ·
                            رياح {weather.wind} كم/س ·
                            {apiary.location}
                        </p>

                        <small>
                            مصدر البيانات:{' '}
                            <a
                                href="https://open-meteo.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: 'inherit' }}
                            >
                                Open-Meteo
                            </a>
                        </small>
                    </>
                ) : null}
            </div>

            <span className="weather-icon" aria-hidden="true">
                ☁
            </span>
        </section>
    );
}

// Add or edit a hive
function HiveForm({ hive, activeAlert, onSave, onClose }) {
    const dialogRef = useDialog(onClose);
    const [formError, setFormError] = useState('');

    // Validate and save the hive
    function submit(event) {
        event.preventDefault();

        const data = new FormData(event.currentTarget);
        const name = String(data.get('name')).trim();

        if (!name) {
            setFormError('أدخل اسم الخلية.');
            return;
        }

        onSave({
            ...hive,
            name,
            queen: String(data.get('queen')).trim() || 'غير محدد',
            status: activeAlert ? hive.status : String(data.get('status'))
        });
    }

    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <form ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="hive-form-title" tabIndex={-1} className="modal-card" onSubmit={submit}>

                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label="إغلاق"
                >
                    ×
                </button>

                <span className="eyebrow">
                    إدارة الخلايا
                </span>

                <h2 id="hive-form-title">
                    {hive?.id ? 'تعديل الخلية' : 'إضافة خلية'}
                </h2>

                <label className="form-field">
                    اسم أو رقم الخلية

                    <input
                        className="app-input"
                        name="name"
                        defaultValue={hive?.name || ''}
                        placeholder="خلية ١٠٣"
                        required
                    />
                </label>

                <label className="form-field">
                    سنة الملكة

                    <input
                        className="app-input"
                        name="queen"
                        defaultValue={hive?.queen || ''}
                        placeholder="اختياري"
                    />
                </label>

                <label className="form-field">
                    الحالة

                    <select
                        className="app-select"
                        name="status"
                        defaultValue={hive?.status || 'healthy'}
                        disabled={activeAlert}
                    >
                        <option value="healthy">مستقرة</option>
                        <option value="warning">تحتاج متابعة</option>
                        <option value="attention">تتطلب فحصًا</option>
                    </select>
                </label>

                {activeAlert && <p>حدّث حالة الخلية من خلال تسجيل فحص للتنبيه النشط.</p>}
                {formError && <p className="form-error" role="alert">{formError}</p>}
                <div className="form-actions">

                    <button
                        type="submit"
                        className="app-button app-button--primary"
                    >
                        حفظ الخلية
                    </button>

                    <button
                        type="button"
                        className="app-button app-button--secondary"
                        onClick={onClose}
                    >
                        إلغاء
                    </button>

                </div>
            </form>
        </div>
    );
}

export function ApiaryDetailPage() {
    const { apiaryId } = useParams();

    const {
        apiaries,
        alerts,
        inspections,
        setApiaries,
        updateWorkspace
    } = useAppData();

    const [hiveForm, setHiveForm] = useState(null);

    // Find the selected apiary
    const apiary = apiaries.find(
        item => item.id === apiaryId
    );

    if (!apiary) {
        return (
            <div className="page-stack">
                <PageTitle title="المنحل غير موجود" />

                <Link to="/apiaries">
                    العودة إلى المناحل
                </Link>
            </div>
        );
    }

    // Save a new or existing hive
    function saveHive(record) {
        const newId = record.id || id();
        setApiaries(old =>
            old.map(item => {
                if (item.id !== apiary.id) {
                    return item;
                }

                const hives = record.id
                    ? item.hives.map(hive =>
                        hive.id === record.id
                            ? { ...hive, ...record }
                            : hive
                    )
                    : [...item.hives, { ...record, id: newId }];

                return { ...item, hives };
            })
        );

        setHiveForm(null);
    }

    // Delete a hive and its related records
    function removeHive(hive) {
        if (!window.confirm(`حذف ${hive.name} وسجلاتها المرتبطة؟`)) {
            return;
        }

        updateWorkspace(old => ({
            apiaries: old.apiaries.map(item => item.id === apiary.id ? {
                ...item, hives: item.hives.filter(current => current.id !== hive.id)
            } : item),
            alerts: old.alerts.filter(item => !(item.apiaryId === apiary.id && item.hiveId === hive.id)),
            inspections: old.inspections.filter(item => !(item.apiaryId === apiary.id && item.hiveId === hive.id))
        }));
    }

    return (
        <div className="page-stack">

            <Link to="/apiaries" className="back-link">
                ← العودة إلى المناحل
            </Link>

            <PageTitle
                eyebrow="تفاصيل الموقع"
                title={apiary.name}
                description={
                    `${apiary.location}${
                        apiary.coordinates
                            ? ` · ${apiary.coordinates}`
                            : ''
                    }`
                }
                action={
                    <Link
                        className="app-button app-button--secondary"
                        to={`/inspections?apiaryId=${apiary.id}`}
                    >
                        ＋ تسجيل فحص
                    </Link>
                }
            />

            {/* Weather information */}
            <WeatherCard
                key={`${apiary.id}-${apiary.coordinates}`}
                apiary={apiary}
            />

            {/* Hive section */}
            <div className="section-heading">
                <div>
                    <h2>الخلايا</h2>

                    <p>
                        {apiary.hives.length} خلايا مسجلة في هذا المنحل
                    </p>
                </div>

                <button
                    className="app-button app-button--primary"
                    onClick={() => setHiveForm({})}
                >
                    ＋ إضافة خلية
                </button>
            </div>

            {/* Hive table */}
            {apiary.hives.length > 0 ? (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>الخلية</th>
                                <th>الحالة</th>
                                <th>آخر فحص</th>
                                <th>تنبيهات نشطة</th>
                                <th>الإجراء</th>
                            </tr>
                        </thead>

                        <tbody>
                            {apiary.hives.map(hive => {

                                // Find the latest inspection
                                const last = inspections
                                    .filter(item =>
                                        item.hiveId === hive.id &&
                                        item.apiaryId === apiary.id
                                    )
                                    .sort((a, b) =>
                                        String(b.date).localeCompare(
                                            String(a.date)
                                        )
                                    )[0];

                                // Find active alerts
                                const hiveAlerts = alerts.filter(alert =>
                                    alert.hiveId === hive.id &&
                                    alert.apiaryId === apiary.id &&
                                    alertStatus(alert) !== 'resolved'
                                );

                                return (
                                    <tr key={hive.id}>

                                        <td>
                                            <strong>{hive.name}</strong>

                                            <small>
                                                الملكة: {hive.queen || 'غير محدد'}
                                            </small>
                                        </td>

                                        <td>
                                            <Badge
                                                tone={
                                                    hive.status === 'healthy'
                                                        ? 'healthy'
                                                        : 'warning'
                                                }
                                            >
                                                {hiveStatusLabel[hive.status] ||
                                                    'غير محددة'}
                                            </Badge>
                                        </td>

                                        <td>
                                            {last
                                                ? dateText(last.date)
                                                : 'لا يوجد فحص'}
                                        </td>

                                        <td>
                                            {hiveAlerts.length > 0 ? (
                                                <Link
                                                    to={`/alerts?apiaryId=${apiary.id}&hiveId=${hive.id}`}
                                                >
                                                    {hiveAlerts.length} · عرض
                                                </Link>
                                            ) : (
                                                'لا يوجد'
                                            )}
                                        </td>

                                        <td>
                                            <div className="table-actions">

                                                <Link
                                                    className="app-button app-button--secondary"
                                                    to={`/inspections?apiaryId=${apiary.id}&hiveId=${hive.id}`}
                                                >
                                                    تسجيل فحص
                                                </Link>

                                                <button
                                                    className="icon-action"
                                                    onClick={() => setHiveForm(hive)}
                                                    aria-label={`تعديل ${hive.name}`}
                                                >
                                                    ✎
                                                </button>

                                                <button
                                                    className="icon-action icon-action--danger"
                                                    onClick={() => removeHive(hive)}
                                                    aria-label={`حذف ${hive.name}`}
                                                >
                                                    ⌫
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <EmptyState
                    title="لا توجد خلايا بعد"
                    text="أضف خلية إلى هذا المنحل للبدء بالمتابعة."
                    action={
                        <button
                            className="app-button app-button--primary"
                            onClick={() => setHiveForm({})}
                        >
                            إضافة خلية
                        </button>
                    }
                />
            )}

            {/* Hive form */}
            {hiveForm !== null && (
                <HiveForm
                    hive={hiveForm.id ? hiveForm : null}
                    activeAlert={alerts.some(alert => alert.hiveId === hiveForm.id && alert.apiaryId === apiary.id && alertStatus(alert) !== 'resolved')}
                    onSave={saveHive}
                    onClose={() => setHiveForm(null)}
                />
            )}

        </div>
    );
}
