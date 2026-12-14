
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';

export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    // Wait for authentication to finish
    if (loading) {
        return <p role="status">جارٍ التحميل...</p>;
    }

    // Save the requested page
    const from = `${location.pathname}${location.search}${location.hash}`;

    // Redirect users who are not signed in
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from }}
            />
        );
    }

    // Show the protected page
    return <Outlet />;
}
