import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TrainerRoute({ children }) {
    const { currentUser, isTrainer, loading } = useAuth();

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
                    Verifying trainer access...
                </div>
            </div>
        );
    }

    if (!currentUser || !isTrainer) {
        return <Navigate to="/trainer/auth" replace />;
    }

    return children;
}
