import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section style={{
                textAlign: 'center',
                padding: 'var(--space-2xl) var(--space-md)',
                background: 'linear-gradient(to bottom, rgba(124, 144, 130, 0.1), transparent)'
            }}>
                <div className="container">
                    <h1 style={{
                        fontSize: '3.5rem',
                        color: 'var(--color-primary)',
                        marginBottom: 'var(--space-md)',
                        letterSpacing: '-1px'
                    }}>
                        Wellness Calling
                    </h1>
                    <p style={{
                        fontSize: '1.25rem',
                        color: 'var(--color-text-muted)',
                        maxWidth: '600px',
                        margin: '0 auto var(--space-xl)'
                    }}>
                        Your journey to a balanced life starts here. Track your progress, nourish your body, and find your flow.
                    </p>
                    <div className="flex" style={{ justifyContent: 'center', gap: 'var(--space-md)' }}>
                        <Link to="/booking" className="btn btn-primary">Book a Class</Link>
                        <Link to="/shop" className="btn btn-outline">Visit Shop</Link>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="container" style={{ padding: 'var(--space-2xl) var(--space-md)' }}>
                <div className="grid" style={{
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: 'var(--space-xl)'
                }}>
                    <div className="feature-card text-center" style={{ padding: 'var(--space-lg)' }}>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>Holistic Training</h3>
                        <p className="text-muted">Personalized yoga sessions tailored to your body and mind.</p>
                    </div>
                    <div className="feature-card text-center" style={{ padding: 'var(--space-lg)' }}>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>Mindful Nutrition</h3>
                        <p className="text-muted">Curated dietary products to support your wellness journey.</p>
                    </div>
                    <div className="feature-card text-center" style={{ padding: 'var(--space-lg)' }}>
                        <h3 style={{ marginBottom: 'var(--space-sm)' }}>Progress Tracking</h3>
                        <p className="text-muted">Monitor your health metrics and celebrate every milestone.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
