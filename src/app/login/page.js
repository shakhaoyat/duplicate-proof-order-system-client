'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Spinner } from '@heroui/react';
import { Lock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

function sanitizeRedirect(raw) {
  if (!raw || typeof raw !== 'string') return '/';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirect(searchParams.get('redirect'));

  const { login, isAuthenticated, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTarget);
    }
  }, [isAuthenticated, isLoading, redirectTarget, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage('');
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${user.name}`);
      router.replace(redirectTarget);
    } catch (err) {
      const msg = err?.message || 'Unable to sign in';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-md border border-[#39332A] bg-[#1B1916] rounded-sm overflow-hidden">
      <div className="border-b border-[#39332A] bg-[#25221D] px-6 py-6 sm:px-8">
        <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#C6A76B]">
          <Lock className="h-3.5 w-3.5" />
          Private Client Access
        </div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#F3EBDD]">
          Sign In
        </h1>
        <p className="mt-1 text-xs text-[#A69D90]">
          Authenticate to place protected orders and view your order ledger.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6 sm:px-8">
        {errorMessage && (
          <div className="flex items-start gap-2.5 border border-[#C16B60]/60 bg-[#11100E] p-3.5 rounded-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#C16B60] mt-0.5" />
            <p className="text-xs text-[#C16B60]">{errorMessage}</p>
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#A69D90] mb-2"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@example.com"
            className="w-full h-11 border border-[#39332A] bg-[#11100E] px-4 text-sm text-[#F3EBDD] placeholder:text-[#A69D90]/50 focus:border-[#C6A76B] focus:outline-none rounded-sm"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#A69D90] mb-2"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full h-11 border border-[#39332A] bg-[#11100E] px-4 text-sm text-[#F3EBDD] placeholder:text-[#A69D90]/50 focus:border-[#C6A76B] focus:outline-none rounded-sm"
          />
        </div>

        <Button
          type="submit"
          isDisabled={isSubmitting}
          radius="none"
          className="w-full h-11 rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] font-medium text-xs tracking-[0.2em] uppercase"
        >
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="sm" color="default" />
              Signing In...
            </span>
          ) : (
            'Sign In'
          )}
        </Button>

        <p className="border-t border-[#39332A] pt-4 text-center text-xs text-[#A69D90]">
          New to Maison Obsidian?{' '}
          <Link
            href={`/register?redirect=${encodeURIComponent(redirectTarget)}`}
            className="text-[#C6A76B] hover:text-[#D8BC8A] underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </form>
    </section>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#11100E] text-[#F3EBDD] flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-5 py-12 sm:px-8">
        <Suspense
          fallback={
            <div className="flex items-center justify-center p-12">
              <Spinner color="primary" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
