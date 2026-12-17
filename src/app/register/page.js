'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Spinner } from '@heroui/react';
import { UserPlus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

function sanitizeRedirect(raw) {
  if (!raw || typeof raw !== 'string') return '/';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirect(searchParams.get('redirect'));

  const { register, isAuthenticated, isLoading } = useAuth();

  const [name, setName] = useState('');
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
    if (name.trim().length < 2) {
      setErrorMessage('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      toast.success(`Account created. Welcome, ${user.name}`);
      router.replace(redirectTarget);
    } catch (err) {
      const msg = err?.message || 'Unable to create account';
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
          <UserPlus className="h-3.5 w-3.5" />
          New Client Registration
        </div>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#F3EBDD]">
          Create Account
        </h1>
        <p className="mt-1 text-xs text-[#A69D90]">
          Register a private account for verified checkout and order history.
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
            htmlFor="register-name"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#A69D90] mb-2"
          >
            Full Name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full h-11 border border-[#39332A] bg-[#11100E] px-4 text-sm text-[#F3EBDD] placeholder:text-[#A69D90]/50 focus:border-[#C6A76B] focus:outline-none rounded-sm"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#A69D90] mb-2"
          >
            Email Address
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="block text-[11px] tracking-[0.16em] uppercase text-[#A69D90] mb-2"
          >
            Password (min. 8 characters)
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Choose a strong password"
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
              Creating Account...
            </span>
          ) : (
            'Create Account'
          )}
        </Button>

        <p className="border-t border-[#39332A] pt-4 text-center text-xs text-[#A69D90]">
          Already have an account?{' '}
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
            className="text-[#C6A76B] hover:text-[#D8BC8A] underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </form>
    </section>
  );
}

export default function RegisterPage() {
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
          <RegisterForm />
        </Suspense>
      </main>
    </div>
  );
}
