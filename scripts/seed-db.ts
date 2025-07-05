
import * as admin from 'firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import serviceAccount from '../serviceAccountKey.json';

// Initialize Firebase Admin SDK
// The type assertion is necessary because the JSON import has a generic type.
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  projectId: serviceAccount.project_id,
});

const db = admin.firestore();

// --- Test Data Definitions ---

const plans = [
  {
    planName: 'Gold Access',
    price: 49.99,
    planLengthMonths: 1,
    description: 'Unlock premium signals and in-depth market analysis. Perfect for active traders.',
    features: ['Daily Trading Signals', 'Weekly Market Analysis', 'Priority Support'],
    createdAt: Timestamp.now(),
  },
  {
    planName: 'Platinum Tier',
    price: 129.99,
    planLengthMonths: 3,
    description: 'Our most popular plan. Get long-term insights and join our exclusive community chat.',
    features: ['All Gold Features', 'Exclusive Community Access', 'Monthly Q&A Session'],
    createdAt: Timestamp.now(),
  },
  {
    planName: 'Diamond Hands',
    price: 499.99,
    planLengthMonths: 12,
    description: 'The ultimate package for serious investors. Includes one-on-one strategy sessions.',
    features: ['All Platinum Features', 'Personalized Portfolio Review', 'Direct Line to Analysts'],
    createdAt: Timestamp.now(),
  },
];

const subscriptions = [
  // Active Subscriptions
  {
    user: 'Alice Johnson', email: 'alice.j@example.com', plan: 'Gold Access', price: 49.99, planId: 'PLACEHOLDER_GOLD', status: 'Active',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 0, 15))), // this month
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() + 1, 15))),
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 0, 15))),
    paymentMethod: 'Stripe / Card',
  },
  {
    user: 'Bob Williams', email: 'bob.w@example.com', plan: 'Platinum Tier', price: 129.99, planId: 'PLACEHOLDER_PLATINUM', status: 'Active',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 1, 10))), // last month
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() + 2, 10))),
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 1, 10))),
    paymentMethod: 'Coinbase',
  },
  {
    user: 'Charlie Brown', email: 'charlie.b@example.com', plan: 'Gold Access', price: 49.99, planId: 'PLACEHOLDER_GOLD', status: 'Active',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 0, 5))), // this month
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() + 1, 5))),
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 0, 5))),
    paymentMethod: 'Bitcoin',
  },
   {
    user: 'Diana Prince', email: 'diana.p@example.com', plan: 'Diamond Hands', price: 499.99, planId: 'PLACEHOLDER_DIAMOND', status: 'Active',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 2, 20))), // two months ago
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() + 10, 20))),
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 2, 20))),
    paymentMethod: 'Stripe / Card',
  },
  
  // Expired Subscriptions
  {
    user: 'Eve Adams', email: 'eve.a@example.com', plan: 'Gold Access', price: 49.99, planId: 'PLACEHOLDER_GOLD', status: 'Expired',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 2, 1))), // started two months ago
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 1, 1))), // ended last month
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 2, 1))),
    paymentMethod: 'Stripe / Card',
  },
  {
    user: 'Frank Miller', email: 'frank.m@example.com', plan: 'Platinum Tier', price: 129.99, planId: 'PLACEHOLDER_PLATINUM', status: 'Expired',
    startDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 4, 25))), // started 4 months ago
    endDate: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 1, 25))), // ended last month
    createdAt: Timestamp.fromDate(new Date(new Date().setMonth(new Date().getMonth() - 4, 25))),
    paymentMethod: 'Coinbase',
  },
];

// --- Seeding Functions ---

async function seedCollection(collectionName: string, data: any[], planIdMap?: Map<string, string>) {
  console.log(`Seeding ${collectionName}...`);
  const collectionRef = db.collection(collectionName);
  
  // Clear existing data
  const snapshot = await collectionRef.get();
  if (snapshot.size > 0) {
    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    console.log(`Cleared ${snapshot.size} existing documents in ${collectionName}.`);
  }


  // Add new data
  if (collectionName === 'subscriptions' && planIdMap) {
    for (const item of data) {
        if (planIdMap.has(item.planId)) {
            item.planId = planIdMap.get(item.planId)!;
        }
        await collectionRef.add(item);
    }
  } else {
    for (const item of data) {
        await collectionRef.add(item);
    }
  }
  console.log(`Added ${data.length} new documents to ${collectionName}.`);
}


async function main() {
  console.log('Starting database seeding...');
  try {
    // Plans must be seeded first to get their generated IDs
    await seedCollection('plans', plans);

    // Get the created plan IDs to link subscriptions
    const plansSnapshot = await db.collection('plans').get();
    const planIdMap = new Map<string, string>();
    plansSnapshot.forEach(doc => {
        const planData = doc.data();
        if (planData.planName === 'Gold Access') planIdMap.set('PLACEHOLDER_GOLD', doc.id);
        if (planData.planName === 'Platinum Tier') planIdMap.set('PLACEHOLDER_PLATINUM', doc.id);
        if (planData.planName === 'Diamond Hands') planIdMap.set('PLACEHOLDER_DIAMOND', doc.id);
    });
    
    // Then seed subscriptions, linking them to the plans
    await seedCollection('subscriptions', subscriptions, planIdMap);

    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
    process.exit(1);
  }
}

main();
