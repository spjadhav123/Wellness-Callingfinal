import { useState, useEffect } from 'react';
import { Mail, Lock, ShieldCheck, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TrainerAuth() {
    const [isSignup, setIsSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, signup, currentUser, isTrainer } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Redirect to trainer dashboard if user is already a trainer
    useEffect(() => {
        if (currentUser && isTrainer) {
            navigate('/trainer/dashboard');
        } else if (currentUser && !isTrainer) {
            setError('You do not have trainer privileges. Please use a trainer account.');
        }
    }, [currentUser, isTrainer, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        if (isSignup && password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setLoading(true);

        try {
            if (isSignup) {
                // Force role as 'trainer' for this specific signup flow
                await signup(email, password, 'trainer');
                navigate('/trainer/dashboard');
            } else {
                await login(email, password);
                // The useEffect will handle the redirect if they are a trainer
                // but we add a small check here just in case
                if (!isTrainer && currentUser) {
                    setError('Access denied. Trainer only area.');
                }
            }
        } catch (err) {
            console.error(err);
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                setError('Invalid email or password.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Email already in use.');
            } else {
                setError('Authentication failed. ' + (err.message || ''));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in" style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-md)'
        }}>
            <div style={{
                backgroundColor: 'white',
                padding: 'var(--space-2xl) var(--space-xl)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                width: '100%',
                maxWidth: '500px',
                textAlign: 'center',
                borderTop: '5px solid var(--color-primary)'
            }}>
                <div style={{
                    display: 'inline-flex',
                    padding: 'var(--space-md)',
                    backgroundColor: 'rgba(124, 144, 130, 0.1)',
                    borderRadius: 'var(--radius-full)',
                    marginBottom: 'var(--space-md)'
                }}>
                    <ShieldCheck size={40} color="var(--color-primary)" />
                </div>

                <h1 style={{ marginBottom: 'var(--space-xs)', fontSize: '2.2rem' }}>
                    Trainer Portal
                </h1>
                <p className="text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                    {isSignup ? 'Create your trainer account' : 'Sign in to manage wellness content'}
                </p>

                {error && <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-md)', fontSize: '0.9rem', padding: 'var(--space-sm)', backgroundColor: '#fee', borderRadius: 'var(--radius-md)', border: '1px solid #ffc9c9' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', textAlign: 'left' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>Trainer Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="trainer@wellness.com"
                                style={{
                                    width: '100%',
                                    padding: '14px 14px 14px 44px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600 }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                style={{
                                    width: '100%',
                                    padding: '14px 14px 14px 44px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: 'var(--space-sm)', width: '100%', padding: '14px', fontSize: '1.1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : (isSignup ? 'Register as Trainer' : 'Enter Portal')}
                        {!loading && (isSignup ? <UserPlus size={18} style={{ marginLeft: '8px' }} /> : <LogIn size={18} style={{ marginLeft: '8px' }} />)}
                    </button>
                </form>

                <div style={{ marginTop: 'var(--space-xl)', paddingTop: 'var(--space-lg)', borderTop: '1px solid #eee' }}>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
                        {isSignup ? "Already have a trainer account?" : "Need to create a trainer account?"}
                    </p>
                    <button
                        onClick={() => {
                            setIsSignup(!isSignup);
                            setError('');
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--color-primary)',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: '1rem',
                            marginTop: '8px',
                            textDecoration: 'underline'
                        }}
                    >
                        {isSignup ? 'Switch to Sign In' : 'Switch to Sign Up'}
                    </button>
                </div>
            </div>
        </div>
    );
}
