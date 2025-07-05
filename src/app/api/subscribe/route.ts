import { NextResponse } from 'next/server';
import { addDoc, collection, doc, getDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface SubscribeRequest {
  planId: string;
  paymentMethod: string;
  user: {
    uid: string;
    displayName: string | null;
    email: string | null;
  };
}

export async function POST(request: Request) {
  try {
    const body: SubscribeRequest = await request.json();
    const { planId, paymentMethod, user } = body;

    if (!planId || !paymentMethod || !user || !user.uid) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    if (!db) {
      return NextResponse.json({ error: 'Firebase not configured on the server.' }, { status: 500 });
    }

    const planRef = doc(db, "plans", planId);
    const planSnap = await getDoc(planRef);

    if (!planSnap.exists()) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }
    const plan = planSnap.data();

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + plan.planLengthMonths);

    const subscriptionData = {
      userId: user.uid,
      user: user.displayName,
      email: user.email,
      planId: planId,
      plan: plan.planName,
      status: "Active",
      price: plan.price,
      startDate: Timestamp.fromDate(startDate),
      endDate: Timestamp.fromDate(endDate),
      paymentMethod: paymentMethod,
      createdAt: serverTimestamp(),
    };

    const newSubscriptionRef = await addDoc(collection(db, "subscriptions"), subscriptionData);
    
    const webhookUrl = process.env.REPLIT_BOT_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'NEW_SUBSCRIPTION',
            subscription: {
              id: newSubscriptionRef.id,
              ...subscriptionData,
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString(),
              createdAt: startDate.toISOString(),
            }
          }),
        });
      } catch (webhookError) {
        console.error('Failed to call bot webhook:', webhookError);
      }
    } else {
        console.warn('REPLIT_BOT_WEBHOOK_URL is not set. Skipping bot notification.');
    }

    return NextResponse.json({ success: true, subscriptionId: newSubscriptionRef.id });

  } catch (error) {
    console.error('Subscription creation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
