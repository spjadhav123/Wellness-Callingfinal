import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { currentUser, loading } = useAuth();

    // Show loading state while checking authentication
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '80vh'
            }}>
                <div style={{
                    fontSize: '1.2rem',
                    color: 'var(--color-text-muted)'
                }}>
                    Loading...
                </div>
            </div>
        );
    }

    // If no user is logged in, redirect to login page
    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // If user is logged in, render the protected component
    return children;
}
