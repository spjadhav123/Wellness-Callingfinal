import WeightTracker from '../components/WeightTracker';

export default function Dashboard() {
    return (
        <div className="container animate-fade-in" style={{ padding: 'var(--space-xl) var(--space-md)' }}>
            <header style={{ marginBottom: 'var(--space-xl)' }}>
                <h1 style={{ marginBottom: 'var(--space-xs)', color: 'var(--color-primary-dark)' }}>My Wellness Journey</h1>
                <p className="text-muted">Track your progress and stay consistent.</p>
            </header>

            <WeightTracker />
        </div>
    );
}
