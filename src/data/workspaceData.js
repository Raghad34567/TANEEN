
// Check the structure of saved workspace data.
function hasValidShape(data) {

    const isRecord = item =>
        item && typeof item.id === 'string';

    return Boolean(
        data &&
        Array.isArray(data.apiaries) &&
        Array.isArray(data.alerts) &&
        Array.isArray(data.inspections) &&

        data.apiaries.every(apiary =>
            isRecord(apiary) &&
            typeof apiary.name === 'string' &&
            typeof apiary.location === 'string' &&
            Array.isArray(apiary.hives) &&

            apiary.hives.every(hive =>
                isRecord(hive) &&
                typeof hive.name === 'string'
            )
        ) &&

        data.alerts.every(isRecord) &&
        data.inspections.every(isRecord)
    );

}

// Every inspection must have a valid linked alert.
export function isValidData(data) {

    if (!hasValidShape(data)) {
        return false;
    }

    return data.inspections.every(record =>

        typeof record.alertId === 'string' &&

        record.alertId.trim() !== '' &&

        data.alerts.some(alert =>

            alert.id === record.alertId &&

            alert.apiaryId === record.apiaryId &&

            alert.hiveId === record.hiveId

        ) &&

        data.apiaries.some(apiary =>

            apiary.id === record.apiaryId &&

            apiary.hives.some(hive =>
                hive.id === record.hiveId
            )

        )

    );

}


// Use current names instead of old names stored in records.
export function withCurrentNames(records, apiaries) {

    return records.map(record => {

        const apiary = apiaries.find(item =>
            item.id === record.apiaryId
        );

        const hive = apiary?.hives.find(item =>
            item.id === record.hiveId
        );

        return {

            ...record,

            apiary: apiary?.name || record.apiary,

            hive: hive?.name || record.hive

        };

    });

}

// Find the most recent inspection.
export function latestInspection(records) {

    return [...records].sort((a, b) =>

        String(b.date).localeCompare(String(a.date))

    )[0];

}

// Automatically determine the hive status.
export function effectiveHiveStatus(
    hive,
    alerts,
    apiaryId
) {

    const hasActiveAlert = alerts.some(alert =>

        alert.hiveId === hive.id &&

        (
            !apiaryId ||
            alert.apiaryId === apiaryId
        ) &&

        alert.status !== 'resolved'

    );

    return hasActiveAlert
        ? 'warning'
        : 'healthy';

}

// Restore alert and hive status after deleting an inspection.
export function afterInspectionDeletion(data, record) {

    const inspections = data.inspections.filter(item =>
        item.id !== record.id
    );

    const alerts = data.alerts.map(alert => {

        if (
            alert.id !== record.alertId ||
            alert.lastInspectionId !== record.id
        ) {
            return alert;
        }

        const previous = latestInspection(

            inspections.filter(item =>
                item.alertId === alert.id
            )

        );

        const status =
            previous?.followUpStatus || 'new';

        return {

            ...alert,

            status,

            followUpStatus: status,

            lastInspectionId: previous?.id || null,

            followUpNote: previous?.action || ''

        };

    });

    const apiaries = data.apiaries.map(apiary => ({

        ...apiary,

        hives: apiary.hives.map(hive => ({

            ...hive,

            status: effectiveHiveStatus(
                hive,
                alerts,
                apiary.id
            )

        }))

    }));

    return {

        ...data,

        apiaries,

        alerts,

        inspections

    };

}
