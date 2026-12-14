import { Link } from 'react-router-dom';
import { useAppData } from '../../context/appDataContext';
import { useAuth } from '../../context/authContext';
import { Badge, EmptyState, PageTitle, Panel, StatCard } from '../../components/common/UI';
import { severityLabel, dateText, alertStatus } from './workspaceUtils';
import './workspace.css';
// Show the main dashboard and record counts.
export function DashboardPage() {
    const { apiaries, alerts, inspections } = useAppData();
    const { user } = useAuth();
    const activeAlerts = alerts.filter(alert => alertStatus(alert) !== 'resolved')
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const recentInspections = [...inspections].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
    const hiveCount = apiaries.reduce((sum, apiary) => sum + apiary.hives.length, 0);
    const attentionCount = apiaries.reduce((sum, apiary) => sum + apiary.hives.filter((hive) => hive.status !== 'healthy').length, 0);
    return <div className="page-stack">
        <PageTitle eyebrow="نظرة عامة" title={`أهلًا ${user?.name || 'بك'}`} description="ملخص مناحلك وخلاياك وسجل المتابعة المسجل في المنصة." action={<Link className="app-button app-button--primary" to="/apiaries">إدارة المناحل ←</Link>} />
        <div className="stats-grid">
            <StatCard icon="⬡" label="المناحل" value={apiaries.length} note="منحل مسجل" />
            <StatCard icon="⌂" label="الخلايا" value={hiveCount} note="خلية ضمن المناحل" />
            <StatCard icon="♧" label="التنبيهات النشطة" value={activeAlerts.length} note="تحتاج إلى متابعة" tone={activeAlerts.length ? 'stat-card--attention' : ''} />
            <StatCard icon="☷" label="الفحوصات" value={inspections.length} note="سجل فحص محفوظ" />
        </div>
        <div className="dashboard-shortcuts">
            <Link to="/apiaries?new=1" className="shortcut-card">
                <span>＋</span>
                <strong>إضافة منحل</strong>
                <small>ثم أضف خلاياه من صفحة التفاصيل</small>
            </Link>
            <Link to="/alerts" className="shortcut-card">
                <span>♧</span>
                <strong>مراجعة التنبيهات</strong>
                <small>{activeAlerts.length} تنبيهات نشطة</small>
            </Link>
            <Link to="/inspections?new=1" className="shortcut-card">
                <span>☷</span>
                <strong>تسجيل فحص ميداني</strong>
                <small>وثّق الحالة والإجراء</small>
            </Link>
        </div>
        <div className="dashboard-columns">
            <Panel title="أحدث التنبيهات" to="/alerts">
                <div className="compact-list">
                    {activeAlerts.length ? activeAlerts.slice(0, 4).map((alert) => <div className="compact-row" key={alert.id}>
                        <span className={`compact-dot compact-dot--${alert.severity}`} />
                        <div>
                            <strong>{alert.title}</strong>
                            <small>{alert.apiary} · {alert.hive}</small>
                        </div>
                        <Badge tone={alert.severity}>{severityLabel[alert.severity]}</Badge>
                    </div>) : <EmptyState title="لا توجد تنبيهات نشطة" text="ستظهر هنا التنبيهات التي تحتاج إلى متابعة." />}
                </div>
            </Panel>
            <Panel title="آخر الفحوصات" to="/inspections">
                <div className="compact-list">
                    {recentInspections.length ? recentInspections.map((item) => <div className="compact-row" key={item.id}>
                        <span className="inspection-icon">☷</span>
                        <div>
                            <strong>{item.hive}</strong>
                            <small>{item.apiary} · {dateText(item.date)}</small>
                        </div>
                        <Badge tone={item.followUpStatus === 'resolved' ? 'healthy' : 'warning'}>{item.followUpStatus === 'resolved' ? 'مكتمل' : 'متابعة'}</Badge>
                    </div>) : <EmptyState title="لا توجد فحوصات" text="سجّل فحصًا ميدانيًا لتبدأ سجل المتابعة." action={<Link className="app-button app-button--secondary" to="/inspections">تسجيل فحص</Link>} />}
                </div>
            </Panel>
        </div>
        <Panel title="حالة المناحل">
            <div className="apiary-mini-grid">
                {apiaries.length ? apiaries.map((apiary) => <Link className="apiary-mini" key={apiary.id} to={`/apiaries/${apiary.id}`}>
                    <span className="apiary-mini__mark">⬡</span>
                    <span>
                        <strong>{apiary.name}</strong>
                        <small>{apiary.location} · {apiary.hives.length} خلايا · {apiary.hives.filter((hive) => hive.status !== 'healthy').length} للمتابعة</small>
                    </span>
                    <span className="apiary-mini__arrow">←</span>
                </Link>) : <EmptyState title="لم تضف منحلًا بعد" text="ابدأ بإضافة موقعك الأول وخلاياه." action={<Link className="app-button app-button--primary" to="/apiaries">إضافة منحل</Link>} />}
            </div>
            {apiaries.length > 0 && <p className="dashboard-health-note">{attentionCount ? `${attentionCount} خلية مسجلة بحالة تحتاج إلى متابعة.` : 'الخلايا المسجلة مستقرة بحسب آخر البيانات المسجلة.'}</p>}
        </Panel>
    </div>;
}
