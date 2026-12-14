
import { lazy, Suspense } from 'react';

// Load pages when needed.
export const LandingHero = lazy(() =>
    import('../features/landing/LandingHero')
);

export const AuthPage = lazy(() =>
    import('../features/auth/AuthPage')
);

export const DashboardPage = lazy(() =>
    import('../features/workspace/DashboardPage')
        .then(module => ({ default: module.DashboardPage }))
);

export const ApiariesPage = lazy(() =>
    import('../features/workspace/ApiariesPage')
        .then(module => ({ default: module.ApiariesPage }))
);

export const ApiaryDetailPage = lazy(() =>
    import('../features/workspace/ApiaryDetailPage')
        .then(module => ({ default: module.ApiaryDetailPage }))
);

export const AlertsPage = lazy(() =>
    import('../features/workspace/AlertsPage')
        .then(module => ({ default: module.AlertsPage }))
);

export const InspectionsPage = lazy(() =>
    import('../features/workspace/InspectionsPage')
        .then(module => ({ default: module.InspectionsPage }))
);

export const ProfilePage = lazy(() =>
    import('../features/workspace/ProfilePage')
        .then(module => ({ default: module.ProfilePage }))
);

// Show a loading message while a page is loading.
export function LazyPage({ children }) {
    return (
        <Suspense
            fallback={
                <div
                    className="workspace-loading"
                    role="status"
                    dir="rtl"
                >
                    جارٍ تحميل الصفحة...
                </div>
            }
        >
            {children}
        </Suspense>
    );
}
