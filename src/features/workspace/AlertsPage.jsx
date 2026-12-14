
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/appDataContext';

import {
    Badge,
    EmptyState,
    PageTitle,
    SearchBox
} from '../../components/common/UI';

import {
    severityLabel,
    followUpLabel,
    dateTimeText,
    findApiary,
    findHive,
    alertStatus
} from './workspaceUtils';

import './workspace.css';

// Display and filter hive alerts.
export function AlertsPage() {
    const [searchParams] = useSearchParams();

    // Reset filters when a different shortcut is opened.
    return (
        <AlertList
            key={searchParams.toString()}
            searchParams={searchParams}
        />
    );
}

function AlertList({ searchParams }) {
    const { apiaries, alerts } = useAppData();

    const [filter, setFilter] = useState('all');
    const [severity, setSeverity] = useState('all');

    const [apiaryFilter, setApiaryFilter] = useState(
        searchParams.get('apiaryId') || 'all'
    );

    const [hiveFilter, setHiveFilter] = useState(
        searchParams.get('hiveId') || ''
    );

    const [selected, setSelected] = useState(
        searchParams.get('alertId') || ''
    );

    const [search, setSearch] = useState(
        searchParams.get('q') || ''
    );

    // Filter alerts by status, severity, location, and search.
    const searched = alerts.filter(alert => {
        const text = `${alert.title} ${alert.apiary} ${alert.hive}
            ${alert.detail} ${alert.suggestedAction || ''}`;

        return (
            (filter === 'all' || alertStatus(alert) === filter) &&
            (severity === 'all' || alert.severity === severity) &&
            (apiaryFilter === 'all' || alert.apiaryId === apiaryFilter) &&
            (!hiveFilter || alert.hiveId === hiveFilter) &&
            text.includes(search.trim())
        );
    });

    const current = alerts.find(
        alert => alert.id === selected
    );

    return (
        <div className="page-stack">

            <PageTitle
                eyebrow="المتابعة الميدانية"
                title="التنبيهات"
                description="راجع الحالة، افتح تفاصيلها، ثم سجل نتيجة الفحص الميداني."
            />

            {/* Search and filters */}
            <div className="toolbar">

                <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="ابحث في التنبيهات"
                />

                <label className="filter-label">
                    الخطورة

                    <select
                        className="app-select"
                        value={severity}
                        onChange={event =>
                            setSeverity(event.target.value)
                        }
                    >
                        <option value="all">كل المستويات</option>
                        <option value="high">مرتفع</option>
                        <option value="medium">متوسط</option>
                        <option value="low">منخفض</option>
                    </select>
                </label>

                <label className="filter-label">
                    الحالة

                    <select
                        className="app-select"
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value)
                        }
                    >
                        <option value="all">كل الحالات</option>
                        <option value="new">جديد</option>
                        <option value="in_progress">قيد المعالجة</option>
                        <option value="resolved">تمت المعالجة</option>
                    </select>
                </label>

                <label className="filter-label">
                    المنحل

                    <select
                        className="app-select"
                        value={apiaryFilter}
                        onChange={event => {
                            setApiaryFilter(event.target.value);
                            setHiveFilter('');
                            setSelected('');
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

            </div>

            {/* Alert list */}
            {searched.length > 0 ? (

                <div className="alert-list">

                    {searched.map(alert => {
                        const apiary = findApiary(apiaries, alert);
                        const hive = findHive(apiary, alert);
                        const status = alertStatus(alert);

                        return (
                            <article
                                className={`alert-card alert-card--${alert.severity}`}
                                key={alert.id}
                            >

                                <span className="alert-mark">!</span>

                                <div className="alert-card__body">

                                    <div className="alert-card__meta">

                                        <Badge tone={alert.severity}>
                                            خطورة {severityLabel[alert.severity] || 'غير محددة'}
                                        </Badge>

                                        <Badge
                                            tone={
                                                status === 'resolved'
                                                    ? 'healthy'
                                                    : status === 'in_progress'
                                                        ? 'warning'
                                                        : 'neutral'
                                            }
                                        >
                                            {followUpLabel[status]}
                                        </Badge>

                                        <time>
                                            {alert.date || dateTimeText(alert.createdAt)}
                                        </time>

                                    </div>

                                    <h2>{alert.title}</h2>

                                    <p>{alert.detail}</p>

                                    <small>
                                        {apiary?.name || alert.apiary || 'منحل غير محدد'}
                                        {' · '}
                                        {hive?.name || alert.hive || 'خلية غير محددة'}
                                    </small>

                                    {/* Alert details */}
                                    {selected === alert.id && (
                                        <div className="alert-detail">

                                            <strong>تفاصيل المتابعة</strong>

                                            <p>
                                                {alert.lastInspectionId
                                                    ? 'تم تسجيل فحص مرتبط بهذا التنبيه.'
                                                    : 'لم يسجل فحص لهذا التنبيه بعد.'}

                                                {alert.followUpNote
                                                    ? ` ${alert.followUpNote}`
                                                    : ''}
                                            </p>

                                            {alert.suggestedAction && (
                                                <p>
                                                    <strong>
                                                        الإجراء المقترح:
                                                    </strong>

                                                    {' '}
                                                    {alert.suggestedAction}
                                                </p>
                                            )}

                                            {alert.lastInspectionId && (
                                                <Link
                                                    to={`/inspections?inspectionId=${alert.lastInspectionId}`}
                                                >
                                                    عرض سجل الفحص المرتبط ←
                                                </Link>
                                            )}

                                        </div>
                                    )}

                                </div>

                                {/* Alert actions */}
                                <div className="alert-actions">

                                    <button
                                        className="app-button app-button--secondary"
                                        onClick={() =>
                                            setSelected(
                                                selected === alert.id
                                                    ? ''
                                                    : alert.id
                                            )
                                        }
                                    >
                                        {selected === alert.id
                                            ? 'إخفاء التفاصيل'
                                            : 'تفاصيل التنبيه'}
                                    </button>

                                    {status !== 'resolved' && (
                                        <Link
                                            className="app-button app-button--primary"
                                            to={`/inspections?alertId=${alert.id}${apiary ? `&apiaryId=${apiary.id}` : ''}${hive ? `&hiveId=${hive.id}` : ''}`}
                                        >
                                            ابدأ فحص الخلية
                                        </Link>
                                    )}

                                </div>

                            </article>
                        );
                    })}

                </div>

            ) : (

                <EmptyState
                    title="لا توجد تنبيهات مطابقة"
                    text={
                        alerts.length
                            ? 'غيّر البحث أو عوامل التصفية.'
                            : 'لا توجد تنبيهات مطابقة.'
                    }
                />

            )}

            {current && !searched.some(alert => alert.id === current.id) && (
                <p className="filter-hint">
                    التنبيه المطلوب لا يطابق عوامل التصفية الحالية.
                </p>
            )}

        </div>
    );
}
