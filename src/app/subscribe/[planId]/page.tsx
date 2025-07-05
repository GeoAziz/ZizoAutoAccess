"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Bitcoin, Wallet, Loader2, AlertTriangle, User, LogIn } from "lucide-react";
import { MetamaskIcon } from "@/components/icons";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/logo";

type Plan = {
  id: string;
  planName: string;
  price: number;
  planLengthMonths: number;
  description: string;
  features: string[];
};

export default function SubscribePage() {
  const { planId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!planId) return;

    const fetchPlan = async () => {
      if (!db) {
        toast({ title: "Database Error", description: "Could not connect to the database.", variant: "destructive" });
        setLoading(false);
        return;
      }
      try {
        const planRef = doc(db, "plans", planId as string);
        const planSnap = await getDoc(planRef);

        if (planSnap.exists()) {
          setPlan({ id: planSnap.id, ...planSnap.data() } as Plan);
        } else {
          toast({ title: "Plan Not Found", description: "This subscription plan does not exist.", variant: "destructive" });
          router.push("/");
        }
      } catch (error) {
        console.error("Error fetching plan:", error);
        toast({ title: "Error", description: "Failed to fetch plan details.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [planId, router]);

  const handlePayment = async (method: string) => {
    if (!user) {
        toast({ title: "Authentication Required", description: "Please sign in to subscribe.", variant: "destructive" });
        return;
    }
    
    setIsProcessing(true);
    toast({ title: "Processing Payment...", description: `Using ${method}. Please wait.` });

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
        if (!plan) throw new Error("Plan not available");
        
        const response = await fetch('/api/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              planId: plan.id,
              paymentMethod: method,
              user: {
                uid: user.uid,
                displayName: user.displayName,
                email: user.email,
              }
            }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Subscription failed on the server.');
        }

        toast({ title: "Payment Successful!", description: "Your subscription is now active." });
        router.push("/subscribe/success");

    } catch (error) {
        console.error("Error creating subscription:", error);
        const errorMessage = error instanceof Error ? error.message : "Could not create your subscription. Please contact support.";
        toast({ title: "Subscription Failed", description: errorMessage, variant: "destructive" });
        setIsProcessing(false);
    }
  };

  if (loading || authLoading) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-accent" />
        </div>
    );
  }

  if (!plan) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4 text-center">
            <Card className="p-8 border-destructive/50">
                <AlertTriangle className="mx-auto h-12 w-12 text-destructive" />
                <h2 className="mt-4 text-2xl font-bold">Plan Not Found</h2>
                <p className="text-muted-foreground mt-2">The requested subscription plan could not be found.</p>
                <Button onClick={() => router.push("/")} className="mt-6">Go to Homepage</Button>
            </Card>
        </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-grid-slate-700/[0.05] bg-grid bg-[bottom_1px_center] p-4">
       <div className="absolute inset-0 bg-[radial-gradient(circle_farthest-side_at_50%_100%,hsl(var(--accent)/0.1),transparent)]"></div>
      <div className="w-full max-w-4xl mx-auto z-10">
        <Card className="bg-card/70 backdrop-blur-xl w-full">
          <div className="grid md:grid-cols-2">
            <div className="p-8 border-r border-border/50">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-12 w-12">
                  <Logo />
                </div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-accent">{plan.planName}</h2>
              </div>
              
              <p className="mt-4 text-4xl font-bold tracking-tighter">${plan.price} / {plan.planLengthMonths} month(s)</p>
              <p className="mt-2 text-muted-foreground">{plan.description}</p>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent/20">
                      <Check className="h-3 w-3 text-accent" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col justify-center p-8">
              {user ? (
                <>
                  <h3 className="text-xl font-semibold">Complete Your Purchase</h3>
                  <p className="text-muted-foreground mt-2">Choose your preferred payment method to get instant access.</p>
                  <div className="mt-6 space-y-4">
                    <Button size="lg" className="w-full justify-start gap-3 neon-glow-hover" onClick={() => handlePayment("Stripe / Card")} disabled={isProcessing}>
                      {isProcessing ? <Loader2 className="animate-spin" /> : <Wallet className="h-6 w-6 text-indigo-400" />}
                      Pay with Card
                    </Button>
                    <Button size="lg" variant="secondary" className="w-full justify-start gap-3 neon-glow-hover" onClick={() => handlePayment("Coinbase")} disabled={isProcessing}>
                       {isProcessing ? <Loader2 className="animate-spin" /> : <MetamaskIcon className="h-6 w-6" />}
                      Pay with Coinbase
                    </Button>
                    <Button size="lg" variant="secondary" className="w-full justify-start gap-3 neon-glow-hover" onClick={() => handlePayment("Bitcoin")} disabled={isProcessing}>
                       {isProcessing ? <Loader2 className="animate-spin" /> : <Bitcoin className="h-6 w-6 text-orange-500" />}
                      Pay with Bitcoin
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                    <User className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mt-4">Login to Subscribe</h3>
                    <p className="text-muted-foreground mt-2">You need to be logged in to purchase a subscription.</p>
                    <Button onClick={() => router.push(`/`)} className="mt-6 neon-glow-hover">
                        <LogIn className="mr-2"/>
                        Sign In
                    </Button>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
      <footer className="z-10 mt-8 text-center text-xs text-muted-foreground">
        Need help? <a href="mailto:support@zizo.com" className="underline hover:text-foreground">Contact Support</a>
      </footer>
    </div>
  );
}
