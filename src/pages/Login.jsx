import { useState, useEffect } from 'react';
import { Mail, Lock, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [isSignup, setIsSignup] = useState(false);
    const [isTrainer, setIsTrainer] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, signup, currentUser } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Redirect to home if user is already logged in
    useEffect(() => {
        if (currentUser) {
            navigate('/');
        }
    }, [currentUser, navigate]);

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
                const role = isTrainer ? 'trainer' : 'client';
                await signup(email, password, role);
            } else {
                await login(email, password);
            }
            navigate('/');
        } catch (err) {
            console.error(err);

            if (isSignup) {
                // Signup errors
                if (err.code === 'auth/email-already-in-use') {
                    setError('Email already in use. Please login instead.');
                } else if (err.code === 'auth/invalid-email') {
                    setError('Invalid email format.');
                } else if (err.code === 'auth/weak-password') {
                    setError('Password is too weak. Use at least 6 characters.');
                } else {
                    setError('Failed to create account. ' + (err.message || 'Please try again.'));
                }
            } else {
                // Login errors
                console.log('Login error code:', err.code);
                console.log('Login error message:', err.message);

                if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                    setError('Invalid email or password. Please check your credentials. If you just signed up, try logging out and back in.');
                } else if (err.code === 'auth/invalid-email') {
                    setError('Invalid email format.');
                } else if (err.code === 'auth/too-many-requests') {
                    setError('Too many failed attempts. Please try again later.');
                } else {
                    setError(`Failed to sign in. Error: ${err.code || err.message || 'Please try again.'}`);
                }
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
                boxShadow: 'var(--shadow-lg)',
                width: '100%',
                maxWidth: '450px',
                textAlign: 'center'
            }}>
                <div style={{
                    display: 'inline-flex',
                    padding: 'var(--space-sm)',
                    backgroundColor: 'rgba(124, 144, 130, 0.1)',
                    borderRadius: 'var(--radius-full)',
                    marginBottom: 'var(--space-md)'
                }}>
                    {isTrainer ? <ShieldCheck size={32} color="var(--color-primary)" /> : <User size={32} color="var(--color-primary)" />}
                </div>

                <h1 style={{ marginBottom: 'var(--space-xs)', fontSize: '2rem' }}>
                    {isSignup ? 'Create Account' : 'Welcome Back'}
                </h1>
                <p className="text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                    {isSignup ? 'Join the wellness community' : 'Continue your wellness journey'}
                </p>

                {/* Login/Signup Toggle */}
                <div style={{
                    display: 'flex',
                    backgroundColor: '#f1f1f1',
                    padding: '4px',
                    borderRadius: 'var(--radius-full)',
                    marginBottom: 'var(--space-lg)'
                }}>
                    <button
                        type="button"
                        onClick={() => {
                            setIsSignup(false);
                            setError('');
                        }}
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: !isSignup ? 'white' : 'transparent',
                            boxShadow: !isSignup ? 'var(--shadow-sm)' : 'none',
                            fontWeight: !isSignup ? 600 : 400,
                            color: !isSignup ? 'var(--color-primary-dark)' : 'var(--color-text-muted)',
                            transition: 'all 0.2s ease',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setIsSignup(true);
                            setError('');
                        }}
                        style={{
                            flex: 1,
                            padding: '10px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: isSignup ? 'white' : 'transparent',
                            boxShadow: isSignup ? 'var(--shadow-sm)' : 'none',
                            fontWeight: isSignup ? 600 : 400,
                            color: isSignup ? 'var(--color-primary-dark)' : 'var(--color-text-muted)',
                            transition: 'all 0.2s ease',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        Sign Up
                    </button>
                </div>

                {error && <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-md)', fontSize: '0.9rem', padding: 'var(--space-sm)', backgroundColor: '#fee', borderRadius: 'var(--radius-md)' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', textAlign: 'left' }}>

                    {/* Role Selection - Only show during signup */}
                    {isSignup && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>I am a:</label>
                            <div style={{
                                display: 'flex',
                                backgroundColor: '#f1f1f1',
                                padding: '4px',
                                borderRadius: 'var(--radius-full)'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setIsTrainer(false)}
                                    style={{
                                        flex: 1,
                                        padding: '8px',
                                        borderRadius: 'var(--radius-full)',
                                        backgroundColor: !isTrainer ? 'white' : 'transparent',
                                        boxShadow: !isTrainer ? 'var(--shadow-sm)' : 'none',
                                        fontWeight: !isTrainer ? 600 : 400,
                                        color: !isTrainer ? 'var(--color-primary-dark)' : 'var(--color-text-muted)',
                                        transition: 'all 0.2s ease',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Client
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsTrainer(true)}
                                    style={{
                                        flex: 1,
                                        padding: '8px',
                                        borderRadius: 'var(--radius-full)',
                                        backgroundColor: isTrainer ? 'white' : 'transparent',
                                        boxShadow: isTrainer ? 'var(--shadow-sm)' : 'none',
                                        fontWeight: isTrainer ? 600 : 400,
                                        color: isTrainer ? 'var(--color-primary-dark)' : 'var(--color-text-muted)',
                                        transition: 'all 0.2s ease',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Trainer
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Email Input */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                style={{
                                    width: '100%',
                                    padding: '12px 12px 12px 40px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    fontFamily: 'inherit',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 500 }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={isSignup ? "At least 6 characters" : "••••••••"}
                                style={{
                                    width: '100%',
                                    padding: '12px 12px 12px 40px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    fontFamily: 'inherit',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>
                        {isSignup && (
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                                Minimum 6 characters
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: 'var(--space-sm)', width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Please wait...' : (isSignup ? 'Create Account' : 'Sign In')}
                        {!loading && <ArrowRight size={18} style={{ marginLeft: '8px' }} />}
                    </button>
                </form>
            </div>
        </div>
    );
}
