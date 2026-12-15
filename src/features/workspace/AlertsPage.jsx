
import {
    Bell,
    Pencil,
    Clock,
    Check
} from 'lucide-react';

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/appDataContext';

import {
    EmptyState,
    PageTitle
} from '../../components/common/UI';

import {
    dateTimeText,
    findApiary,
    findHive,
    alertStatus
} from './workspaceUtils';

import './workspace.css';
import './AlertsDesign.css';

// Display and filter hive alerts.
export function AlertsPage() {

    const [searchParams] = useSearchParams();

    return (
        <AlertList
            key={searchParams.toString()}
            searchParams={searchParams}
        />
    );

}

function AlertList({ searchParams }) {

    const { apiaries, alerts } = useAppData();

    const [filter, setFilter] = useState(
        searchParams.get('status') === 'active'
            ? 'active'
            : 'all'
    );

    const [apiaryFilter, setApiaryFilter] = useState(
        searchParams.get('apiaryId') || 'all'
    );

    const [hiveFilter, setHiveFilter] = useState(
        searchParams.get('hiveId') || ''
    );

    const [selected, setSelected] = useState(
        searchParams.get('alertId') || ''
    );

    // Filter alerts by status and location.
    const searched = alerts.filter(alert => {

        const status = alertStatus(alert);

        return (

            (
                filter === 'all' ||
                (
                    filter === 'active' &&
                    status !== 'resolved'
                ) ||
                (
                    filter === 'resolved' &&
                    status === 'resolved'
                )
            ) &&

            (
                apiaryFilter === 'all' ||
                alert.apiaryId === apiaryFilter
            ) &&

            (
                !hiveFilter ||
                alert.hiveId === hiveFilter
            )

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
                description="تابع التنبيهات الواردة وسجّل نتائج الفحوصات الميدانية."
            />

            {/* Filters */}
            <div className="alerts-toolbar">

                <div className="alerts-tabs">

                    <button
                        type="button"
                        className={`alert-tab ${filter === 'all' ? 'is-active' : ''}`}
                        onClick={() => setFilter('all')}
                        aria-pressed={filter === 'all'}
                    >
                        الكل
                    </button>

                    <button
                        type="button"
                        className={`alert-tab ${filter === 'active' ? 'is-active' : ''}`}
                        onClick={() => setFilter('active')}
                        aria-pressed={filter === 'active'}
                    >
                        النشطة
                    </button>

                    <button
                        type="button"
                        className={`alert-tab ${filter === 'resolved' ? 'is-active' : ''}`}
                        onClick={() => setFilter('resolved')}
                        aria-pressed={filter === 'resolved'}
                    >
                        المغلقة
                    </button>

                </div>

                <label className="alerts-apiary-filter">

                    <select
                        className="app-select"
                        aria-label="اختيار المنحل"
                        value={apiaryFilter}
                        onChange={event => {

                            setApiaryFilter(event.target.value);
                            setHiveFilter('');
                            setSelected('');

                        }}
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

            {/* Alert cards */}
            {searched.length > 0 ? (

                <div className="alert-list alerts-redesign">

                    {searched.map(alert => {

                        const apiary = findApiary(apiaries, alert);
                        const hive = findHive(apiary, alert);

                        const status = alertStatus(alert);
                        const isClosed = status === 'resolved';

                        const cardClass = [
                            'alert-card',
                            isClosed ? 'alert-card--resolved' : '',
                            selected === alert.id
                                ? 'alert-card--selected'
                                : ''
                        ].filter(Boolean).join(' ');

                        return (
                            <article
                                className={cardClass}
                                key={alert.id}
                            >

                                <span
                                    className="alert-mark"
                                    aria-hidden="true"
                                >
                                    <Bell size={24} strokeWidth={1.8} />
                                </span>

                                <div className="alert-card__body">

                                    <h2>
                                        رُصد صوت غير طبيعي
                                    </h2>

                                    <small className="alert-location">

                                        {apiary?.name ||
                                            alert.apiary ||
                                            'منحل غير محدد'}

                                        {' · '}

                                        {hive?.name ||
                                            alert.hive ||
                                            'خلية غير محددة'}

                                    </small>

                                    <time className="alert-time">

                                        <Clock
                                            size={14}
                                            aria-hidden="true"
                                        />

                                        {alert.date ||
                                            dateTimeText(alert.createdAt)}

                                    </time>

                                </div>

                                <div className="alert-actions">

                                    {isClosed ? (

                                        <span className="alert-closed-label">

                                            <Check
                                                size={16}
                                                aria-hidden="true"
                                            />

                                            مغلق

                                        </span>

                                    ) : (

                                        <Link
                                            className="app-button app-button--primary"
                                            to={`/inspections?alertId=${encodeURIComponent(alert.id)}${apiary ? `&apiaryId=${encodeURIComponent(apiary.id)}` : ''}${hive ? `&hiveId=${encodeURIComponent(hive.id)}` : ''}`}
                                        >

                                            <Pencil size={16} />

                                            تسجيل نتيجة الفحص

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
                            ? 'غيّر عوامل التصفية.'
                            : 'لا توجد تنبيهات مسجلة.'
                    }
                />

            )}

            {current && !searched.some(
                alert => alert.id === current.id
            ) && (

                <p className="filter-hint">
                    التنبيه المطلوب لا يطابق عوامل التصفية الحالية.
                </p>

            )}

        </div>
    );

}
