// Display the workspace dashboard and recent activity.

import { Link } from 'react-router-dom';

import {
    Boxes,
    Box,
    Bell,
    ClipboardList,
    ArrowLeft
} from 'lucide-react';

import { useAppData } from '../../context/appDataContext';
import { useAuth } from '../../context/authContext';

import {
    Badge,
    EmptyState,
    PageTitle,
    Panel,
    StatCard
} from '../../components/common/UI';

import {
    followUpLabel,
    dateText,
    dateTimeText,
    alertStatus
} from './workspaceUtils';

import './workspace.css';

// Show the main dashboard and record counts.
export function DashboardPage() {

    const { apiaries, alerts, inspections } = useAppData();
    const { user } = useAuth();

    const activeAlerts = alerts
        .filter(alert => alertStatus(alert) !== 'resolved')
        .sort((a, b) =>
            String(b.createdAt).localeCompare(String(a.createdAt))
        );

    const recentInspections = [...inspections]
        .sort((a, b) =>
            String(b.date).localeCompare(String(a.date))
        )
        .slice(0, 4);

    const hiveCount = apiaries.reduce(
        (sum, apiary) => sum + apiary.hives.length,
        0
    );

    const attentionCount = apiaries.reduce(
        (sum, apiary) =>
            sum + apiary.hives.filter(
                hive => hive.status !== 'healthy'
            ).length,
        0
    );

    return (
        <div className="page-stack">

            <PageTitle
                eyebrow="نظرة عامة"
                title="لوحة التحكم"
                description="ملخص مناحلك وخلاياك وسجل المتابعة المسجل في المنصة."
                action={
                    <Link
                        className="app-button app-button--primary"
                        to="/apiaries"
                    >
                        إدارة المناحل
                        <ArrowLeft size={18} />
                    </Link>
                }
            />

            {/* Welcome banner */}
            <section
                className="dashboard-welcome"
                aria-label="الترحيب بالنحال"
            >

                <div className="dashboard-welcome__content">

                    <h2>
                        أهلًا {user?.name || 'بك'} في طنين
                    </h2>

                    <p>
                        مناحلك أقرب إليك، ومتابعة خلاياك أسهل مع طنين.
                    </p>

                </div>

            </section>

            {/* Statistics */}
            <div className="stats-grid">

                <StatCard
                    icon={<Boxes size={28} />}
                    label="المناحل"
                    value={apiaries.length}
                    note="منحل مسجل"
                />

                <StatCard
                    icon={<Box size={28} />}
                    label="الخلايا"
                    value={hiveCount}
                    note="خلية ضمن المناحل"
                />

                <StatCard
                    icon={<Bell size={28} />}
                    label="التنبيهات النشطة"
                    value={activeAlerts.length}
                    note="تحتاج إلى متابعة"
                />

                <StatCard
                    icon={<ClipboardList size={28} />}
                    label="الفحوصات"
                    value={inspections.length}
                    note="سجل فحص محفوظ"
                />

            </div>

            <div className="dashboard-columns">

                {/* Latest alerts */}
                <Panel title="أحدث التنبيهات" to="/alerts">

                    <div className="compact-list">

                        {activeAlerts.length > 0 ? (

                            activeAlerts.slice(0, 4).map(alert => (

                                <div
                                    className="compact-row"
                                    key={alert.id}
                                >

                                    <span
                                        className="inspection-icon"
                                        aria-hidden="true"
                                    >
                                        <Bell size={22} />
                                    </span>

                                    <div>

                                        <strong>
                                            رُصد صوت غير طبيعي
                                        </strong>

                                        <small>
                                            {alert.apiary} · {alert.hive}
                                        </small>

                                        <small>
                                            {alert.date ||
                                                dateTimeText(alert.createdAt)}
                                        </small>

                                    </div>

                                </div>

                            ))

                        ) : (

                            <EmptyState
                                title="لا توجد تنبيهات نشطة"
                                text="ستظهر هنا التنبيهات التي تحتاج إلى متابعة."
                            />

                        )}

                    </div>

                </Panel>

                {/* Latest inspections */}
                <Panel title="آخر الفحوصات" to="/inspections">

                    <div className="compact-list">

                        {recentInspections.length > 0 ? (

                            recentInspections.map(item => {

                                const status =
                                    item.followUpStatus || 'in_progress';

                                return (

                                    <div
                                        className="compact-row"
                                        key={item.id}
                                    >

                                        <span
                                            className="inspection-icon"
                                            aria-hidden="true"
                                        >
                                            <ClipboardList size={22} />
                                        </span>

                                        <div>

                                            <strong>
                                                {item.hive}
                                            </strong>

                                            <small>
                                                {item.apiary} · {dateText(item.date)}
                                            </small>

                                        </div>

                                        <Badge
                                            tone={
                                                status === 'resolved'
                                                    ? 'healthy'
                                                    : 'warning'
                                            }
                                        >
                                            {followUpLabel[status] ||
                                                'غير محددة'}
                                        </Badge>

                                    </div>

                                );

                            })

                        ) : (

                            <EmptyState
                                title="لا توجد فحوصات"
                                text="سجّل فحصًا ميدانيًا لتبدأ سجل المتابعة."
                                action={
                                    <Link
                                        className="app-button app-button--secondary"
                                        to="/alerts"
                                    >
                                        عرض التنبيهات
                                    </Link>
                                }
                            />

                        )}

                    </div>

                </Panel>

            </div>

            {/* Apiary status */}
            <Panel title="حالة المناحل">

                <div className="apiary-mini-grid">

                    {apiaries.length > 0 ? (

                        apiaries.map(apiary => (

                            <Link
                                className="apiary-mini"
                                key={apiary.id}
                                to={`/apiaries/${apiary.id}`}
                            >

                                <span className="apiary-mini__mark">
                                    <Boxes size={24} />
                                </span>

                                <span>

                                    <strong>
                                        {apiary.name}
                                    </strong>

                                    <small>
                                        {apiary.location}
                                        {' · '}
                                        {apiary.hives.length} خلايا
                                        {' · '}
                                        {apiary.hives.filter(
                                            hive => hive.status !== 'healthy'
                                        ).length}
                                        {' '}للمتابعة
                                    </small>

                                </span>

                                <span className="apiary-mini__arrow">
                                    <ArrowLeft size={20} />
                                </span>

                            </Link>

                        ))

                    ) : (

                        <EmptyState
                            title="لم تضف منحلًا بعد"
                            text="ابدأ بإضافة موقعك الأول وخلاياه."
                            action={
                                <Link
                                    className="app-button app-button--primary"
                                    to="/apiaries"
                                >
                                    إضافة منحل
                                </Link>
                            }
                        />

                    )}

                </div>

                {apiaries.length > 0 && (

                    <p className="dashboard-health-note">

                        {attentionCount
                            ? `${attentionCount} خلية مسجلة بحالة تحتاج إلى متابعة.`
                            : 'الخلايا المسجلة مستقرة بحسب آخر البيانات المسجلة.'}

                    </p>

                )}

            </Panel>

        </div>
    );

}
