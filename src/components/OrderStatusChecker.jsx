'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, Spinner } from '@heroui/react';
import { Search, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  ApiError,
  checkOrderByCheckoutId,
  fetchUserOrders,
  getOrderById,
} from '@/services/api';
import { formatTaka } from '@/utils/formatCurrency';

export function OrderStatusChecker({
  currentUser,
  initialCheckoutId,
  activeCheckoutId,
  onSessionExpired,
}) {
  const [lookupMode, setLookupMode] = useState('checkout');
  const [queryValue, setQueryValue] = useState(
    initialCheckoutId || activeCheckoutId || ''
  );
  const [isSearching, setIsSearching] = useState(false);
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');

  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  useEffect(() => {
    if (initialCheckoutId) {
      setLookupMode('checkout');
      setQueryValue(initialCheckoutId);
    }
  }, [initialCheckoutId]);

  const loadOrders = useCallback(async () => {
    setLoadingRecent(true);
    try {
      const orders = await fetchUserOrders();
      setRecentOrders(orders);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired('/orders');
      }
    } finally {
      setLoadingRecent(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    if (currentUser?.id) {
      loadOrders();
    }
  }, [currentUser?.id, loadOrders]);

  const handleLookup = async (e) => {
    e?.preventDefault();
    const trimmed = queryValue.trim();
    if (!trimmed) {
      toast.error('Enter a Checkout ID or Order ID to check status.');
      return;
    }

    setIsSearching(true);
    setLookupError('');
    setLookupResult(null);

    try {
      const response =
        lookupMode === 'checkout'
          ? await checkOrderByCheckoutId({ checkoutId: trimmed })
          : await getOrderById({ orderId: trimmed });

      setLookupResult(response.data.order);
      toast.success('Order record located.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired('/orders');
        return;
      }
      const msg = err?.message || 'Order not found';
      setLookupError(msg);
      toast.error(msg);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <section aria-labelledby="status-checker-heading" className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-[#39332A] pb-4">
        <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A76B]">
          Authenticated Order Ledger
        </p>
        <h1
          id="status-checker-heading"
          className="mt-1 font-serif text-3xl font-medium text-[#F3EBDD]"
        >
          Order History &amp; Status
        </h1>
        <p className="mt-2 text-sm text-[#A69D90]">
          Inspect your confirmed purchases or verify whether a timed-out checkout already created an order under your account.
        </p>
      </div>

      {/* Lookup Form */}
      <div className="border border-[#39332A] bg-[#1B1916] p-6 rounded-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex border border-[#39332A] bg-[#11100E] p-1 rounded-sm">
            <button
              type="button"
              onClick={() => setLookupMode('checkout')}
              className={`px-3.5 py-1.5 text-xs tracking-[0.14em] uppercase rounded-sm ${
                lookupMode === 'checkout'
                  ? 'bg-[#C6A76B] text-[#11100E] font-medium'
                  : 'text-[#A69D90] hover:text-[#F3EBDD]'
              }`}
            >
              By Checkout ID
            </button>
            <button
              type="button"
              onClick={() => setLookupMode('order')}
              className={`px-3.5 py-1.5 text-xs tracking-[0.14em] uppercase rounded-sm ${
                lookupMode === 'order'
                  ? 'bg-[#C6A76B] text-[#11100E] font-medium'
                  : 'text-[#A69D90] hover:text-[#F3EBDD]'
              }`}
            >
              By Order ID
            </button>
          </div>

          {activeCheckoutId && (
            <button
              type="button"
              onClick={() => {
                setLookupMode('checkout');
                setQueryValue(activeCheckoutId);
              }}
              className="text-xs text-[#C6A76B] hover:text-[#D8BC8A] underline underline-offset-4"
            >
              Use active Checkout ID
            </button>
          )}
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={queryValue}
            onChange={(e) => setQueryValue(e.target.value)}
            placeholder={
              lookupMode === 'checkout'
                ? 'Paste Checkout UUID (e.g. 550e8400-e29b-41d4-a716-446655440000)'
                : 'Paste MongoDB Order ID'
            }
            aria-label="Order or Checkout ID"
            className="flex-1 h-11 border border-[#39332A] bg-[#11100E] px-4 font-mono text-xs text-[#F3EBDD] placeholder:text-[#A69D90]/60 focus:border-[#C6A76B] focus:outline-none rounded-sm"
          />
          <Button
            type="submit"
            isDisabled={isSearching}
            radius="none"
            className="h-11 px-6 rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] font-medium text-xs tracking-[0.16em] uppercase"
            startContent={
              isSearching ? (
                <Spinner size="sm" color="default" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )
            }
          >
            {isSearching ? 'Checking...' : 'Check Status'}
          </Button>
        </form>

        {lookupError && (
          <div className="flex items-start gap-2.5 border border-[#C16B60]/50 bg-[#11100E] p-4 rounded-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#C16B60] mt-0.5" />
            <p className="text-xs text-[#C16B60]">{lookupError}</p>
          </div>
        )}

        {lookupResult && (
          <div className="border border-[#82966A]/50 bg-[#11100E] p-5 rounded-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#82966A]">
                <CheckCircle2 className="h-4 w-4" />
                Order Exists in Database
              </span>
              <span className="border border-[#39332A] bg-[#1B1916] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[#C6A76B]">
                {lookupResult.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[#A69D90] uppercase tracking-[0.12em] text-[10px]">
                  Order ID
                </p>
                <p className="mt-1 font-mono text-[#F3EBDD] break-all">
                  {lookupResult._id}
                </p>
              </div>
              <div>
                <p className="text-[#A69D90] uppercase tracking-[0.12em] text-[10px]">
                  Checkout ID
                </p>
                <p className="mt-1 font-mono text-[#C6A76B] break-all">
                  {lookupResult.idempotencyKey}
                </p>
              </div>
              <div>
                <p className="text-[#A69D90] uppercase tracking-[0.12em] text-[10px]">
                  Total Amount
                </p>
                <p className="mt-1 font-sans text-sm font-medium text-[#F3EBDD]">
                  {formatTaka(lookupResult.totalAmount)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Orders for Authenticated User */}
      <div className="border border-[#39332A] bg-[#1B1916] rounded-sm">
        <div className="flex items-center justify-between border-b border-[#39332A] px-6 py-4">
          <div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#A69D90]">
              Account: {currentUser?.name} ({currentUser?.email})
            </p>
            <h2 className="font-serif text-xl text-[#F3EBDD]">
              Your Confirmed Orders
            </h2>
          </div>

          <Button
            size="sm"
            radius="none"
            onPress={loadOrders}
            isDisabled={loadingRecent}
            className="border border-[#39332A] bg-[#11100E] text-[#F3EBDD] text-[11px] tracking-[0.14em] uppercase rounded-sm"
            startContent={<RefreshCw className="h-3 w-3 text-[#C6A76B]" />}
          >
            Refresh
          </Button>
        </div>

        {loadingRecent ? (
          <div className="flex items-center justify-center p-8">
            <Spinner size="sm" color="primary" />
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-[#A69D90]">
            No orders recorded for your account yet.
          </div>
        ) : (
          <div className="divide-y divide-[#39332A]">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-base text-[#F3EBDD]">
                      {order.items
                        ?.map((i) => `${i.productName} × ${i.quantity}`)
                        .join(', ')}
                    </span>
                    <span className="border border-[#39332A] bg-[#11100E] px-2 py-0.5 text-[10px] tracking-[0.12em] uppercase text-[#82966A]">
                      {order.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#A69D90]">
                    Order: {order._id} · Key: {order.idempotencyKey}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-sans text-sm font-medium text-[#C6A76B]">
                    {formatTaka(order.totalAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLookupMode('checkout');
                      setQueryValue(order.idempotencyKey);
                      setLookupResult(order);
                      setLookupError('');
                    }}
                    className="text-xs tracking-[0.12em] uppercase text-[#A69D90] hover:text-[#F3EBDD]"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
