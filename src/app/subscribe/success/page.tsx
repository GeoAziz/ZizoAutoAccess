"use client";

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { TypeAnimation } from 'react-type-animation';

export default function SuccessPage() {
    const [isButtonActive, setIsButtonActive] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsButtonActive(true);
        }, 3000); // Simulate bot granting access

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-grid-slate-700/[0.05] bg-grid bg-[bottom_1px_center] p-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_farthest-side_at_50%_100%,hsl(var(--accent)/0.1),transparent)]"></div>
            <Card className="z-10 w-full max-w-md mx-auto text-center p-8 bg-card/70 backdrop-blur-xl">
                <CheckCircle className="mx-auto h-16 w-16 text-green-400 neon-glow" />
                
                <h1 className="mt-6 text-3xl font-bold tracking-tighter">
                     <TypeAnimation
                        sequence={[
                            'Access Granted, Commander.',
                            2000,
                            'Welcome to the community.',
                        ]}
                        wrapper="span"
                        speed={50}
                        repeat={Infinity}
                        cursor={true}
                    />
                </h1>
                
                <p className="mt-4 text-muted-foreground">
                    Your subscription is confirmed. The system bot has granted you access. You will be automatically removed from the group upon subscription expiry.
                </p>

                <div className="mt-8 space-y-4">
                    <Button 
                        size="lg" 
                        className="w-full neon-glow-hover"
                        disabled={!isButtonActive}
                        onClick={() => alert("Redirecting to Telegram...")}
                    >
                        {!isButtonActive ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Activating Invite Link...
                            </>
                        ) : (
                            <>
                                Join The Telegram Group
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>
                    <Link href="/dashboard">
                        <Button size="lg" variant="outline" className="w-full">
                            Go to Dashboard
                        </Button>
                    </Link>
                </div>
            </Card>
             <footer className="z-10 mt-8 text-center text-xs text-muted-foreground">
                Need help? <a href="mailto:support@zizo.com" className="underline hover:text-foreground">Contact Support</a>
            </footer>
        </div>
    );
}
