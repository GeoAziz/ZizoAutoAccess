"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function OldSubscribePage() {
    const router = useRouter();
    useEffect(() => {
        router.replace('/dashboard/plans');
    }, [router]);

    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex items-center">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
                <p className="ml-4 text-muted-foreground">Redirecting to available plans...</p>
            </div>
        </div>
    );
}
