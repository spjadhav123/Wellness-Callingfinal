import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import {
    collection,
    addDoc,
    query,
    where,
    onSnapshot,
    deleteDoc,
    doc,
    orderBy
} from 'firebase/firestore';
import { Plus, Trash2, Calendar, Scale } from 'lucide-react';

export default function WeightTracker() {
    const { currentUser } = useAuth();
    const [weights, setWeights] = useState([]);
    const [loading, setLoading] = useState(true);

    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [weight, setWeight] = useState('');
    const [note, setNote] = useState('');

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, 'weight_logs'),
            where('userId', '==', currentUser.uid),
            orderBy('date', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setWeights(snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })));
            setLoading(false);
        });

        return () => unsubscribe();
    }, [currentUser]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!weight || !date || !currentUser) return;

        try {
            await addDoc(collection(db, 'weight_logs'), {
                userId: currentUser.uid,
                userEmail: currentUser.email,
                date,
                weight: parseFloat(weight),
                note,
                createdAt: new Date().toISOString()
            });

            setWeight('');
            setNote('');
        } catch (error) {
            console.error("Error adding weight log:", error);
            alert("Failed to add entry.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this entry?")) return;
        try {
            await deleteDoc(doc(db, 'weight_logs', id));
        } catch (error) {
            console.error("Error deleting log:", error);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Loading tracking data...</div>;

    return (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-xl)' }}>
            {/* Log Form */}
            <div style={{
                backgroundColor: 'white',
                padding: 'var(--space-lg)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--color-border)'
            }}>
                <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={20} color="var(--color-primary)" /> Log Progress
                </h3>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Date</label>
                        <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Weight (kg)</label>
                        <input
                            type="number"
                            step="0.1"
                            required
                            placeholder="e.g. 65.0"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Note (Optional)</label>
                        <input
                            type="text"
                            placeholder="How do you feel?"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-xs)', padding: '14px' }}>
                        Add Entry
                    </button>
                </form>
            </div>

            {/* History List */}
            <div>
                <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Scale size={20} color="var(--color-primary)" /> Progress History
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    {weights.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', backgroundColor: '#f9f9f9', borderRadius: 'var(--radius-md)' }}>
                            <p className="text-muted">No logs yet. Start your journey today!</p>
                        </div>
                    ) : (
                        weights.map((entry) => (
                            <div key={entry.id} className="animate-fade-in" style={{
                                backgroundColor: 'white',
                                padding: 'var(--space-md)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                boxShadow: 'var(--shadow-sm)',
                                borderLeft: '4px solid var(--color-primary)'
                            }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--color-primary-dark)' }}>{entry.weight} kg</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                                        <Calendar size={14} />
                                        {new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                                    </div>
                                    {entry.note && <div style={{ fontSize: '0.9rem', marginTop: '8px', fontStyle: 'italic', color: '#555' }}>"{entry.note}"</div>}
                                </div>
                                <button
                                    onClick={() => handleDelete(entry.id)}
                                    style={{ color: 'var(--color-error)', backgroundColor: '#fee', border: 'none', borderRadius: 'var(--radius-sm)', padding: '8px', cursor: 'pointer' }}
                                    title="Delete entry"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
