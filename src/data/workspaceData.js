// Check saved data before using it in the workspace.
export function isValidData(data) {
    const isRecord = item => item && typeof item.id === 'string';
    return Boolean(data && Array.isArray(data.apiaries) &&
        Array.isArray(data.alerts) && Array.isArray(data.inspections) &&
        data.apiaries.every(apiary => isRecord(apiary) &&
            typeof apiary.name === 'string' && typeof apiary.location === 'string' &&
            Array.isArray(apiary.hives) && apiary.hives.every(hive =>
                isRecord(hive) && typeof hive.name === 'string')) &&
        data.alerts.every(isRecord) && data.inspections.every(isRecord));
}

// Use current names instead of old names stored in records.
export function withCurrentNames(records, apiaries) {
    return records.map(record => {
        const apiary = apiaries.find(item => item.id === record.apiaryId);
        const hive = apiary?.hives.find(item => item.id === record.hiveId);
        return {
            ...record,
            apiary: apiary?.name || record.apiary,
            hive: hive?.name || record.hive
        };
    });
}

// Find the most recent inspection by date and insertion order.
export function latestInspection(records) {
    return [...records].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
}

// Keep active alerts visible in the hive status.
export function effectiveHiveStatus(hive, alerts) {
    const active = alerts.filter(alert => alert.hiveId === hive.id && alert.status !== 'resolved');
    if (active.some(alert => alert.severity === 'high' && alert.status !== 'in_progress')) return 'attention';
    if (active.length && hive.status === 'healthy') return 'warning';
    return hive.status;
}

// Restore alert and hive status after deleting an inspection.
export function afterInspectionDeletion(data, record) {
    const inspections = data.inspections.filter(item => item.id !== record.id);
    const alerts = data.alerts.map(alert => {
        if (alert.id !== record.alertId || alert.lastInspectionId !== record.id) return alert;
        const previous = latestInspection(inspections.filter(item => item.alertId === alert.id));
        const status = previous?.followUpStatus || 'new';
        return { ...alert, status, followUpStatus: status,
            lastInspectionId: previous?.id || null, followUpNote: previous?.action || '' };
    });
    const related = data.inspections.filter(item => item.hiveId === record.hiveId && item.apiaryId === record.apiaryId);
    const wasLatest = latestInspection(related)?.id === record.id;
    const previous = latestInspection(inspections.filter(item => item.hiveId === record.hiveId && item.apiaryId === record.apiaryId));
    const apiaries = data.apiaries.map(apiary => apiary.id !== record.apiaryId ? apiary : {
        ...apiary, hives: apiary.hives.map(hive => {
            if (hive.id !== record.hiveId || !wasLatest) return hive;
            const restored = { ...hive, status: previous?.cellStatus || 'warning' };
            return { ...restored, status: effectiveHiveStatus(restored, alerts) };
        })
    });
    return { apiaries, alerts, inspections };
}
