"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clipboard, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import Link from "next/link";

type Plan = {
  id: string;
  planName: string;
  price: number;
  planLengthMonths: number;
  description: string;
  features: string[];
};

export default function PlansListPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(collection(db, "plans"), (snapshot) => {
      const plansData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Plan));
      setPlans(plansData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching plans: ", error);
      toast({ title: "Error", description: "Could not fetch plans.", variant: "destructive" });
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleCopyLink = (planId: string) => {
    const url = `${window.location.origin}/subscribe/${planId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(planId);
    toast({ title: "Link Copied!", description: "Subscription link is ready to be shared." });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold tracking-tighter">Subscription Plans</h1>
            <p className="text-muted-foreground">
            Manage and share your available subscription plans.
            </p>
        </div>
        <Link href="/dashboard/plans/create">
            <Button className="neon-glow-hover">Create New Plan</Button>
        </Link>
      </header>
      
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
                <Card key={i} className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-4 w-1/4" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <div className="flex justify-end pt-4">
                            <Skeleton className="h-10 w-28" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      ) : plans.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <Card key={plan.id} className="bg-card/50 backdrop-blur-sm flex flex-col">
              <CardHeader>
                <CardTitle>{plan.planName}</CardTitle>
                <CardDescription>${plan.price} / {plan.planLengthMonths} month(s)</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex justify-end">
                    <Button variant="outline" onClick={() => handleCopyLink(plan.id)} className="neon-glow-hover">
                        {copiedId === plan.id ? <Check className="mr-2 h-4 w-4" /> : <Clipboard className="mr-2 h-4 w-4" />}
                        Get Link
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold">No Plans Found</h2>
            <p className="text-muted-foreground mt-2">Get started by creating a new subscription plan.</p>
            <Link href="/dashboard/plans/create" className="mt-4 inline-block">
                <Button>Create Plan</Button>
            </Link>
        </div>
      )}
    </div>
  );
}
