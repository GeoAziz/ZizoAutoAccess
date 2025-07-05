
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setUser(user);
        if (user) {
          // Check if the logged-in user's email matches the admin email from .env
          const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
          setIsAdmin(user.email === adminEmail);
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, []);

  if (!isFirebaseConfigured) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
        <div className="max-w-lg rounded-lg border border-destructive/50 bg-card p-8">
          <h1 className="text-2xl font-bold text-destructive">Firebase Not Configured</h1>
          <p className="mt-4 text-muted-foreground">
            It looks like your Firebase project credentials are not set up. Please add the required
            environment variables to your{' '}
            <code className="rounded-sm bg-muted px-1.5 py-1 font-mono text-foreground">
              .env
            </code>{' '}
            file.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            The application cannot function without a connection to Firebase.
          </p>
        </div>
      </div>
    );
  }

  const value = { user, isAdmin, loading };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
         <div className="flex h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-accent" />
         </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
