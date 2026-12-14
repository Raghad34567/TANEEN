
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { useAppData } from '../../context/appDataContext';
import { useAuth } from '../../context/authContext';
import { useDialog } from '../../components/common/useDialog';

import {
    Badge,
    EmptyState,
    PageTitle,
    SearchBox
} from '../../components/common/UI';

import {
    id,
    dateText,
    hiveStatusLabel,
    followUpLabel,
    alertStatus
} from './workspaceUtils';

import {
    afterInspectionDeletion,
    latestInspection
} from '../../data/workspaceData';

import './workspace.css';

// Display the details of an inspection.
function InspectionDetails({ record, onClose }) {
    const dialogRef = useDialog(onClose);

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

            <section
                ref={dialogRef}
                tabIndex={-1}
                className="modal-card inspection-details"
                role="dialog"
                aria-modal="true"
                aria-labelledby="inspection-detail-title"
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
                    تفاصيل الفحص · {dateText(record.date)}
                </span>

                <h2 id="inspection-detail-title">
                    {record.hive} — {record.apiary}
                </h2>

                <dl className="inspection-detail-grid">

                    <div>
                        <dt>سبب الفحص</dt>
                        <dd>{record.reason || 'غير محدد'}</dd>
                    </div>

                    <div>
                        <dt>نتيجة الخلية</dt>
                        <dd>
                            {hiveStatusLabel[record.cellStatus] ||
                                record.result ||
                                'غير محددة'}
                        </dd>
                    </div>

                    <div>
                        <dt>حالة المتابعة</dt>
                        <dd>
                            {followUpLabel[record.followUpStatus] ||
                                'غير محددة'}
                        </dd>
                    </div>

                    <div>
                        <dt>الفاحص</dt>
                        <dd>{record.inspector || 'النحّال'}</dd>
                    </div>

                </dl>

                <h3>الإجراء المتخذ</h3>
                <p>{record.action || 'لم يذكر إجراء.'}</p>

                <h3>ملاحظات الفحص</h3>
                <p>{record.notes || 'لا توجد ملاحظات.'}</p>

                {record.alertId && (
                    <Link
                        className="app-button app-button--secondary"
                        to={`/alerts?alertId=${record.alertId}`}
                    >
                        فتح التنبيه المرتبط ←
                    </Link>
                )}

            </section>

        </div>
    );
}

