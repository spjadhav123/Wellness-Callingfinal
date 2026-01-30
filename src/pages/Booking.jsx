import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Calendar, CheckCircle, Clock, User, CreditCard } from 'lucide-react';

export default function Booking() {
    const { currentUser } = useAuth();
    const [services, setServices] = useState([]);
    const [availability, setAvailability] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedService, setSelectedService] = useState(null);
    const [selectedSlot, setSelectedSlot] = useState(null); // { day, time }
    const [isBooked, setIsBooked] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const serviceSnap = await getDocs(collection(db, 'services'));
                const availabilitySnap = await getDocs(collection(db, 'availability'));

                setServices(serviceSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                setAvailability(availabilitySnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (error) {
                console.error("Error fetching booking data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleBook = async () => {
        if (!currentUser) {
            alert("Please log in to book a session.");
            return;
        }

        if (selectedService && selectedSlot) {
            setIsProcessing(true);
            try {
                // Record transaction
                await addDoc(collection(db, 'transactions'), {
                    userId: currentUser.uid,
                    userEmail: currentUser.email,
                    items: [{
                        id: selectedService.id,
                        name: selectedService.name,
                        price: selectedService.price,
                        quantity: 1,
                        slot: `${selectedSlot.day} at ${selectedSlot.time}`
                    }],
                    total: selectedService.price,
                    type: 'service_booking',
                    createdAt: new Date().toISOString()
                });

                setIsBooked(true);
            } catch (error) {
                console.error("Booking error:", error);
                alert("Failed to book session.");
            } finally {
                setIsProcessing(false);
            }
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                <p>Preparing the calendar...</p>
            </div>
        );
    }

    if (isBooked) {
        return (
            <div className="container animate-fade-in" style={{ padding: 'var(--space-2xl) var(--space-md)', textAlign: 'center' }}>
                <div style={{ color: 'var(--color-success)', marginBottom: 'var(--space-md)' }}>
                    <CheckCircle size={64} />
                </div>
                <h1 style={{ marginBottom: 'var(--space-sm)' }}>Booking Confirmed!</h1>
                <p className="text-muted" style={{ marginBottom: 'var(--space-lg)' }}>
                    You're all set for <strong>{selectedService.name}</strong> on <strong>{selectedSlot.day} at {selectedSlot.time}</strong>.
                    A payment record has been generated.
                </p>
                <button
                    onClick={() => { setIsBooked(false); setSelectedService(null); setSelectedSlot(null); }}
                    className="btn btn-primary"
                >
                    Book Another Session
                </button>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ padding: 'var(--space-xl) var(--space-md)' }}>
            <header style={{ marginBottom: 'var(--space-xl)', textAlign: 'center' }}>
                <h1 style={{ marginBottom: 'var(--space-xs)', color: 'var(--color-primary-dark)' }}>Book a Session</h1>
                <p className="text-muted">Take the next step in your wellness journey.</p>
            </header>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-2xl)' }}>

                {/* Left Col: Services */}
                <div>
                    <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User size={20} color="var(--color-primary)" /> Select Service
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                        {services.map(service => (
                            <div
                                key={service.id}
                                onClick={() => setSelectedService(service)}
                                style={{
                                    padding: 'var(--space-md)',
                                    borderRadius: 'var(--radius-md)',
                                    border: `2px solid ${selectedService?.id === service.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    backgroundColor: selectedService?.id === service.id ? 'rgba(124, 144, 130, 0.1)' : 'white',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <span style={{ fontWeight: 600 }}>{service.name}</span>
                                    <span style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>₹{service.price}</span>
                                </div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Clock size={14} /> {service.duration}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Col: Time Slots */}
                <div style={{ opacity: selectedService ? 1 : 0.5, pointerEvents: selectedService ? 'auto' : 'none', transition: 'opacity 0.3s ease' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={20} color="var(--color-primary)" /> Select Time
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {availability.map(slot => (
                            <div key={slot.id}>
                                <h4 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--color-text-muted)' }}>{slot.day}</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {slot.times.map(time => {
                                        const isSelected = selectedSlot?.day === slot.day && selectedSlot?.time === time;
                                        return (
                                            <button
                                                key={time}
                                                onClick={() => setSelectedSlot({ day: slot.day, time })}
                                                style={{
                                                    padding: '8px 16px',
                                                    borderRadius: 'var(--radius-full)',
                                                    border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                                    backgroundColor: isSelected ? 'var(--color-primary)' : 'white',
                                                    color: isSelected ? 'white' : 'var(--color-text-main)',
                                                    fontSize: '0.9rem',
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                {time}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ marginTop: 'var(--space-xl)' }}>
                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', display: 'flex', gap: '8px' }}
                            disabled={!selectedService || !selectedSlot || isProcessing}
                            onClick={handleBook}
                        >
                            <CreditCard size={18} />
                            {isProcessing ? 'Processing Payment...' : `Confirm & Pay ₹${selectedService?.price || 0}`}
                        </button>
                        {(!selectedService || !selectedSlot) && (
                            <p style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                                Please select a service and time.
                            </p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
