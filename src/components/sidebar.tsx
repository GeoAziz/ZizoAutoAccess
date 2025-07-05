"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  FilePlus2,
  ShieldCheck,
  Package,
  LogOut,
  BarChart3,
  Settings,
} from "lucide-react";
import { Logo } from "./logo";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/members", icon: Users, label: "Members" },
  { href: "/dashboard/reports", icon: BarChart3, label: "Reports" },
  { href: "/dashboard/plans", icon: Package, label: "Plans" },
  { href: "/dashboard/plans/create", icon: FilePlus2, label: "Create Plan" },
  { href: "/dashboard/security", icon: ShieldCheck, label: "Security" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/');
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        title: "Sign Out Failed",
        description: "There was an error signing out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'A';
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name[0];
  }

  return (
    <div className="flex h-full max-h-screen flex-col gap-4">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <div className="h-8 w-8">
            <Logo />
          </div>
          <span className="">Zizo</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <div className="flex h-full flex-col px-4 space-y-4">
          {user && (
            <div className="flex items-center gap-3 w-full border-b border-border pb-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'user avatar'} />
                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-sm overflow-hidden">
                  <span className="font-semibold text-foreground truncate">{user.displayName}</span>
                  <span className="text-muted-foreground truncate">{user.email}</span>
              </div>
            </div>
          )}
          
          <nav className="grid items-start gap-1 font-medium">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  pathname === item.href && "bg-accent text-accent-foreground hover:text-accent-foreground/90"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          
          <div className="mt-auto">
             <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
          </div>
        </div>
      </div>
    </div>
  );
}
