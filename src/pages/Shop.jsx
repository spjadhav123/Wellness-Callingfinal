import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import ProductCard from '../components/ProductCard';

export default function Shop() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'products'));
                const productsData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setProducts(productsData);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) {
        return (
            <div className="container" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
                <p>Nourishing your selection...</p>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ padding: 'var(--space-xl) var(--space-md)' }}>
            <header style={{ marginBottom: 'var(--space-xl)', textAlign: 'center' }}>
                <h1 style={{ marginBottom: 'var(--space-xs)', color: 'var(--color-primary-dark)' }}>Wellness Store</h1>
                <p className="text-muted">Nourish your body and elevate your practice.</p>
            </header>

            {products.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                    <p className="text-muted">No products available at the moment. Please check back later.</p>
                </div>
            ) : (
                <div className="grid" style={{
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: 'var(--space-lg)'
                }}>
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}
