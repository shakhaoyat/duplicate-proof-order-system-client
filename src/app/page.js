'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ProductListing } from '@/components/ProductListing';
import { ShoppingCart } from '@/components/ShoppingCart';
import { CheckoutSummary } from '@/components/CheckoutSummary';
import { OrderSuccessScreen } from '@/components/OrderSuccessScreen';
import { useIdempotentCheckout } from '@/hooks/useIdempotentCheckout';
import { useAuth } from '@/context/AuthContext';
import { fetchProducts } from '@/services/api';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, handleSessionExpired } = useAuth();

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const list = await fetchProducts();
      setProducts(list);
    } catch (err) {
      setProductsError(
        err?.message || 'Unable to connect to the product catalog API.'
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const checkout = useIdempotentCheckout({
    isAuthenticated,
    onAuthRequired: () => {
      router.push('/login?redirect=/');
    },
    onSessionExpired: () => {
      handleSessionExpired('/');
    },
    onOrderResolved: () => {
      loadProducts();
    },
  });

  const handleOpenStatusChecker = (checkoutIdToInspect = '') => {
    const query = checkoutIdToInspect
      ? `?checkoutId=${encodeURIComponent(checkoutIdToInspect)}`
      : '';
    router.push(`/orders${query}`);
  };

  return (
    <div className="min-h-screen bg-[#11100E] text-[#F3EBDD] flex flex-col">
      <Navbar bagCount={checkout.totals.itemCount} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        {checkout.checkoutStatus === 'resolved' && checkout.confirmedOrder ? (
          <OrderSuccessScreen
            order={checkout.confirmedOrder}
            isDuplicate={checkout.isDuplicateResult}
            simulationReport={checkout.simulationReport}
            onStartNewOrder={checkout.startNewCheckout}
            onOpenStatusChecker={handleOpenStatusChecker}
          />
        ) : (
          <div className="space-y-10">
            {/* Editorial Boutique Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#39332A] bg-[#1B1916] px-6 py-5 rounded-sm">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#C6A76B]">
                  Guaranteed Single-Order Integrity
                </p>
                <p className="mt-1 text-sm text-[#A69D90]">
                  Every checkout session carries a persistent cryptographic key backed by an atomic MongoDB ledger. Double-clicks, retries, and page reloads never create duplicate charges.
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-2 border border-[#39332A] bg-[#11100E] px-3.5 py-2 rounded-sm">
                <Shield className="h-4 w-4 text-[#C6A76B]" />
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#F3EBDD]">
                  Idempotency Active
                </span>
              </div>
            </div>

            {/* Catalog + Bag / Checkout Split */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <ProductListing
                  products={products}
                  isLoading={productsLoading}
                  error={productsError}
                  onRetry={loadProducts}
                  onAddToCart={checkout.addToCart}
                  cartLocked={checkout.hasUnresolvedAttempt}
                />
              </div>

              <aside className="space-y-6 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
                <ShoppingCart
                  items={checkout.cartItems}
                  locked={checkout.hasUnresolvedAttempt}
                  onUpdateQuantity={checkout.updateCartQuantity}
                  onRemoveItem={checkout.removeFromCart}
                />

                <CheckoutSummary
                  isAuthenticated={isAuthenticated}
                  cartItems={checkout.cartItems}
                  totals={checkout.totals}
                  checkoutId={checkout.checkoutId}
                  checkoutStatus={checkout.checkoutStatus}
                  isSubmitting={checkout.isSubmitting}
                  isCheckingStatus={checkout.isCheckingStatus}
                  hasUnresolvedAttempt={checkout.hasUnresolvedAttempt}
                  errorMessage={checkout.errorMessage}
                  simulationReport={checkout.simulationReport}
                  onPlaceOrder={checkout.submitOrder}
                  onCheckStatus={checkout.verifyCurrentCheckoutStatus}
                  onResetCheckout={checkout.startNewCheckout}
                  onSimulateTimeout={() => checkout.submitOrder({ timeoutMs: 1 })}
                  onRunSimultaneousTest={checkout.runSimultaneousStressTest}
                />
              </aside>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#39332A] bg-[#11100E] py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-5 sm:px-8 text-xs text-[#A69D90]">
          <span className="font-serif tracking-[0.14em] uppercase text-[#F3EBDD]">
            Maison Obsidian
          </span>
          <span>
            Duplicate-Proof Order Architecture · Compound Unique Index &amp; Atomic Stock Reservation
          </span>
        </div>
      </footer>
    </div>
  );
}
