import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, ShoppingBag, Calendar, Activity, User, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { cartCount, toggleCart } = useCart();
    const { currentUser, isTrainer, logout } = useAuth();

    const isActive = (path) => location.pathname === path;

    const linkStyle = (path) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-xs)',
        textDecoration: 'none',
        color: isActive(path) ? 'var(--color-primary)' : 'var(--color-text-light)',
        fontWeight: isActive(path) ? 600 : 400,
        transition: 'color 0.2s ease',
        fontSize: '0.95rem',
        background: 'none',
        border: 'none',
        padding: 0,
    });

    const handleLogout = async () => {
        try {
            await logout();
            navigate(isTrainer ? '/trainer/auth' : '/login');
        } catch (error) {
            console.error('Failed to logout:', error);
        }
    };

    return (
        <nav style={{
            padding: 'var(--space-md) 0',
            borderBottom: '1px solid var(--color-border)',
            backgroundColor: 'rgba(255,255,255,0.8)',
            backdropFilter: 'blur(10px)',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div className="container flex" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" className="flex" style={{ alignItems: 'center', gap: 'var(--space-xs)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '1.5rem', letterSpacing: '-0.5px' }}>
                    <Leaf size={24} />
                    <span>Wellness Calling</span>
                </Link>

                <div className="flex" style={{ gap: 'var(--space-lg)', alignItems: 'center' }}>
                    <Link to="/" style={linkStyle('/')}>Home</Link>
                    <Link to="/dashboard" style={linkStyle('/dashboard')}>
                        <Activity size={18} /> My Journey
                    </Link>
                    <Link to="/booking" style={linkStyle('/booking')}>
                        <Calendar size={18} /> Book Class
                    </Link>
                    <button onClick={toggleCart} style={{ ...linkStyle('/shop'), cursor: 'pointer', position: 'relative' }}>
                        <ShoppingBag size={18} />
                        Shop
                        {cartCount > 0 && (
                            <span style={{
                                position: 'absolute',
                                top: '-8px',
                                right: '-12px',
                                backgroundColor: 'var(--color-accent)',
                                color: 'white',
                                fontSize: '0.7rem',
                                borderRadius: '50%',
                                width: '18px',
                                height: '18px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 600
                            }}>
                                {cartCount}
                            </span>
                        )}
                    </button>

                    {currentUser ? (
                        <div className="flex" style={{ gap: 'var(--space-md)' }}>
                            {isTrainer && (
                                <Link to="/trainer/dashboard" style={linkStyle('/trainer/dashboard')}>
                                    Trainer Dashboard
                                </Link>
                            )}
                            <button
                                onClick={handleLogout}
                                className="btn btn-primary"
                                style={{
                                    padding: '0.5rem 1.2rem',
                                    fontSize: '0.9rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    cursor: 'pointer'
                                }}
                            >
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex" style={{ gap: 'var(--space-md)' }}>
                            <Link to="/trainer/auth" style={{ ...linkStyle('/trainer/auth'), fontSize: '0.85rem' }}>
                                Trainer Portal
                            </Link>
                            <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <User size={16} /> Connect
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
