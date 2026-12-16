
export const previewApiaries = [
    {
        id: 'preview-apiary-al-safa',
        name: 'منحل الصفا',
        location: 'الطائف، الشفا',
        coordinates: '21.10, 40.31',
        hives: [
            {
                id: 'preview-hive-101',
                name: 'خلية ١٠١',
                queen: '2024',
                status: 'healthy'
            },
            {
                id: 'preview-hive-102',
                name: 'خلية ١٠٢',
                queen: '2023',
                status: 'warning'
            },
            {
                id: 'preview-hive-103',
                name: 'خلية ١٠٣',
                queen: '2025',
                status: 'healthy'
            }
        ]
    },
    {
        id: 'preview-apiary-bani-hasan',
        name: 'منحل الوادي',
        location: 'الباحة، بني حسن',
        coordinates: '20.02, 41.46',
        hives: [
            {
                id: 'preview-hive-201',
                name: 'خلية ٢٠١',
                queen: '2024',
                status: 'warning'
            },
            {
                id: 'preview-hive-202',
                name: 'خلية ٢٠٢',
                queen: '2023',
                status: 'healthy'
            }
        ]
    },
    {
        id: 'preview-apiary-nakheel',
        name: 'منحل النخيل',
        location: 'المدينة المنورة، العلا',
        coordinates: '26.61, 37.92',
        hives: [
            {
                id: 'preview-hive-301',
                name: 'خلية ٣٠١',
                queen: '2025',
                status: 'healthy'
            },
            {
                id: 'preview-hive-302',
                name: 'خلية ٣٠٢',
                queen: '2024',
                status: 'healthy'
            },
            {
                id: 'preview-hive-303',
                name: 'خلية ٣٠٣',
                queen: '2023',
                status: 'warning'
            }
        ]
    }
];

// Original sample alerts.
const basePreviewAlerts = [
    {
        id: 'preview-alert-1',
        apiaryId: 'preview-apiary-al-safa',
        hiveId: 'preview-hive-102',
        apiary: 'منحل الصفا',
        hive: 'خلية ١٠٢',
        title: 'انخفاض نشاط الخلية',
        detail: 'مؤشر يستدعي زيارة الخلية والتحقق من حالة المدخل والحركة.',
        severity: 'high',
        status: 'new',
        createdAt: '2026-12-14T08:20:00+03:00',
        suggestedAction: 'ابدأ فحص الخلية ميدانيًا وسجّل النتيجة.',
        source: 'illustrative'
    },
    {
        id: 'preview-alert-2',
        apiaryId: 'preview-apiary-bani-hasan',
        hiveId: 'preview-hive-201',
        apiary: 'منحل الوادي',
        hive: 'خلية ٢٠١',
        title: 'تغيّر في أصوات الخلية',
        detail: 'افحص الخلية وسجّل ملاحظاتك حول نشاطها.',
        severity: 'medium',
        status: 'in_progress',
        createdAt: '2026-12-14T07:45:00+03:00',
        lastInspectionId: 'preview-inspection-5',
        followUpNote: 'أُجري فحص أولي وتحتاج الخلية إلى متابعة.',
        suggestedAction: 'تابع نشاط الخلية في الزيارة القادمة.',
        source: 'illustrative'
    },
    {
        id: 'preview-alert-3',
        apiaryId: 'preview-apiary-nakheel',
        hiveId: 'preview-hive-303',
        apiary: 'منحل النخيل',
        hive: 'خلية ٣٠٣',
        title: 'تغيّر في النشاط الصوتي',
        detail: 'نمط يستحق المراجعة خلال الزيارة؛ افحص الخلية وقارن الملاحظات السابقة.',
        severity: 'high',
        status: 'new',
        createdAt: '2026-12-13T16:10:00+03:00',
        suggestedAction: 'افحص الخلية وسجّل الملاحظات الميدانية.',
        source: 'illustrative'
    },
    {
        id: 'preview-alert-4',
        apiaryId: 'preview-apiary-al-safa',
        hiveId: 'preview-hive-101',
        apiary: 'منحل الصفا',
        hive: 'خلية ١٠١',
        title: 'مراجعة مخزون الغذاء',
        detail: 'اكتملت المتابعة بعد فحص الخلية وإضافة إطار غذائي.',
        severity: 'medium',
        status: 'resolved',
        createdAt: '2026-12-12T11:30:00+03:00',
        lastInspectionId: 'preview-inspection-1',
        followUpNote: 'تمت إضافة إطار غذائي وتوثيق النتيجة.',
        suggestedAction: 'استمر في الفحص الدوري.',
        source: 'illustrative'
    },
    {
        id: 'preview-alert-5',
        apiaryId: 'preview-apiary-nakheel',
        hiveId: 'preview-hive-301',
        apiary: 'منحل النخيل',
        hive: 'خلية ٣٠١',
        title: 'تغيّر في نمط النشاط',
        detail: 'أُجريت زيارة متابعة وسُجل استقرار حالة الخلية.',
        severity: 'low',
        status: 'resolved',
        createdAt: '2026-12-11T09:05:00+03:00',
        lastInspectionId: 'preview-inspection-2',
        followUpNote: 'استقرت الحالة بعد الفحص.',
        suggestedAction: 'لا يلزم إجراء إضافي حاليًا.',
        source: 'illustrative'
    }
];

