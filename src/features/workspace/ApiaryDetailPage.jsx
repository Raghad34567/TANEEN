
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cloud, Pencil, Trash2, Bell } from 'lucide-react';

import { useAppData } from '../../context/appDataContext';
import { getWeather } from '../../services/weatherService';
import { useDialog } from '../../components/common/useDialog';

import {
    Badge,
    EmptyState,
    PageTitle
} from '../../components/common/UI';

import {
    id,
    dateText,
    alertStatus
} from './workspaceUtils';

import './workspace.css';

// Display current weather.
function WeatherCard({ apiary }) {

    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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
                <Cloud size={46} />
            </span>

        </section>
    );
}

// Add or edit a hive.
function HiveForm({ hive, onSave, onClose }) {

    const dialogRef = useDialog(onClose);
    const [formError, setFormError] = useState('');

    function submit(event) {

        event.preventDefault();

        const data = new FormData(event.currentTarget);

        const name = String(
            data.get('name') || ''
        ).trim();

        if (!name) {
            setFormError('أدخل اسم أو رقم الخلية.');
            return;
        }

        onSave({
            ...hive,
            name
        });

    }

    return (
        <div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={event => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >

            <form
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="hive-form-title"
                tabIndex={-1}
                className="modal-card"
                onSubmit={submit}
            >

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

                {formError && (
                    <p className="form-error" role="alert">
                        {formError}
                    </p>
                )}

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

// Display apiary details and manage hives.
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

    // Save a new or existing hive.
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
                            ? { ...hive, name: record.name }
                            : hive
                    )

                    : [
                        ...item.hives,
                        {
                            id: newId,
                            name: record.name,
                            status: 'healthy'
                        }
                    ];

                return { ...item, hives };

            })
        );

        setHiveForm(null);

    }

    // Delete the hive and its related records.
    function removeHive(hive) {

        if (!window.confirm(
            `حذف ${hive.name} وسجلاتها المرتبطة؟`
        )) {
            return;
        }

        updateWorkspace(old => ({

            apiaries: old.apiaries.map(item =>
                item.id === apiary.id
                    ? {
                        ...item,
                        hives: item.hives.filter(
                            current => current.id !== hive.id
                        )
                    }
                    : item
            ),

            alerts: old.alerts.filter(item =>
                !(
                    item.apiaryId === apiary.id &&
                    item.hiveId === hive.id
                )
            ),

            inspections: old.inspections.filter(item =>
                !(
                    item.apiaryId === apiary.id &&
                    item.hiveId === hive.id
                )
            )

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
            />

            <WeatherCard
                key={`${apiary.id}-${apiary.coordinates}`}
                apiary={apiary}
            />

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

                                const hiveAlerts = alerts.filter(alert =>
                                    alert.hiveId === hive.id &&
                                    alert.apiaryId === apiary.id &&
                                    alertStatus(alert) !== 'resolved'
                                );

                                const hasActiveAlert =
                                    hiveAlerts.length > 0;

                                return (
                                    <tr key={hive.id}>

                                        <td>
                                            <strong>{hive.name}</strong>
                                        </td>

                                        <td>

                                            <Badge
                                                tone={
                                                    hasActiveAlert
                                                        ? 'warning'
                                                        : 'healthy'
                                                }
                                            >

                                                {hasActiveAlert
                                                    ? 'تحتاج متابعة'
                                                    : 'مستقرة'}

                                            </Badge>

                                        </td>

                                        <td>
                                            {last
                                                ? dateText(last.date)
                                                : 'لا يوجد فحص'}
                                        </td>

                                        <td>

                                            {hasActiveAlert ? (

                                                <Link
                                                    className="icon-action inspection-alert-link"
                                                    to={`/alerts?apiaryId=${encodeURIComponent(apiary.id)}&hiveId=${encodeURIComponent(hive.id)}&status=active`}
                                                    aria-label="عرض تنبيهات الخلية النشطة"
                                                    title="عرض تنبيهات الخلية النشطة"
                                                >

                                                    <Bell size={18} />

                                                </Link>

                                            ) : (

                                                'لا يوجد'

                                            )}

                                        </td>

                                        <td>

                                            <div className="table-actions">

                                                <button
                                                    type="button"
                                                    className="icon-action"
                                                    onClick={() => setHiveForm(hive)}
                                                    aria-label={`تعديل ${hive.name}`}
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="icon-action icon-action--danger"
                                                    onClick={() => removeHive(hive)}
                                                    aria-label={`حذف ${hive.name}`}
                                                >
                                                    <Trash2 size={18} />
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

            {hiveForm !== null && (

                <HiveForm
                    hive={hiveForm.id ? hiveForm : null}
                    onSave={saveHive}
                    onClose={() => setHiveForm(null)}
                />

            )}

        </div>
    );
}
