import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function ExpiredPage() {
    return (
        <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-grid-slate-700/[0.05] bg-grid bg-[bottom_1px_center] p-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_farthest-side_at_50%_100%,hsl(var(--destructive)/0.1),transparent)]"></div>
            <Card className="z-10 w-full max-w-md mx-auto text-center p-8 bg-card/70 backdrop-blur-xl border-destructive/50">
                <AlertTriangle className="mx-auto h-16 w-16 text-destructive" />
                
                <h1 className="mt-6 text-3xl font-bold tracking-tighter text-destructive-foreground">
                    Subscription Expired
                </h1>
                
                <p className="mt-4 text-muted-foreground">
                    Your access has been revoked because your subscription has ended. To regain access, please renew your plan.
                </p>

                <div className="mt-8">
                     <Link href="/dashboard/plans">
                        <Button size="lg" className="w-full neon-glow-hover">
                            Renew Access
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
