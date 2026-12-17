'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Spinner } from '@heroui/react';
import { Navbar } from '@/components/Navbar';
import { OrderStatusChecker } from '@/components/OrderStatusChecker';
import { useAuth } from '@/context/AuthContext';
import { loadCheckoutSession } from '@/utils/checkoutStorage';

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCheckoutId = searchParams.get('checkoutId') || '';

  const { user, isAuthenticated, isLoading, handleSessionExpired } = useAuth();
  const [activeCheckoutId, setActiveCheckoutId] = useState('');

  useEffect(() => {
    const saved = loadCheckoutSession();
    if (saved?.checkoutId) {
      setActiveCheckoutId(saved.checkoutId);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const target = initialCheckoutId
        ? `/orders?checkoutId=${encodeURIComponent(initialCheckoutId)}`
        : '/orders';
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [isLoading, isAuthenticated, initialCheckoutId, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center">
        <Spinner color="primary" size="md" />
        <p className="mt-4 text-xs tracking-[0.18em] uppercase text-[#A69D90]">
          Verifying Authenticated Session
        </p>
      </div>
    );
  }

  return (
    <OrderStatusChecker
      currentUser={user}
      initialCheckoutId={initialCheckoutId}
      activeCheckoutId={activeCheckoutId}
      onSessionExpired={handleSessionExpired}
    />
  );
}

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-[#11100E] text-[#F3EBDD] flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <Suspense
          fallback={
            <div className="flex min-h-[320px] items-center justify-center">
              <Spinner color="primary" size="md" />
            </div>
          }
        >
          <OrdersPageContent />
        </Suspense>
      </main>
    </div>
  );
}
