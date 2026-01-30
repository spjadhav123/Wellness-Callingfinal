import { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy
} from 'firebase/firestore';
import { Plus, Edit2, Trash2, Package, Calendar, Save, X, Users, ChevronRight, Scale, CheckCircle, IndianRupee, TrendingUp, ShoppingBag, Clock } from 'lucide-react';

export default function TrainerDashboard() {
    const [products, setProducts] = useState([]);
    const [services, setServices] = useState([]);
    const [clients, setClients] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('products');
    const [saveStatus, setSaveStatus] = useState(null); // 'success' or null

    // Client tracking states
    const [selectedClient, setSelectedClient] = useState(null);
    const [clientLogs, setClientLogs] = useState([]);
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Form states
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        image: '',
        duration: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const productSnap = await getDocs(collection(db, 'products'));
            const serviceSnap = await getDocs(collection(db, 'services'));
            const clientSnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'client')));
            const transSnap = await getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc')));

            setProducts(productSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setServices(serviceSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setClients(clientSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setTransactions(transSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClientLogs = async (clientId) => {
        setLoadingLogs(true);
        try {
            const q = query(
                collection(db, 'weight_logs'),
                where('userId', '==', clientId),
                orderBy('date', 'desc')
            );
            const logSnap = await getDocs(q);
            setClientLogs(logSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
            console.error("Error fetching logs:", error);
        } finally {
            setLoadingLogs(false);
        }
    };

    const handleClientSelect = (client) => {
        setSelectedClient(client);
        fetchClientLogs(client.id);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name || '',
            description: item.description || '',
            price: item.price || '',
            image: item.image || '',
            duration: item.duration || ''
        });
        // Scroll form into view on mobile
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const collectionName = activeTab;
        const data = { ...formData, price: Number(formData.price) };

        // Remove properties that don't belong to the type
        if (activeTab === 'products') delete data.duration;
        if (activeTab === 'services') delete data.image;

        try {
            if (editingItem) {
                await updateDoc(doc(db, collectionName, editingItem.id), data);
            } else {
                await addDoc(collection(db, collectionName), data);
            }
            await fetchData();
            setSaveStatus('success');
            setTimeout(() => setSaveStatus(null), 3000);

            setEditingItem(null);
            setFormData({ name: '', description: '', price: '', image: '', duration: '' });
        } catch (error) {
            console.error("Error saving:", error);
            alert("Error saving changes. Please check your connection.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this item? This action cannot be undone.")) return;
        try {
            await deleteDoc(doc(db, activeTab, id));
            fetchData();
        } catch (error) {
            console.error("Error deleting:", error);
        }
    };

    const totalRevenue = transactions.reduce((sum, t) => sum + (t.total || 0), 0);

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading dashboard...</div>;

    return (
        <div className="container animate-fade-in" style={{ padding: 'var(--space-xl) var(--space-md)' }}>
            <header style={{ marginBottom: 'var(--space-xl)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ color: 'var(--color-primary-dark)', fontSize: '2.5rem' }}>Trainer Dashboard</h1>
                    <p className="text-muted" style={{ fontSize: '1.1rem' }}>Manage your wellness products, fees, and track client progress.</p>
                </div>
                {['products', 'services'].includes(activeTab) && !editingItem && (
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setEditingItem(null);
                            setFormData({ name: '', description: '', price: '', image: '', duration: '' });
                        }}
                    >
                        <Plus size={18} style={{ marginRight: '8px' }} />
                        Add New {activeTab === 'products' ? 'Product' : 'Service'}
                    </button>
                )}
            </header>

            <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
                <button
                    onClick={() => { setActiveTab('products'); setEditingItem(null); }}
                    style={{
                        padding: '12px 24px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        backgroundColor: activeTab === 'products' ? 'var(--color-primary)' : '#eee',
                        color: activeTab === 'products' ? 'white' : 'inherit',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <Package size={18} /> Products
                </button>
                <button
                    onClick={() => { setActiveTab('services'); setEditingItem(null); }}
                    style={{
                        padding: '12px 24px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        backgroundColor: activeTab === 'services' ? 'var(--color-primary)' : '#eee',
                        color: activeTab === 'services' ? 'white' : 'inherit',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <Calendar size={18} /> Services & Fees
                </button>
                <button
                    onClick={() => {
                        setActiveTab('clients');
                        setSelectedClient(null);
                        setEditingItem(null);
                    }}
                    style={{
                        padding: '12px 24px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        backgroundColor: activeTab === 'clients' ? 'var(--color-primary)' : '#eee',
                        color: activeTab === 'clients' ? 'white' : 'inherit',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <Users size={18} /> Clients
                </button>
                <button
                    onClick={() => {
                        setActiveTab('revenue');
                        setEditingItem(null);
                    }}
                    style={{
                        padding: '12px 24px',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        backgroundColor: activeTab === 'revenue' ? 'var(--color-accent)' : '#eee',
                        color: activeTab === 'revenue' ? 'white' : 'inherit',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <IndianRupee size={18} /> Revenue & Billing
                </button>
            </div>

            {activeTab === 'clients' ? (
                <div className="grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 1.5fr', gap: 'var(--space-xl)' }}>
                    {/* Client List */}
                    <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', padding: 'var(--space-md)' }}>
                        <h3 style={{ marginBottom: 'var(--space-md)' }}>Registered Clients</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {clients.length === 0 ? (
                                <p className="text-muted">No clients found.</p>
                            ) : (
                                clients.map(client => (
                                    <div
                                        key={client.id}
                                        onClick={() => handleClientSelect(client)}
                                        style={{
                                            padding: '12px 16px',
                                            borderRadius: 'var(--radius-md)',
                                            border: `1px solid ${selectedClient?.id === client.id ? 'var(--color-primary)' : '#eee'}`,
                                            backgroundColor: selectedClient?.id === client.id ? 'rgba(124, 144, 130, 0.05)' : 'transparent',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 600 }}>{client.email}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Joined: {new Date(client.createdAt).toLocaleDateString()}</div>
                                        </div>
                                        <ChevronRight size={16} color={selectedClient?.id === client.id ? 'var(--color-primary)' : '#ccc'} />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Progress Detail */}
                    <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', padding: 'var(--space-md)' }}>
                        {selectedClient ? (
                            <div>
                                <h3 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Scale size={24} color="var(--color-primary)" />
                                    Progress for {selectedClient.email}
                                </h3>

                                {loadingLogs ? (
                                    <p>Loading logs...</p>
                                ) : clientLogs.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', backgroundColor: '#f9f9f9', borderRadius: 'var(--radius-md)' }}>
                                        <p className="text-muted">This client hasn't logged any progress yet.</p>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {clientLogs.map(log => (
                                            <div key={log.id} style={{
                                                padding: '12px 16px',
                                                borderLeft: '4px solid var(--color-primary)',
                                                backgroundColor: '#fdfdfd',
                                                borderRadius: '4px',
                                                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{log.weight} kg</span>
                                                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{log.date}</span>
                                                </div>
                                                {log.note && <div style={{ marginTop: '4px', fontSize: '0.9rem', color: '#666', fontStyle: 'italic' }}>"{log.note}"</div>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={{ height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                <div>
                                    <Users size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                                    <p>Select a client to view their progress history.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : activeTab === 'revenue' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                    {/* Stats Row */}
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-md)' }}>
                        <div style={{ backgroundColor: 'white', padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', borderLeft: '6px solid var(--color-accent)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>TOTAL REVENUE</p>
                                    <h2 style={{ margin: '8px 0', fontSize: '2rem', color: 'var(--color-text-main)' }}>₹{totalRevenue.toLocaleString()}</h2>
                                </div>
                                <div style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                                    <TrendingUp color="var(--color-accent)" size={32} />
                                </div>
                            </div>
                        </div>
                        <div style={{ backgroundColor: 'white', padding: 'var(--space-lg)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', borderLeft: '6px solid var(--color-primary)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>TRANSACTIONS</p>
                                    <h2 style={{ margin: '8px 0', fontSize: '2rem', color: 'var(--color-text-main)' }}>{transactions.length}</h2>
                                </div>
                                <div style={{ backgroundColor: 'rgba(124, 144, 130, 0.1)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                                    <ShoppingBag color="var(--color-primary)" size={32} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transaction List */}
                    <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
                        <div style={{ padding: '20px', backgroundColor: '#f9f9f9', borderBottom: '1px solid #eee' }}>
                            <h3 style={{ margin: 0 }}>Recent Billing Activity</h3>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#fff' }}>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Date</th>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Client</th>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Item(s)</th>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Type</th>
                                        <th style={{ textAlign: 'right', padding: '16px', borderBottom: '1px solid #eee' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map(t => (
                                        <tr key={t.id} style={{ borderTop: '1px solid #f5f5f5' }}>
                                            <td style={{ padding: '16px', fontSize: '0.9rem' }}>
                                                {new Date(t.createdAt).toLocaleDateString()}
                                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.userEmail}</div>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ fontSize: '0.9rem' }}>
                                                    {t.items?.map((item, idx) => (
                                                        <div key={idx} style={{ marginBottom: '4px' }}>
                                                            {item.name} {item.quantity > 1 && `(x${item.quantity})`}
                                                            {item.slot && <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}><Clock size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />{item.slot}</div>}
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    padding: '4px 8px',
                                                    borderRadius: 'var(--radius-full)',
                                                    textTransform: 'uppercase',
                                                    fontWeight: 700,
                                                    backgroundColor: t.type === 'product_purchase' ? '#e0f2fe' : '#fef3c7',
                                                    color: t.type === 'product_purchase' ? '#0369a1' : '#92400e'
                                                }}>
                                                    {t.type?.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px', textAlign: 'right' }}>
                                                <span style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>₹{t.total.toLocaleString()}</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                                No transactions recorded yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid" style={{ gridTemplateColumns: '1fr 400px', gap: 'var(--space-xl)' }}>
                    {/* List View */}
                    <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
                        <div style={{ padding: '20px', backgroundColor: '#f9f9f9', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0 }}>List of {activeTab === 'products' ? 'Products' : 'Services & Fees'}</h3>
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{(activeTab === 'products' ? products : services).length} total items</span>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#fff' }}>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Details</th>
                                        <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #eee' }}>Price</th>
                                        <th style={{ textAlign: 'right', padding: '16px', borderBottom: '1px solid #eee' }}>Manage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(activeTab === 'products' ? products : services).map(item => (
                                        <tr
                                            key={item.id}
                                            style={{
                                                borderTop: '1px solid #f5f5f5',
                                                backgroundColor: editingItem?.id === item.id ? 'rgba(124, 144, 130, 0.08)' : 'transparent',
                                                transition: 'background-color 0.2s'
                                            }}
                                        >
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ fontWeight: 600, color: editingItem?.id === item.id ? 'var(--color-primary-dark)' : 'inherit' }}>{item.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {item.description}
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{ fontWeight: 700, color: 'var(--color-primary-dark)' }}>₹{item.price}</span>
                                            </td>
                                            <td style={{ padding: '16px', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                    <button
                                                        onClick={() => handleEdit(item)}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '4px',
                                                            padding: '6px 12px',
                                                            borderRadius: 'var(--radius-sm)',
                                                            backgroundColor: editingItem?.id === item.id ? 'var(--color-primary)' : '#f0f0f0',
                                                            color: editingItem?.id === item.id ? 'white' : 'var(--color-primary-dark)',
                                                            fontSize: '0.8rem',
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        <Edit2 size={14} /> Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        style={{
                                                            padding: '6px',
                                                            borderRadius: 'var(--radius-sm)',
                                                            backgroundColor: '#fff5f5',
                                                            color: 'var(--color-error)',
                                                            border: '1px solid #ffdada'
                                                        }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {(activeTab === 'products' ? products : services).length === 0 && (
                                        <tr>
                                            <td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                                                No {activeTab} yet. Click add to get started.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Editor View */}
                    <div style={{
                        backgroundColor: 'white',
                        padding: 'var(--space-lg)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-lg)',
                        border: '2px solid var(--color-primary)',
                        alignSelf: 'start',
                        position: 'sticky',
                        top: '20px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                            <h3 style={{ margin: 0, color: 'var(--color-primary-dark)' }}>
                                {editingItem ? 'Edit Details' : `Add New ${activeTab === 'products' ? 'Product' : 'Service'}`}
                            </h3>
                            {editingItem && (
                                <button onClick={() => { setEditingItem(null); setFormData({ name: '', description: '', price: '', image: '', duration: '' }); }} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            )}
                        </div>

                        {saveStatus === 'success' && (
                            <div style={{ backgroundColor: '#ecfdf5', color: '#065f46', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                                <CheckCircle size={18} /> Changes saved successfully!
                            </div>
                        )}

                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Name / Title</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    placeholder="Enter name"
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid #ddd', fontSize: '1rem' }}
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Description</label>
                                <textarea
                                    value={formData.description}
                                    placeholder="Tell clients about this..."
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid #ddd', height: '100px', fontSize: '1rem', resize: 'vertical' }}
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Price (₹)</label>
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 600, color: '#666' }}>₹</span>
                                    <input
                                        type="number"
                                        value={formData.price}
                                        placeholder="0.00"
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        style={{ width: '100%', padding: '12px 12px 12px 30px', borderRadius: 'var(--radius-sm)', border: '1px solid #ddd', fontSize: '1.1rem', fontWeight: 600 }}
                                        required
                                    />
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>Update this price to change what clients see in the {activeTab === 'products' ? 'shop' : 'booking'} portal.</p>
                            </div>
                            {activeTab === 'products' ? (
                                <div>
                                    <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Image URL</label>
                                    <input
                                        type="text"
                                        value={formData.image}
                                        onChange={e => setFormData({ ...formData, image: e.target.value })}
                                        style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid #ddd' }}
                                        placeholder="https://images.unsplash.com/..."
                                    />
                                </div>
                            ) : (
                                <div>
                                    <label style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Duration</label>
                                    <input
                                        type="text"
                                        value={formData.duration}
                                        onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                        style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid #ddd' }}
                                        placeholder="e.g. 60 min"
                                    />
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '14px', borderRadius: 'var(--radius-sm)' }}>
                                    <Save size={18} style={{ marginRight: '8px' }} />
                                    {editingItem ? 'Update Item' : 'Save New Item'}
                                </button>
                                {editingItem && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingItem(null);
                                            setFormData({ name: '', description: '', price: '', image: '', duration: '' });
                                        }}
                                        className="btn"
                                        style={{ backgroundColor: '#f0f0f0', color: '#666', padding: '14px', borderRadius: 'var(--radius-sm)' }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
