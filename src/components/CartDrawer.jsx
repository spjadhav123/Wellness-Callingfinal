import { useState } from 'react';
import { X, Minus, Plus, ShoppingBag, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function CartDrawer() {
    const { cart, isCartOpen, toggleCart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const { currentUser } = useAuth();
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [checkoutSuccess, setCheckoutSuccess] = useState(false);

    const handleCheckout = async () => {
        if (!currentUser) {
            alert("Please log in to complete your purchase.");
            return;
        }

        setIsCheckingOut(true);
        try {
            // Record transaction in Firestore
            await addDoc(collection(db, 'transactions'), {
                userId: currentUser.uid,
                userEmail: currentUser.email,
                items: cart.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                total: cartTotal,
                type: 'product_purchase',
                createdAt: new Date().toISOString()
            });

            setCheckoutSuccess(true);
            clearCart();
            setTimeout(() => {
                setCheckoutSuccess(false);
                toggleCart();
            }, 3000);
        } catch (error) {
            console.error("Checkout error:", error);
            alert("Failed to process checkout. Please try again.");
        } finally {
            setIsCheckingOut(false);
        }
    };

    if (!isCartOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={toggleCart}
                style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.3)',
                    zIndex: 998,
                    backdropFilter: 'blur(2px)'
                }}
            />

            {/* Drawer */}
            <div className="animate-fade-in" style={{
                position: 'fixed',
                top: 0, right: 0, bottom: 0,
                width: '100%', maxWidth: '400px',
                backgroundColor: 'var(--color-bg-card)',
                zIndex: 999,
                boxShadow: '-4px 0 15px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                transform: isCartOpen ? 'translateX(0)' : 'translateX(100%)',
                transition: 'transform 0.3s ease'
            }}>
                {/* Header */}
                <div style={{
                    padding: 'var(--space-md)',
                    borderBottom: '1px solid var(--color-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShoppingBag size={20} /> Your Cart
                    </h2>
                    <button onClick={toggleCart} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', backgroundColor: 'var(--color-bg)' }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-md)' }}>
                    {checkoutSuccess ? (
                        <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }} className="animate-fade-in">
                            <CheckCircle size={64} color="var(--color-success)" style={{ marginBottom: 'var(--space-md)' }} />
                            <h3>Order Confirmed!</h3>
                            <p className="text-muted">Thank you for your purchase. A receipt has been generated for the trainer.</p>
                        </div>
                    ) : cart.length === 0 ? (
                        <div style={{ textAlign: 'center', marginTop: 'var(--space-xl)', color: 'var(--color-text-muted)' }}>
                            <p>Your cart is empty.</p>
                            <button
                                onClick={toggleCart}
                                className="btn btn-outline"
                                style={{ marginTop: 'var(--space-md)' }}
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                    <div style={{
                                        width: '70px', height: '70px',
                                        borderRadius: 'var(--radius-md)',
                                        backgroundColor: '#f1f1f1',
                                        backgroundImage: `url(${item.image})`,
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center'
                                    }} />
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>{item.name}</h4>
                                        <p style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>₹{item.price.toFixed(2)}</p>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-full)' }}>
                                                <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '4px 8px' }}><Minus size={14} /></button>
                                                <span style={{ fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '4px 8px' }}><Plus size={14} /></button>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textDecoration: 'underline' }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {cart.length > 0 && !checkoutSuccess && (
                    <div style={{
                        padding: 'var(--space-md)',
                        borderTop: '1px solid var(--color-border)',
                        backgroundColor: 'var(--color-bg)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-md)', fontWeight: 600, fontSize: '1.2rem' }}>
                            <span>Total</span>
                            <span>₹{cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            onClick={handleCheckout}
                            disabled={isCheckingOut}
                        >
                            {isCheckingOut ? 'Processing...' : 'Checkout & Pay'}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
