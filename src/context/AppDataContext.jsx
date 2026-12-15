
import {
    useState,
    useRef
} from 'react';

import { AppDataContext } from './appDataContext.js';
import { useAuth } from './authContext.js';

import {
    isValidData,
    withCurrentNames,
    effectiveHiveStatus,
} from '../data/workspaceData.js';

import {
    previewApiaries,
    previewAlerts,
    previewInspections
} from '../data/previewData.js';

// Get a separate storage key for each user.
function getStorageKey(uid) {

    return `taneen-v2-data-${uid}`;

}

// Create sample data for new accounts.
function getInitialData() {

    return structuredClone({

        apiaries: previewApiaries,

        alerts: previewAlerts,

        inspections: previewInspections

    });

}


 // Load saved workspace data or initialize sample data.
function loadData(uid) {
    if (!uid) {
        return {
            data: null,
            error: false
        };
    }

    try {
        const savedData = localStorage.getItem(
            getStorageKey(uid)
        );

        const data = savedData !== null
            ? JSON.parse(savedData)
            : getInitialData();

        if (!isValidData(data)) {
            throw new Error(
                'Invalid workspace data or inspection link'
            );
        }

        return {
            data,
            error: false
        };

    } catch (error) {
        console.error(
            'Taneen: could not load workspace data',
            error.message
        );

        return {
            data: null,
            error: true
        };
    }
}


// Reset the workspace when the signed-in account changes.
export function AppDataProvider({ children }) {

    const { user } = useAuth();

    const uid = user?.uid || null;

    return (

        <AccountDataProvider
            key={uid || 'guest'}
            uid={uid}
        >

            {children}

        </AccountDataProvider>

    );

}

function AccountDataProvider({ uid, children }) {

    const [store, setStore] = useState(() =>
        loadData(uid)
    );

    const storeRef = useRef(store);





function updateWorkspace(updater) {
    const current = storeRef.current;

    if (!uid || !current.data || current.error) {
        return false;
    }

    try {
        const data = updater(current.data);

        if (!isValidData(data)) {
            throw new Error(
                'Every inspection must have a valid linked alert'
            );
        }

        localStorage.setItem(
            getStorageKey(uid),
            JSON.stringify(data)
        );

        const next = {
            data,
            error: false
        };

        storeRef.current = next;
        setStore(next);

        return true;

    } catch (error) {
        console.error(
            'Taneen: workspace update rejected',
            error.message
        );

        const next = {
            ...current,
            error: true
        };

        storeRef.current = next;
        setStore(next);

        return false;
    }
}



    // Update one data list.
    function updateData(field, next) {

        updateWorkspace(old => ({

            ...old,

            [field]:
                typeof next === 'function'
                    ? next(old[field])
                    : next

        }));

    }

    function setApiaries(next) {

        updateData('apiaries', next);

    }


    const data = store.data;

    // Calculate current hive statuses from active alerts.
    const apiaries = (data?.apiaries || []).map(apiary => ({

        ...apiary,

        hives: apiary.hives.map(hive => ({

            ...hive,

            status: effectiveHiveStatus(

                hive,

                data?.alerts || [],

                apiary.id

            )

        }))

    }));

    // Share the workspace data with all pages.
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

        updateWorkspace

    };

    return (

        <AppDataContext.Provider value={value}>

            {children}

        </AppDataContext.Provider>

    );

}
