
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
import admin from 'firebase-admin';
const serviceAccount = require("../service-account.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const PRODUCTS = [
    {
        id: 1,
        name: 'Organic Green Tea',
        description: 'Premium matcha blend for focus and calm.',
        price: 1960,
        image: 'https://images.unsplash.com/photo-1627435601361-ec2548b9d073?auto=format&fit=crop&q=80&w=600'
    },
    {
        id: 2,
        name: 'Eco Yoga Mat',
        description: 'Non-slip natural rubber mat. Earthy tones.',
        price: 6800,
        image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=600'
    },
    {
        id: 3,
        name: 'Vegan Protein Powder',
        description: 'Pea and rice blend. Chocolate flavor.',
        price: 3600,
        image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=600'
    },
    {
        id: 4,
        name: 'Meditation Cushion',
        description: 'Buckwheat hull filling for perfect posture.',
        price: 3040,
        image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=600'
    },
    {
        id: 5,
        name: 'Ayurvedic Spice Blend',
        description: 'Healing spices for digestion and immunity.',
        price: 1440,
        image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&q=80&w=600'
    },
    {
        id: 6,
        name: 'Cork Yoga Block',
        description: 'Sustainable cork block for stability.',
        price: 1760,
        image: 'https://images.unsplash.com/photo-1599447421405-0e5a10c005fa?auto=format&fit=crop&q=80&w=600'
    }
];

const SERVICES = [
    { id: 1, name: 'Private Yoga Session', duration: '60 min', price: 4800 },
    { id: 2, name: 'Nutrition Consultation', duration: '45 min', price: 3600 },
    { id: 3, name: 'Meditation Guidance', duration: '30 min', price: 2400 },
];

const SLOTS = [
    { id: 1, day: 'Mon, Oct 23', times: ['10:00 AM', '2:00 PM', '4:00 PM'] },
    { id: 2, day: 'Tue, Oct 24', times: ['09:00 AM', '11:00 AM', '3:00 PM'] },
    { id: 3, day: 'Wed, Oct 25', times: ['10:00 AM', '5:00 PM'] },
];

async function seed() {
    try {
        console.log("Seeding products...");
        const productBatch = db.batch();
        for (const product of PRODUCTS) {
            const docRef = db.collection('products').doc(); // Auto-ID
            productBatch.set(docRef, product);
        }
        await productBatch.commit();
        console.log("Products seeded!");

        console.log("Seeding services...");
        const serviceBatch = db.batch();
        for (const service of SERVICES) {
            const docRef = db.collection('services').doc(); // Auto-ID
            serviceBatch.set(docRef, service);
        }
        await serviceBatch.commit();
        console.log("Services seeded!");

        console.log("Seeding availability...");
        const slotsBatch = db.batch();
        for (const slot of SLOTS) {
            const docRef = db.collection('availability').doc(); // Auto-ID
            slotsBatch.set(docRef, slot);
        }
        await slotsBatch.commit();
        console.log("Availability seeded!");


        console.log("Done!");
    } catch (error) {
        console.error("Error seeding database:", error);
    }
}

seed();