// Original sample inspections.
const basePreviewInspections = [
    {
        id: 'preview-inspection-1',
        apiaryId: 'preview-apiary-al-safa',
        hiveId: 'preview-hive-101',
        alertId: 'preview-alert-4',
        apiary: 'منحل الصفا',
        hive: 'خلية ١٠١',
        date: '2026-12-12',
        inspector: 'النحّال',
        reason: 'مراجعة مخزون الغذاء',
        action: 'إضافة إطار غذائي',
        notes: 'حالة الخلية مستقرة بعد الفحص.',
        cellStatus: 'healthy',
        result: 'مستقرة',
        followUpStatus: 'resolved'
    },
    {
        id: 'preview-inspection-2',
        apiaryId: 'preview-apiary-nakheel',
        hiveId: 'preview-hive-301',
        alertId: 'preview-alert-5',
        apiary: 'منحل النخيل',
        hive: 'خلية ٣٠١',
        date: '2026-12-11',
        inspector: 'النحّال',
        reason: 'متابعة حالة الخلية',
        action: 'تنظيف مدخل الخلية وتحديد موعد متابعة',
        notes: 'لم تظهر ملاحظات إضافية في الزيارة.',
        cellStatus: 'healthy',
        result: 'مستقرة',
        followUpStatus: 'resolved'
    },
    {
        id: 'preview-inspection-3',
        apiaryId: 'preview-apiary-bani-hasan',
        hiveId: 'preview-hive-202',
        apiary: 'منحل الوادي',
        hive: 'خلية ٢٠٢',
        date: '2026-12-10',
        inspector: 'النحّال',
        reason: 'فحص دوري',
        action: 'تبديل إطار شمع',
        notes: 'نشاط طبيعي ومخزون مناسب.',
        cellStatus: 'healthy',
        result: 'مستقرة',
        followUpStatus: 'resolved'
    },
    {
        id: 'preview-inspection-4',
        apiaryId: 'preview-apiary-al-safa',
        hiveId: 'preview-hive-103',
        apiary: 'منحل الصفا',
        hive: 'خلية ١٠٣',
        date: '2026-12-09',
        inspector: 'النحّال',
        reason: 'فحص دوري',
        action: 'تنظيف محيط الخلية',
        notes: 'لم تظهر حاجة إلى إجراء إضافي.',
        cellStatus: 'healthy',
        result: 'مستقرة',
        followUpStatus: 'resolved'
    },
    {
        id: 'preview-inspection-5',
        apiaryId: 'preview-apiary-bani-hasan',
        hiveId: 'preview-hive-201',
        alertId: 'preview-alert-2',
        apiary: 'منحل الوادي',
        hive: 'خلية ٢٠١',
        date: '2026-12-14',
        inspector: 'النحّال',
        reason: 'تغيّر في أصوات الخلية',
        action: 'فحص الخلية وتحديد موعد للمتابعة',
        notes: 'تحتاج الحالة إلى فحص لاحق قبل إغلاق التنبيه.',
        cellStatus: 'warning',
        result: 'تحتاج متابعة',
        followUpStatus: 'in_progress'
    },
    {
        id: 'preview-inspection-6',
        apiaryId: 'preview-apiary-nakheel',
        hiveId: 'preview-hive-302',
        apiary: 'منحل النخيل',
        hive: 'خلية ٣٠٢',
        date: '2026-12-08',
        inspector: 'النحّال',
        reason: 'فحص دوري',
        action: 'تسجيل الملاحظات ومتابعة الخلية في الموعد القادم',
        notes: 'الخلية مستقرة.',
        cellStatus: 'healthy',
        result: 'مستقرة',
        followUpStatus: 'resolved'
    }
];

// Link the three older sample inspections to closed sample alerts.
const legacyAlertIds = {
    'preview-inspection-3': 'preview-alert-6',
    'preview-inspection-4': 'preview-alert-7',
    'preview-inspection-6': 'preview-alert-8'
};

export const previewInspections = basePreviewInspections.map(record =>
    legacyAlertIds[record.id]
        ? {
            ...record,
            alertId: legacyAlertIds[record.id]
        }
        : record
);

// All sample inspections now have linked alerts.
export const previewAlerts = [
    ...basePreviewAlerts,

    ...previewInspections
        .filter(record => legacyAlertIds[record.id])
        .map(record => ({
            id: record.alertId,
            apiaryId: record.apiaryId,
            hiveId: record.hiveId,
            apiary: record.apiary,
            hive: record.hive,
            title: 'رُصد صوت غير طبيعي',
            detail: 'تنبيه تجريبي مغلق مرتبط بفحص محفوظ.',
            severity: 'low',
            status: 'resolved',
            followUpStatus: 'resolved',
            createdAt: `${record.date}T08:00:00+03:00`,
            lastInspectionId: record.id,
            followUpNote: record.action,
            source: 'illustrative'
        }))
];
