"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, FileDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, Timestamp, doc, updateDoc } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";

type Subscription = {
  id: string;
  user: string;
  email: string;
  plan: string;
  status: "Active" | "Expired" | "Pending";
  startDate: Timestamp;
  endDate: Timestamp;
  createdAt: Timestamp;
  planLengthMonths?: number;
};

const formatDate = (timestamp: Timestamp | null | undefined) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString();
}

export default function MembersPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, "subscriptions"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const subsData: Subscription[] = [];
      querySnapshot.forEach((doc) => {
        subsData.push({ id: doc.id, ...doc.data() } as Subscription);
      });
      // a bit of a hack to get plan length to renew
      const plans = new Map();
      subsData.forEach(s => {
        if(s.plan) plans.set(s.plan, s.planLengthMonths || 1);
      });
      subsData.forEach(s => {
        if (s.plan && !s.planLengthMonths) {
          s.planLengthMonths = plans.get(s.plan);
        }
      });
      setSubscriptions(subsData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching subscriptions: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRevokeAccess = async (subId: string) => {
    if (!db) return;
    try {
      const subRef = doc(db, "subscriptions", subId);
      await updateDoc(subRef, {
        status: "Expired"
      });
      toast({ title: "Access Revoked", description: "The user's subscription has been set to expired." });
    } catch (error) {
      console.error("Error revoking access: ", error);
      toast({ title: "Error", description: "Could not revoke access.", variant: "destructive" });
    }
  };

  const handleRenewAccess = async (sub: Subscription) => {
    if (!db || !sub.planLengthMonths) return;
    try {
      const subRef = doc(db, "subscriptions", sub.id);
      const newEndDate = new Date();
      newEndDate.setMonth(newEndDate.getMonth() + sub.planLengthMonths);
      
      await updateDoc(subRef, {
        endDate: Timestamp.fromDate(newEndDate),
        status: "Active"
      });
      toast({ title: "Access Renewed", description: `Subscription extended for ${sub.planLengthMonths} month(s).` });
    } catch (error) {
      console.error("Error renewing access: ", error);
      toast({ title: "Error", description: "Could not renew access.", variant: "destructive" });
    }
  };


  const filteredSubscriptions = subscriptions.filter(
    (sub) =>
      sub.user?.toLowerCase().includes(filter.toLowerCase()) ||
      sub.email?.toLowerCase().includes(filter.toLowerCase()) ||
      sub.plan?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">Manage Members</h1>
        <p className="text-muted-foreground">
          View, manage, and export user subscriptions.
        </p>
      </header>
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Filter by user, email, or plan..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <Button variant="outline" className="neon-glow-hover">
            <FileDown className="mr-2 h-4 w-4" />
            Export CSV
        </Button>
      </div>
      <Card className="bg-card/50 backdrop-blur-sm">
        {loading ? (
            <div className="p-4 space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined On</TableHead>
              <TableHead>Expires On</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubscriptions.length > 0 ? filteredSubscriptions.map((sub) => (
              <TableRow key={sub.id} className="hover:bg-secondary/50">
                <TableCell>
                  <div className="font-medium">{sub.user || 'N/A'}</div>
                  <div className="text-sm text-muted-foreground">{sub.email || 'N/A'}</div>
                </TableCell>
                <TableCell>{sub.plan}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      sub.status === "Active"
                        ? "default"
                        : sub.status === "Expired"
                        ? "destructive"
                        : "secondary"
                    }
                    className={sub.status === 'Active' ? 'bg-green-500/20 text-green-300 border-green-500/30' : ''}
                  >
                    {sub.status}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(sub.createdAt)}</TableCell>
                <TableCell>{formatDate(sub.endDate)}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => setSelectedSubscription(sub)}>
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleRenewAccess(sub)}>Renew Access</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-400 focus:text-red-300 focus:bg-red-900/50" onSelect={() => handleRevokeAccess(sub.id)}>
                        Revoke Access
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={6} className="text-center h-24">
                        No members found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </Card>
      
      <Dialog open={!!selectedSubscription} onOpenChange={(isOpen) => !isOpen && setSelectedSubscription(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subscription Details</DialogTitle>
            <DialogDescription>
              Detailed information for {selectedSubscription?.user}'s subscription.
            </DialogDescription>
          </DialogHeader>
          {selectedSubscription && (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">User</span>
                <span className="col-span-3 font-medium">{selectedSubscription.user}</span>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">Email</span>
                <span className="col-span-3 font-medium">{selectedSubscription.email}</span>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">Plan</span>
                <span className="col-span-3 font-medium">{selectedSubscription.plan}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">Status</span>
                <Badge
                    variant={
                      selectedSubscription.status === "Active"
                        ? "default"
                        : selectedSubscription.status === "Expired"
                        ? "destructive"
                        : "secondary"
                    }
                    className={`col-span-1 w-fit ${selectedSubscription.status === 'Active' ? 'bg-green-500/20 text-green-300 border-green-500/30' : ''}`}
                  >
                    {selectedSubscription.status}
                  </Badge>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">Join Date</span>
                <span className="col-span-3 font-medium">{formatDate(selectedSubscription.createdAt)}</span>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">Start Date</span>
                <span className="col-span-3 font-medium">{formatDate(selectedSubscription.startDate)}</span>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <span className="text-right text-muted-foreground">End Date</span>
                <span className="col-span-3 font-medium">{formatDate(selectedSubscription.endDate)}</span>
            </div>
          </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
