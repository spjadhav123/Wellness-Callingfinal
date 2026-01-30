export default function Footer() {
    return (
        <footer style={{
            padding: 'var(--space-xl) 0',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            marginTop: 'auto'
        }}>
            <div className="container text-center">
                <h3 style={{ marginBottom: 'var(--space-xs)', color: 'white' }}>Wellness Calling</h3>
                <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>Balance your body, mind, and spirit.</p>
                <div style={{ marginTop: 'var(--space-lg)', fontSize: '0.85rem', opacity: 0.6 }}>
                    &copy; {new Date().getFullYear()} Wellness Calling. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
