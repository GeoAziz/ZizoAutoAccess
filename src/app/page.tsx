
"use client";

import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px" {...props}><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.99,36.566,44,31.016,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
  );
}

export default function SplashPage() {
  const router = useRouter();
  const { user, isAdmin, loading } = useAuth();

  useEffect(() => {
    // Only redirect if the user is confirmed to be an admin
    if (!loading && user && isAdmin) {
      router.push('/dashboard');
    }
  }, [user, isAdmin, loading, router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log(
        "Firebase Auth Tip: If you see an 'unauthorized-domain' error, add this domain to your Firebase Console's authorized domains list:",
        window.location.hostname
      );
    }
  }, []);

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;
      
      const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
      if (loggedInUser.email === adminEmail) {
        toast({
          title: "Login Successful",
          description: "Welcome back, Commander.",
        });
        router.push('/dashboard');
      } else {
        toast({
          title: "Login Successful",
          description: "Welcome! You can now subscribe to a plan.",
        });
      }
    } catch (error) {
      console.error("Error signing in with Google: ", error);
      toast({
        title: "Login Failed",
        description: "Could not sign in with Google. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  if (loading || (user && isAdmin)) {
     return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-accent" />
        </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate-700/[0.05] bg-[bottom_1px_center] dark:bg-grid-slate-400/[0.05]"></div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_farthest-side_at_50%_100%,hsl(var(--accent)/0.15),transparent)]">
        <div className="flex flex-col items-center justify-center text-center">
          <Logo />
          <h1 className="mt-8 text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-slate-200 to-slate-400 sm:text-6xl md:text-7xl">
            Zizo Access Control
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            The future of automated, secure, and streamlined access management for your digital communities.
          </p>
          <div className="mt-8 flex gap-4">
            <Button onClick={handleSignIn} size="lg" className="neon-glow-hover">
                <GoogleIcon className="mr-2 h-6 w-6" />
                Sign in with Google
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
