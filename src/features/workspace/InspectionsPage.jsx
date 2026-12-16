
// Manage field inspections and related alerts.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bell, Filter, Trash2 } from 'lucide-react';
import { useAppData } from '../../context/appDataContext';
import { useAuth } from '../../context/authContext';
import { useDialog } from '../../components/common/useDialog';

import {
    Badge,
    EmptyState,
    PageTitle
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
    latestInspection,
    effectiveHiveStatus
} from '../../data/workspaceData';

import './workspace.css';

// Display inspection details.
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
                        <dt>المشكلة</dt>
                        <dd>
                            {record.reason || 'غير محددة'}
                        </dd>
                    </div>

                    <div>
                        <dt>حالة التنبيه بعد الفحص</dt>
                        <dd>
                            {followUpLabel[record.followUpStatus] ||
                                'غير محددة'}
                        </dd>
                    </div>

                    <div>
                        <dt>الفاحص</dt>
                        <dd>
                            {record.inspector || 'النحّال'}
                        </dd>
                    </div>
                </dl>

                <h3>الإجراء المتخذ</h3>
                <p>
                    {record.action || 'لم يذكر إجراء.'}
                </p>

                <h3>ملاحظات الفحص</h3>
                <p>
                    {record.notes || 'لا توجد ملاحظات.'}
                </p>

                {record.alertId && (
                    <Link
                        className="app-button app-button--secondary"
                        to={`/alerts?alertId=${encodeURIComponent(record.alertId)}`}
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

    const [apiaryFilter, setApiaryFilter] = useState('all');

    const [statusFilter, setStatusFilter] = useState('all');

    // Find the requested alert.
    const requestedAlert = alerts.find(
        item => item.id === searchParams.get('alertId')
    );

    const requestedInspection = inspections.find(
        item => item.id === searchParams.get('inspectionId')
    );

    const openForm = !requestedInspection && Boolean(
        requestedAlert &&
        alertStatus(requestedAlert) !== 'resolved' &&
        apiaries.some(apiary =>
            apiary.id === requestedAlert.apiaryId &&
            apiary.hives.some(hive =>
                hive.id === requestedAlert.hiveId
            )
        )
    );

    const [showForm, setShowForm] = useState(openForm);

    const [success, setSuccess] = useState('');

    const [savedRecord, setSavedRecord] = useState(null);

    const [error, setError] = useState('');

    const [detail, setDetail] = useState(
        requestedInspection || null
    );

    const [today] = useState(() =>
        new Date().toLocaleDateString('en-CA')
    );

    const query = searchParams.toString();

    const [previousQuery, setPreviousQuery] = useState(query);

    // Refresh the form when following another alert.
    if (query !== previousQuery) {
        setPreviousQuery(query);
        setDetail(requestedInspection || null);
        setShowForm(openForm);
        setError('');
    }

    const linkedAlert = requestedAlert;

    // Filter and sort inspections.
    const list = inspections
        .filter(item =>
            (
                apiaryFilter === 'all' ||
                item.apiaryId === apiaryFilter
            ) &&
            (
                statusFilter === 'all' ||
                (item.followUpStatus || 'in_progress') === statusFilter
            )
        )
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
            item => item.id === linkedAlert?.apiaryId
        );

        const hive = apiary?.hives.find(
            item => item.id === linkedAlert?.hiveId
        );

        if (!apiary || !hive) {
            setError(
                'تعذر تحديد المنحل والخلية المرتبطين بالتنبيه.'
            );
            return;
        }

        const selectedAlertId = linkedAlert?.id || '';

        const selectedAlert = alerts.find(
            item => item.id === selectedAlertId
        );

        // Validate the linked alert.
        if (
            !selectedAlertId ||
            !selectedAlert ||
            alertStatus(selectedAlert) === 'resolved' ||
            selectedAlert.apiaryId !== apiary.id ||
            selectedAlert.hiveId !== hive.id
        ) {
            setError(
                'التنبيه المرتبط بالفحص غير متاح.'
            );
            return;
        }

        const problem = String(
            data.get('problem') || ''
        ).trim();

        const action = String(
            data.get('action') || ''
        ).trim();

        const followUpStatus = String(
            data.get('followUpStatus') || ''
        );

        const date = String(
            data.get('date') || ''
        );

        const notes = String(
            data.get('notes') || ''
        ).trim();

        if (!problem) {
            setError(
                'اكتب المشكلة التي اكتشفتها أثناء الفحص.'
            );
            return;
        }

        if (!action) {
            setError(
                'اكتب الإجراء الذي اتخذته ميدانيًا.'
            );
            return;
        }

        if (
            !date ||
            date > today ||
            !['in_progress', 'resolved'].includes(followUpStatus)
        ) {
            setError(
                'تحقق من تاريخ الفحص وحالة التنبيه.'
            );
            return;
        }

        // Calculate the hive status after updating the alert.
        const updatedAlerts = alerts.map(alert =>
            alert.id === selectedAlertId
                ? {
                    ...alert,
                    status: followUpStatus,
                    followUpStatus
                }
                : alert
        );

        const cellStatus = effectiveHiveStatus(
            hive,
            updatedAlerts,
            apiary.id
        );

        // Create the inspection record.
        const record = {
            id: id(),
            apiaryId: apiary.id,
            apiary: apiary.name,
            hiveId: hive.id,
            hive: hive.name,
            alertId: selectedAlertId,
            date,
            inspector: user?.name || 'النحّال',
            reason: problem,
            action,
            notes,
            cellStatus,
            result: hiveStatusLabel[cellStatus],
            followUpStatus
        };

        // Save the inspection and update related records.
        const saved = updateWorkspace(old => {

            const inspections = [
                record,
                ...old.inspections
            ];

            const alerts = old.alerts.map(alert => {

                if (alert.id !== record.alertId) {
                    return alert;
                }

                const last = latestInspection(
                    inspections.filter(item =>
                        item.alertId === alert.id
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

            // Automatically update the hive status.
            const apiaries = old.apiaries.map(item => ({
                ...item,
                hives: item.hives.map(current => ({
                    ...current,
                    status: effectiveHiveStatus(
                        current,
                        alerts,
                        item.id
                    )
                }))
            }));

            const savedHive = apiaries
                .find(item => item.id === record.apiaryId)
                ?.hives.find(item =>
                    item.id === record.hiveId
                );

            const savedStatus =
                savedHive?.status || 'healthy';

            const savedInspections = inspections.map(item =>
                item.id === record.id
                    ? {
                        ...item,
                        cellStatus: savedStatus,
                        result: hiveStatusLabel[savedStatus]
                    }
                    : item
            );

            return {
                apiaries,
                alerts,
                inspections: savedInspections
            };

        });

        if (!saved) {
            return;
        }

        setSuccess(
            'حُفظت نتيجة الفحص وربطت بالتنبيه والخلية.'
        );

        setSavedRecord(record);
        setShowForm(false);
        setSearchParams({});

    }

    // Delete an inspection.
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
                title="سجل الفحوصات"
                description="وثّق الفحوصات الميدانية ونتائجها والإجراءات المتخذة."
            />

            {/* Inspection form */}
            {showForm && openForm && (

                <form
                    key={linkedAlert.id}
                    className="inspection-form"
                    onSubmit={saveInspection}
                >

                    <div className="form-grid">

                        <label className="form-field form-field--wide">

                            المشكلة

                            <input
                                className="app-input"
                                name="problem"
                                required
                                placeholder="اكتب المشكلة التي اكتشفتها أثناء الفحص..."
                            />

                        </label>

                        <label className="form-field form-field--wide">

                            الإجراء المتخذ

                            <input
                                className="app-input"
                                name="action"
                                required
                                placeholder="اكتب الإجراء الذي اتخذته لمعالجة المشكلة..."
                            />

                        </label>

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

                            ملاحظات الفحص

                            <textarea
                                className="app-textarea"
                                name="notes"
                                rows="4"
                                placeholder="سجّل ما لاحظته أثناء الفحص..."
                            />

                        </label>

                    </div>

                    {error && (
                        <p
                            className="form-error"
                            role="alert"
                        >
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
                            onClick={() =>
                                setDetail(
                                    inspections.find(item =>
                                        item.id === savedRecord?.id
                                    ) || savedRecord
                                )
                            }
                        >
                            عرض الفحص
                        </button>

                        {savedRecord?.alertId && (
                            <Link
                                to={`/alerts?alertId=${encodeURIComponent(savedRecord.alertId)}`}
                            >
                                العودة إلى التنبيه
                            </Link>
                        )}

                    </span>

                </div>

            )}

            {(!showForm || !openForm) && (

                <>

                    {/* Filters */}
                    <div className="alerts-toolbar">

                        <div className="alerts-tabs">

                            <button
                                type="button"
                                className={`alert-tab ${statusFilter === 'all' ? 'is-active' : ''}`}
                                onClick={() => setStatusFilter('all')}
                                aria-pressed={statusFilter === 'all'}
                            >
                                الكل
                            </button>

                            <button
                                type="button"
                                className={`alert-tab ${statusFilter === 'in_progress' ? 'is-active' : ''}`}
                                onClick={() => setStatusFilter('in_progress')}
                                aria-pressed={statusFilter === 'in_progress'}
                            >
                                قيد المعالجة
                            </button>

                            <button
                                type="button"
                                className={`alert-tab ${statusFilter === 'resolved' ? 'is-active' : ''}`}
                                onClick={() => setStatusFilter('resolved')}
                                aria-pressed={statusFilter === 'resolved'}
                            >
                                تمت المعالجة
                            </button>

                        </div>

                        <label className="alerts-apiary-filter">

                            <Filter size={18} />

                            <span>المنحل</span>

                            <select
                                className="app-select"
                                value={apiaryFilter}
                                onChange={event =>
                                    setApiaryFilter(event.target.value)
                                }
                            >

                                <option value="all">
                                    جميع المناحل
                                </option>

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

                    </div>

                    {/* Inspection records */}
                    {list.length > 0 ? (

                        <div className="table-wrap">

                            <table>

                                <thead>
                                    <tr>
                                        <th>التاريخ</th>
                                        <th>المنحل والخلية</th>
                                        <th>المشكلة</th>
                                        <th>الإجراء المتخذ</th>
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
                                                <strong>
                                                    {item.apiary}
                                                </strong>

                                                <small>
                                                    {item.hive}
                                                </small>
                                            </td>

                                            <td>
                                                {item.reason || '—'}
                                            </td>

                                            <td>
                                                {item.action ||
                                                    item.notes ||
                                                    '—'}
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

                                                    {item.alertId &&
                                                        alerts.some(alert =>
                                                            alert.id === item.alertId
                                                        ) ? (

                                                        <Link
                                                            className="icon-action inspection-alert-link"
                                                            to={`/alerts?alertId=${encodeURIComponent(item.alertId)}`}
                                                            aria-label="عرض التنبيه المرتبط بالفحص"
                                                            title="عرض التنبيه المرتبط بالفحص"
                                                        >
                                                            <Bell size={18} />
                                                        </Link>

                                                    ) : (

                                                        <button
                                                            type="button"
                                                            className="icon-action inspection-alert-link"
                                                            disabled
                                                            title="التنبيه المرتبط غير متوفر"
                                                            aria-label="التنبيه المرتبط غير متوفر"
                                                        >
                                                            <Bell size={18} />
                                                        </button>

                                                    )}

                                                    <button
                                                        type="button"
                                                        className="icon-action icon-action--danger"
                                                        onClick={() =>
                                                            deleteInspection(item)
                                                        }
                                                        aria-label="حذف سجل الفحص"
                                                    >
                                                        <Trash2 size={18} />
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
                                    ? 'غيّر عوامل التصفية.'
                                    : 'تظهر هنا نتائج الفحوصات المسجلة من التنبيهات.'
                            }
                            action={
                                !inspections.length && (
                                    <Link
                                        className="app-button app-button--primary"
                                        to="/alerts"
                                    >
                                        عرض التنبيهات
                                    </Link>
                                )
                            }
                        />

                    )}

                </>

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
