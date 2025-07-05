"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DollarSign, Users, Activity, ArrowUp, ArrowDown, BarChart3, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Subscription {
    id: string;
    price: number;
    startDate: Timestamp;
}

interface DashboardStats {
    totalRevenue: number;
    totalSubscriptions: number;

    revenueThisMonth: number;
    revenueLastMonth: number;

    subsThisMonth: number;
    subsLastMonth: number;
    
    activeNow: number; // Static for now
    serverStatus: "Online" | "Offline"; // Static for now
}

const initialStats: DashboardStats = {
    totalRevenue: 0,
    totalSubscriptions: 0,
    revenueThisMonth: 0,
    revenueLastMonth: 0,
    subsThisMonth: 0,
    subsLastMonth: 0,
    activeNow: 573,
    serverStatus: "Online",
};

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats>(initialStats);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!db) {
              setLoading(false);
              return;
            }
            setLoading(true);
            try {
                const subsSnapshot = await getDocs(collection(db, "subscriptions"));
                const subscriptions: Subscription[] = subsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subscription));

                const now = new Date();
                const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());

                let totalRevenue = 0;
                let totalSubscriptions = subscriptions.length;
                let revenueThisMonth = 0;
                let revenueLastMonth = 0;
                let subsThisMonth = 0;
                let subsLastMonth = 0;
                
                subscriptions.forEach(sub => {
                    totalRevenue += sub.price || 0;
                    const startDate = sub.startDate.toDate();
                    
                    if (startDate >= oneMonthAgo) {
                        subsThisMonth++;
                        revenueThisMonth += sub.price || 0;
                    }
                    if (startDate >= twoMonthsAgo && startDate < oneMonthAgo) {
                        subsLastMonth++;
                        revenueLastMonth += sub.price || 0;
                    }
                });

                setStats(prev => ({
                    ...prev,
                    totalRevenue,
                    totalSubscriptions,
                    revenueThisMonth,
                    revenueLastMonth,
                    subsThisMonth,
                    subsLastMonth,
                }));

            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getGrowthPercentage = (current: number, previous: number) => {
        if (previous === 0) {
            return current > 0 ? 100 : 0;
        }
        return ((current - previous) / previous) * 100;
    };

    const revenueGrowth = getGrowthPercentage(stats.revenueThisMonth, stats.revenueLastMonth);
    const subscriptionsGrowth = getGrowthPercentage(stats.subsThisMonth, stats.subsLastMonth);

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">Control Panel</h1>
        <p className="text-muted-foreground">Welcome to the Zizo command center.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground neon-glow" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>}
            <p className="text-xs text-muted-foreground flex items-center">
              {revenueGrowth >= 0 ? <ArrowUp className="h-3 w-3 text-green-400 mr-1" /> : <ArrowDown className="h-3 w-3 text-red-400 mr-1" />}
              {revenueGrowth.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground neon-glow" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">+{stats.totalSubscriptions}</div>}
            <p className="text-xs text-muted-foreground flex items-center">
              {subscriptionsGrowth >= 0 ? <ArrowUp className="h-3 w-3 text-green-400 mr-1" /> : <ArrowDown className="h-3 w-3 text-red-400 mr-1" />}
              +{subscriptionsGrowth.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground neon-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.activeNow}</div>
            <p className="text-xs text-muted-foreground">+201 since last hour</p>
          </CardContent>
        </Card>
         <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Server Status</CardTitle>
             <div className="h-4 w-4 relative flex items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">{stats.serverStatus}</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>
      </div>

       <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Detailed Analytics</CardTitle>
            <CardDescription>
                Dive deeper into your revenue and subscriber trends.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4">
            <p className="text-sm text-muted-foreground">
                All detailed charts have been moved to the Reports section for a cleaner and more focused experience.
            </p>
            <Link href="/dashboard/reports">
                <Button variant="outline" className="neon-glow-hover">
                    <BarChart3 className="mr-2 h-4 w-4"/>
                    View Reports
                    <ArrowRight className="ml-2 h-4 w-4"/>
                </Button>
            </Link>
          </CardContent>
        </Card>

    </div>
  );
}
