
import { useState, useRef } from 'react';
import { AppDataContext } from './appDataContext.js';
import { useAuth } from './authContext.js';

import {
    isValidData,
    withCurrentNames,
    effectiveHiveStatus
} from '../data/workspaceData.js';

import {
    previewApiaries,
    previewAlerts,
    previewInspections
} from '../data/previewData.js';

// Get the storage key for each user.
function getStorageKey(uid) {
    return `taneen-data-${uid}`;
}

// Create sample data for new accounts.
function getInitialData() {
    return structuredClone({
        apiaries: previewApiaries,
        alerts: previewAlerts,
        inspections: previewInspections
    });
}

// Read saved data when the account is opened.
function loadData(uid) {
    if (!uid) return { data: null, error: false };

    try {
        const savedData = localStorage.getItem(getStorageKey(uid));

        const data = savedData
            ? JSON.parse(savedData)
            : getInitialData();

        if (!isValidData(data)) {
            throw new Error('Invalid saved data');
        }

        return { data, error: false };

    } catch {
        return { data: null, error: true };
    }
}

export function AppDataProvider({ children }) {
    const { user } = useAuth();
    const uid = user?.uid || null;

    // Reset the workspace when the signed-in account changes.
    return (
        <AccountDataProvider key={uid || 'guest'} uid={uid}>
            {children}
        </AccountDataProvider>
    );
}

function AccountDataProvider({ uid, children }) {
    const [store, setStore] = useState(() => loadData(uid));
    const storeRef = useRef(store);

    // Save changes before updating the displayed data.
    function updateWorkspace(updater) {
        const current = storeRef.current;

        if (!uid || !current.data || current.error) return;

        try {
            const data = updater(current.data);

            if (!isValidData(data)) {
                throw new Error('Invalid workspace data');
            }

            localStorage.setItem(
                getStorageKey(uid),
                JSON.stringify(data)
            );

            const next = { data, error: false };

            storeRef.current = next;
            setStore(next);

        } catch {
            const next = { ...current, error: true };

            storeRef.current = next;
            setStore(next);
        }
    }

    // Update a selected data list.
    function updateData(field, next) {
        updateWorkspace(old => ({
            ...old,
            [field]: typeof next === 'function'
                ? next(old[field])
                : next
        }));
    }

    function setApiaries(next) {
        updateData('apiaries', next);
    }

    function setAlerts(next) {
        updateData('alerts', next);
    }

    function setInspections(next) {
        updateData('inspections', next);
    }

    const data = store.data;

    // Show current hive status and record names.
    const apiaries = (data?.apiaries || []).map(apiary => ({
        ...apiary,
        hives: apiary.hives.map(hive => ({
            ...hive,
            status: effectiveHiveStatus(
                hive,
                data?.alerts || []
            )
        }))
    }));

    // Share data with workspace pages.
    const value = {
        apiaries,
        alerts: withCurrentNames(
            data?.alerts || [],
            apiaries
        ),
        inspections: withCurrentNames(
            data?.inspections || [],
            apiaries
        ),
        dataLoading: false,
        dataLoadError: store.error,
        setApiaries,
        setAlerts,
        setInspections,
        updateWorkspace
    };

    return (
        <AppDataContext.Provider value={value}>
            {children}
        </AppDataContext.Provider>
    );
}
