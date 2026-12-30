/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './lib/auth';
import { Navbar } from './components/Navbar';
import { SignedOutLanding } from './components/SignedOutLanding';
import { AuthenticatedPortfolio } from './components/AuthenticatedPortfolio';

export default function App() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setToken(result.accessToken);
      setUser(result.user);
      setNeedsAuth(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
      setAuthNotice(message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      setToken(null);
      setUser(null);
      setNeedsAuth(true);
    }
  };

  const handleAuthExpired = (reason?: string) => {
    clearAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice(
      reason || 'Your Google Drive session expired. Please sign in again to load your videos.'
    );
  };

  const handleNavPrimaryAction = () => {
    if (needsAuth) {
      handleLogin();
      return;
    }
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-6 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#F2B705]" />
        <p className="mt-4 font-display text-sm font-medium text-zinc-400">
          Preparing screening room...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100">
      <Navbar
        isAuthenticated={!needsAuth && Boolean(token && user)}
        onPrimaryAction={handleNavPrimaryAction}
      />

      {needsAuth || !token || !user ? (
        <SignedOutLanding
          onSignIn={handleLogin}
          isSigningIn={isLoggingIn}
          notice={authNotice}
        />
      ) : (
        <AuthenticatedPortfolio
          user={user}
          accessToken={token}
          onLogout={handleLogout}
          onAuthExpired={handleAuthExpired}
        />
      )}
    </div>
  );
}
