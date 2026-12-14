
import { createBrowserRouter, Link } from 'react-router-dom';

import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import WorkspaceLayout from '../components/layout/WorkspaceLayout';

import {
    LazyPage,
    LandingHero,
    AuthPage,
    DashboardPage,
    ApiariesPage,
    ApiaryDetailPage,
    AlertsPage,
    InspectionsPage,
    ProfilePage
} from './LazyPages';

// Define application routes.
export const router = createBrowserRouter([
    {
        path: '/',
        element: <AppLayout />,

        children: [
            // Public routes
            {
                index: true,
                element: (
                    <LazyPage>
                        <LandingHero />
                    </LazyPage>
                )
            },
            {
                path: 'login',
                element: (
                    <LazyPage>
                        <AuthPage />
                    </LazyPage>
                )
            },
            {
                path: 'register',
                element: (
                    <LazyPage>
                        <AuthPage mode="register" />
                    </LazyPage>
                )
            },

            // Protected routes
            {
                element: <ProtectedRoute />,

                children: [
                    {
                        element: <WorkspaceLayout />,

                        children: [
                            {
                                path: 'dashboard',
                                element: (
                                    <LazyPage>
                                        <DashboardPage />
                                    </LazyPage>
                                )
                            },
                            {
                                path: 'apiaries',
                                element: (
                                    <LazyPage>
                                        <ApiariesPage />
                                    </LazyPage>
                                )
                            },
                            {
                                path: 'apiaries/:apiaryId',
                                element: (
                                    <LazyPage>
                                        <ApiaryDetailPage />
                                    </LazyPage>
                                )
                            },
                            {
                                path: 'alerts',
                                element: (
                                    <LazyPage>
                                        <AlertsPage />
                                    </LazyPage>
                                )
                            },
                            {
                                path: 'inspections',
                                element: (
                                    <LazyPage>
                                        <InspectionsPage />
                                    </LazyPage>
                                )
                            },
                            {
                                path: 'profile',
                                element: (
                                    <LazyPage>
                                        <ProfilePage />
                                    </LazyPage>
                                )
                            }
                        ]
                    }
                ]
            },

            // Page not found
            {
                path: '*',
                element: (
                    <main className="not-found" dir="rtl">
                        <h1>الصفحة غير موجودة</h1>
                        <Link to="/">
                            العودة للرئيسية
                        </Link>
                    </main>
                )
            }
        ]
    }
]) ;