// Record field inspections and update related alerts.
export function InspectionsPage() {
    const { user } = useAuth();

    const {
        apiaries,
        alerts,
        inspections,
        updateWorkspace
    } = useAppData();

    const [searchParams, setSearchParams] = useSearchParams();

    // Search and filter state.
    const [search, setSearch] = useState('');
    const [apiaryFilter, setApiaryFilter] = useState('all');
    const [hiveFilter, setHiveFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('');

    // Read the requested alert or inspection.
    const requestedAlert = alerts.find(
        item => item.id === searchParams.get('alertId')
    );

    const requestedInspection = inspections.find(
        item => item.id === searchParams.get('inspectionId')
    );

    const openForm = !requestedInspection && (
        searchParams.has('alertId') ||
        searchParams.has('hiveId') ||
        searchParams.has('apiaryId') ||
        searchParams.get('new') === '1'
    );

    // Inspection form state.
    const [showForm, setShowForm] = useState(openForm);
    const [success, setSuccess] = useState('');
    const [savedRecord, setSavedRecord] = useState(null);
    const [error, setError] = useState('');

    const [detail, setDetail] = useState(
        requestedInspection || null
    );

    const [apiaryId, setApiaryId] = useState(
        requestedAlert?.apiaryId ||
        searchParams.get('apiaryId') ||
        ''
    );

    const [hiveId, setHiveId] = useState(
        requestedAlert?.hiveId ||
        searchParams.get('hiveId') ||
        ''
    );

    const [alertId, setAlertId] = useState(
        requestedAlert?.id || ''
    );

    const [reason, setReason] = useState(
        requestedAlert?.title || ''
    );

    const [today] = useState(() =>
        new Date().toLocaleDateString('en-CA')
    );

    const query = searchParams.toString();

    const [previousQuery, setPreviousQuery] = useState(query);

    // Refresh the form when a different shortcut is opened.
    if (query !== previousQuery) {
        setPreviousQuery(query);

        if (query) {
            setDetail(requestedInspection || null);

            setApiaryId(
                requestedAlert?.apiaryId ||
                searchParams.get('apiaryId') ||
                ''
            );

            setHiveId(
                requestedAlert?.hiveId ||
                searchParams.get('hiveId') ||
                ''
            );

            setAlertId(requestedAlert?.id || '');
            setReason(requestedAlert?.title || '');
            setShowForm(openForm);
            setError('');
        }
    }

    // Find the selected apiary and alert.
    const selectedApiary = apiaries.find(
        item => item.id === apiaryId
    );

    const linkedAlert = alerts.find(
        item => item.id === alertId
    );

    const filteredHives = selectedApiary?.hives || [];

    // Find active alerts for the selected hive.
    const matchingAlerts = alerts.filter(alert =>
        alertStatus(alert) !== 'resolved' &&
        alert.apiaryId === apiaryId &&
        alert.hiveId === hiveId
    );

    // Filter and sort inspection records.
    const list = inspections
        .filter(item => {
            const text = `${item.apiary} ${item.hive}
                ${item.inspector} ${item.reason || ''}
                ${item.action || ''}`;

            return (
                text.includes(search.trim()) &&
                (
                    apiaryFilter === 'all' ||
                    item.apiaryId === apiaryFilter
                ) &&
                (
                    hiveFilter === 'all' ||
                    item.hiveId === hiveFilter
                ) &&
                (
                    statusFilter === 'all' ||
                    (item.followUpStatus || 'in_progress') === statusFilter
                ) &&
                (!dateFilter || item.date === dateFilter)
            );
        })
        .sort((a, b) =>
            String(b.date).localeCompare(String(a.date))
        );

    // Validate and save the inspection.
    function saveInspection(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const data = new FormData(event.currentTarget);

        const apiary = apiaries.find(
            item => item.id === data.get('apiaryId')
        );

        const hive = apiary?.hives.find(
            item => item.id === data.get('hiveId')
        );

        if (!apiary || !hive) {
            setError('اختر المنحل والخلية التابعة له.');
            return;
        }

        const selectedAlertId = String(
            data.get('alertId') || ''
        );

        const selectedAlert = alerts.find(
            item => item.id === selectedAlertId
        );

        // Check that the alert belongs to the selected hive.
        if (
            selectedAlertId &&
            (
                !selectedAlert ||
                alertStatus(selectedAlert) === 'resolved' ||
                selectedAlert.apiaryId !== apiary.id ||
                selectedAlert.hiveId !== hive.id
            )
        ) {
            setError(
                'التنبيه المحدد لا يرتبط بالمنحل والخلية المختارين.'
            );

            return;
        }

        const action = String(
            data.get('action') || ''
        ).trim();

        if (!action) {
            setError('اكتب الإجراء الذي اتخذته ميدانيًا.');
            return;
        }

        const followUpStatus = String(
            data.get('followUpStatus')
        );

        const cellStatus = String(
            data.get('cellStatus')
        );

        const date = String(
            data.get('date') || ''
        );

        const inspectionReason = String(
            data.get('reason') || ''
        ).trim();

        // Validate the inspection date and result.
        if (
            !date ||
            date > today ||
            !inspectionReason ||
            !hiveStatusLabel[cellStatus] ||
            !['in_progress', 'resolved'].includes(followUpStatus)
        ) {
            setError('تحقق من تاريخ الفحص وسببه ونتيجته.');
            return;
        }

        // Create the inspection record.
        const record = {
            id: id(),
            apiaryId: apiary.id,
            apiary: apiary.name,
            hiveId: hive.id,
            hive: hive.name,
            alertId: selectedAlertId || null,
            date,
            inspector: user?.name || 'النحّال',
            reason: inspectionReason,
            action,
            notes: String(data.get('notes') || '').trim(),
            cellStatus,
            result: hiveStatusLabel[cellStatus],
            followUpStatus
        };

        // Save the inspection and update related records.
        updateWorkspace(old => {
            const inspections = [
                record,
                ...old.inspections
            ];

            const latest = latestInspection(
                inspections.filter(item =>
                    item.apiaryId === apiary.id &&
                    item.hiveId === hive.id
                )
            );

            // Update the hive using its latest inspection.
            const apiaries = old.apiaries.map(item => {

                if (
                    item.id !== apiary.id ||
                    latest?.id !== record.id
                ) {
                    return item;
                }

                return {
                    ...item,
                    hives: item.hives.map(current =>
                        current.id === hive.id
                            ? {
                                ...current,
                                status: cellStatus
                            }
                            : current
                    )
                };
            });

            // Update the related alert.
            const alerts = old.alerts.map(alert => {

                if (alert.id !== record.alertId) {
                    return alert;
                }

                const last = latestInspection(
                    inspections.filter(
                        item => item.alertId === alert.id
                    )
                );

                return {
                    ...alert,
                    status: last.followUpStatus,
                    followUpStatus: last.followUpStatus,
                    lastInspectionId: last.id,
                    followUpNote: last.action
                };
            });

            return {
                apiaries,
                alerts,
                inspections
            };
        });

        // Show success and clear the form.
        setSuccess(
            'حُفظ الفحص وربط بسجل الخلية' +
            (record.alertId ? ' والتنبيه.' : '.')
        );

        setSavedRecord(record);
        setShowForm(false);
        setReason('');
        setSearchParams({});
        setApiaryId('');
        setHiveId('');
        setAlertId('');
    }

    // Delete the inspection and update related records.
    function deleteInspection(record) {
        if (!window.confirm('حذف سجل الفحص؟')) {
            return;
        }

        updateWorkspace(old =>
            afterInspectionDeletion(old, record)
        );

        setDetail(null);
        setSavedRecord(null);
        setSuccess('');
    }

    return (
        <div className="page-stack">

            <PageTitle
                eyebrow="صحة الخلايا"
                title="سجل الفحوصات"
                description="وثّق الفحوصات الميدانية ونتائجها والإجراءات المتخذة."
                action={
                    <button
                        className="app-button app-button--primary"
                        onClick={() =>
                            setShowForm(value => !value)
                        }
                    >
                        ＋ تسجيل فحص
                    </button>
                }
            />

            {/* Inspection form */}
            {showForm && (
                <form
                    className="inspection-form"
                    onSubmit={saveInspection}
                >

                    <div className="inspection-guidance">

                        <strong>فحص ميداني</strong>

                        <p>
                            يتطلب هذا التنبيه فحص الخلية ميدانيًا.
                            توجّه إلى موقع المنحل، وافحص الخلية المعنية،
                            ثم سجّل ملاحظاتك ونتيجة الفحص حتى تتمكن
                            من متابعة حالتها واتخاذ الإجراء المناسب.
                        </p>

                    </div>

                    <div className="form-grid">

                        <label className="form-field">
                            المنحل

                            <select
                                className="app-select"
                                name="apiaryId"
                                value={apiaryId}
                                onChange={event => {
                                    setApiaryId(event.target.value);
                                    setHiveId('');
                                    setAlertId('');
                                    setReason('');
                                }}
                                required
                            >

                                <option value="">اختر المنحل</option>

                                {apiaries.map(apiary => (
                                    <option
                                        key={apiary.id}
                                        value={apiary.id}
                                    >
                                        {apiary.name}
                                    </option>
                                ))}

                            </select>
                        </label>

                        <label className="form-field">
                            الخلية

                            <select
                                className="app-select"
                                name="hiveId"
                                value={hiveId}
                                onChange={event => {
                                    setHiveId(event.target.value);
                                    setAlertId('');
                                    setReason('');
                                }}
                                required
                                disabled={!selectedApiary}
                            >

                                <option value="">اختر الخلية</option>

                                {filteredHives.map(hive => (
                                    <option
                                        key={hive.id}
                                        value={hive.id}
                                    >
                                        {hive.name}
                                    </option>
                                ))}

                            </select>
                        </label>

                        <label className="form-field">
                            التنبيه المرتبط (اختياري)

                            <select
                                className="app-select"
                                name="alertId"
                                value={alertId}
                                onChange={event => {
                                    setAlertId(event.target.value);

                                    const alert = alerts.find(
                                        item => item.id === event.target.value
                                    );

                                    setReason(alert?.title || '');
                                }}
                            >

                                <option value="">
                                    لا يوجد تنبيه مرتبط
                                </option>

                                {matchingAlerts.map(alert => (
                                    <option
                                        key={alert.id}
                                        value={alert.id}
                                    >
                                        {alert.title}
                                    </option>
                                ))}

                                {linkedAlert &&
                                    !matchingAlerts.some(
                                        alert => alert.id === linkedAlert.id
                                    ) && (
                                        <option value={linkedAlert.id}>
                                            {linkedAlert.title}
                                        </option>
                                    )}

                            </select>
                        </label>

                        <label className="form-field">
                            سبب الفحص

                            <select
                                className="app-select"
                                name="reason"
                                value={reason}
                                onChange={event =>
                                    setReason(event.target.value)
                                }
                                required
                            >

                                <option value="">اختر السبب</option>
                                <option>فحص دوري</option>
                                <option>متابعة حالة الخلية</option>
                                <option>تغير في نشاط الخلية</option>

                                {linkedAlert && (
                                    <option value={linkedAlert.title}>
                                        {linkedAlert.title}
                                    </option>
                                )}

                                <option value="سبب آخر">
                                    سبب آخر
                                </option>

                            </select>
                        </label>

                        <label className="form-field">
                            تاريخ الفحص

                            <input
                                className="app-input"
                                type="date"
                                name="date"
                                defaultValue={today}
                                max={today}
                                required
                            />
                        </label>

                        <label className="form-field form-field--wide">
                            الإجراء المتخذ

                            <input
                                className="app-input"
                                name="action"
                                required
                                placeholder="مثال: تم توفير تغذية إضافية وتحديد موعد للمتابعة"
                            />
                        </label>

                        <label className="form-field">
                            نتيجة الخلية بعد الفحص

                            <select
                                className="app-select"
                                name="cellStatus"
                                defaultValue="healthy"
                            >
                                <option value="healthy">مستقرة</option>
                                <option value="warning">تحتاج متابعة</option>
                                <option value="attention">تتطلب تدخلًا</option>
                            </select>
                        </label>

                        {linkedAlert ? (

                            <label className="form-field">
                                حالة التنبيه بعد الفحص

                                <select
                                    className="app-select"
                                    name="followUpStatus"
                                    defaultValue="in_progress"
                                >
                                    <option value="in_progress">
                                        قيد المعالجة
                                    </option>

                                    <option value="resolved">
                                        تمت المعالجة
                                    </option>
                                </select>
                            </label>

                        ) : (

                            <label className="form-field">
                                حالة المتابعة

                                <select
                                    className="app-select"
                                    name="followUpStatus"
                                    defaultValue="in_progress"
                                >
                                    <option value="in_progress">
                                        تحتاج متابعة
                                    </option>

                                    <option value="resolved">
                                        اكتملت
                                    </option>
                                </select>
                            </label>

                        )}

                        <label className="form-field form-field--wide">
                            ملاحظات الفحص

                            <textarea
                                className="app-textarea"
                                name="notes"
                                rows="4"
                                placeholder="سجّل ما لاحظته أثناء الفحص…"
                            />
                        </label>

                    </div>

                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="app-button app-button--primary"
                        >
                            حفظ نتيجة الفحص
                        </button>

                        <button
                            type="button"
                            className="app-button app-button--secondary"
                            onClick={() => {
                                setShowForm(false);
                                setError('');
                                setSearchParams({});
                            }}
                        >
                            إلغاء
                        </button>

                    </div>

                </form>
            )}

            {/* Success message */}
            {success && (
                <div
                    className="success-message"
                    role="status"
                >

                    <span>{success}</span>

                    <span className="success-message__actions">

                        <button
                            type="button"
                            className="auth-text-button"
                            onClick={() => setDetail(savedRecord)}
                        >
                            عرض الفحص
                        </button>

                        {savedRecord?.alertId && (
                            <Link
                                to={`/alerts?alertId=${savedRecord.alertId}`}
                            >
                                العودة إلى التنبيه
                            </Link>
                        )}

                    </span>

                </div>
            )}

            {/* Search and filters */}
            <div className="toolbar">

                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="ابحث بالمنحل أو الخلية أو الإجراء"
                />

                <label className="filter-label">
                    المنحل

                    <select
                        className="app-select"
                        value={apiaryFilter}
                        onChange={event => {
                            setApiaryFilter(event.target.value);
                            setHiveFilter('all');
                        }}
                    >

                        <option value="all">كل المناحل</option>

                        {apiaries.map(apiary => (
                            <option
                                key={apiary.id}
                                value={apiary.id}
                            >
                                {apiary.name}
                            </option>
                        ))}

                    </select>
                </label>

                <label className="filter-label">
                    الخلية

                    <select
                        className="app-select"
                        value={hiveFilter}
                        onChange={event =>
                            setHiveFilter(event.target.value)
                        }
                    >

                        <option value="all">كل الخلايا</option>

                        {apiaries
                            .filter(apiary =>
                                apiaryFilter === 'all' ||
                                apiary.id === apiaryFilter
                            )
                            .flatMap(apiary =>
                                apiary.hives.map(hive => (
                                    <option
                                        key={hive.id}
                                        value={hive.id}
                                    >
                                        {hive.name}
                                    </option>
                                ))
                            )}

                    </select>
                </label>

                <label className="filter-label">
                    المتابعة

                    <select
                        className="app-select"
                        value={statusFilter}
                        onChange={event =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="all">كل الحالات</option>
                        <option value="in_progress">تحتاج متابعة</option>
                        <option value="resolved">مكتملة</option>
                    </select>
                </label>

                <label className="filter-label">
                    التاريخ

                    <input
                        className="app-input"
                        type="date"
                        value={dateFilter}
                        onChange={event =>
                            setDateFilter(event.target.value)
                        }
                    />
                </label>

            </div>

            {/* Inspection records */}
            {list.length > 0 ? (

                <div className="table-wrap">

                    <table>

                        <thead>
                            <tr>
                                <th>التاريخ</th>
                                <th>المنحل والخلية</th>
                                <th>سبب الفحص</th>
                                <th>الإجراء والنتيجة</th>
                                <th>المتابعة</th>
                                <th>تفاصيل</th>
                            </tr>
                        </thead>

                        <tbody>

                            {list.map(item => (
                                <tr key={item.id}>

                                    <td>
                                        {dateText(item.date)}
                                    </td>

                                    <td>
                                        <strong>{item.apiary}</strong>
                                        <small>{item.hive}</small>
                                    </td>

                                    <td>
                                        {item.reason || '—'}

                                        {item.alertId && (
                                            <small>
                                                <Link
                                                    to={`/alerts?alertId=${item.alertId}`}
                                                >
                                                    مرتبط بتنبيه ←
                                                </Link>
                                            </small>
                                        )}
                                    </td>

                                    <td>
                                        <span>
                                            {item.action || item.notes || '—'}
                                        </span>

                                        <small>
                                            {hiveStatusLabel[item.cellStatus] ||
                                                item.result ||
                                                '—'}
                                        </small>
                                    </td>

                                    <td>
                                        <Badge
                                            tone={
                                                item.followUpStatus === 'resolved'
                                                    ? 'healthy'
                                                    : 'warning'
                                            }
                                        >
                                            {followUpLabel[item.followUpStatus] ||
                                                'تحتاج متابعة'}
                                        </Badge>
                                    </td>

                                    <td>

                                        <div className="table-actions">

                                            <button
                                                className="app-button app-button--secondary"
                                                onClick={() => setDetail(item)}
                                            >
                                                عرض السجل
                                            </button>

                                            <button
                                                className="icon-action icon-action--danger"
                                                onClick={() =>
                                                    deleteInspection(item)
                                                }
                                                aria-label="حذف سجل الفحص"
                                            >
                                                ⌫
                                            </button>

                                        </div>

                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

            ) : (

                <EmptyState
                    title="لا توجد فحوصات مطابقة"
                    text={
                        inspections.length
                            ? 'غيّر البحث أو عوامل التصفية.'
                            : 'سجّل أول فحص ميداني لبدء السجل.'
                    }
                    action={
                        !inspections.length && (
                            <button
                                className="app-button app-button--primary"
                                onClick={() => setShowForm(true)}
                            >
                                تسجيل فحص
                            </button>
                        )
                    }
                />

            )}

            {/* Inspection details dialog */}
            {detail && (
                <InspectionDetails
                    record={detail}
                    onClose={() => {
                        setDetail(null);
                        setSearchParams({});
                    }}
                />
            )}

        </div>
    );
}
