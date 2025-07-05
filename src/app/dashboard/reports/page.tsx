"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Subscription {
    id: string;
    price: number;
    startDate: Timestamp;
}

interface ReportStats {
    monthlySubscribers: { month: string; count: number }[];
    revenueData: { name: string; revenue: number }[];
}

const initialStats: ReportStats = {
    monthlySubscribers: [],
    revenueData: [],
};

export default function ReportsPage() {
    const [stats, setStats] = useState<ReportStats>(initialStats);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReportData = async () => {
            if (!db) {
              setLoading(false);
              return;
            }
            setLoading(true);
            try {
                const subsSnapshot = await getDocs(collection(db, "subscriptions"));
                const subscriptions: Subscription[] = subsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subscription));

                const monthlySubsCount: { [key: string]: number } = {};
                const monthlyRevenueData: { [key: string]: number } = {};
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

                subscriptions.forEach(sub => {
                    const startDate = sub.startDate.toDate();
                    
                    const month = monthNames[startDate.getMonth()];
                    const year = startDate.getFullYear().toString().slice(-2);
                    const monthKey = `${month} '${year}`;
                    
                    monthlySubsCount[monthKey] = (monthlySubsCount[monthKey] || 0) + 1;
                    monthlyRevenueData[monthKey] = (monthlyRevenueData[monthKey] || 0) + (sub.price || 0);
                });

                const sortedMonthlySubs = Object.entries(monthlySubsCount)
                    .map(([month, count]) => ({ month, count }))
                    .sort((a,b) => monthNames.indexOf(a.month.split(" ")[0]) - monthNames.indexOf(b.month.split(" ")[0]));
                
                const sortedRevenueData = Object.entries(monthlyRevenueData)
                    .map(([name, revenue]) => ({ name, revenue }))
                    .sort((a,b) => monthNames.indexOf(a.name.split(" ")[0]) - monthNames.indexOf(b.name.split(" ")[0]));

                setStats({
                    monthlySubscribers: sortedMonthlySubs,
                    revenueData: sortedRevenueData,
                });

            } catch (error) {
                console.error("Failed to fetch report data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReportData();
    }, []);

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">Analytics & Reports</h1>
        <p className="text-muted-foreground">Deep dive into your community's growth and revenue.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-full lg:col-span-4 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {loading ? <div className="flex items-center justify-center h-[350px]"><Loader2 className="h-8 w-8 animate-spin" /></div> :
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={stats.revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}K`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--accent))' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
            }
          </CardContent>
        </Card>
        <Card className="col-span-full lg:col-span-3 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>New Subscribers</CardTitle>
          </CardHeader>
          <CardContent>
             {loading ? <div className="flex items-center justify-center h-[350px]"><Loader2 className="h-8 w-8 animate-spin" /></div> :
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={stats.monthlySubscribers}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  cursor={{ fill: "hsl(var(--secondary))" }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
