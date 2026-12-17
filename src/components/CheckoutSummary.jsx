'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Spinner } from '@heroui/react';
import {
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  SearchCheck,
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
  Lock,
} from 'lucide-react';
import { formatTaka } from '@/utils/formatCurrency';

export function CheckoutSummary({
  isAuthenticated,
  cartItems,
  totals,
  checkoutId,
  checkoutStatus,
  isSubmitting,
  isCheckingStatus,
  hasUnresolvedAttempt,
  errorMessage,
  simulationReport,
  onPlaceOrder,
  onCheckStatus,
  onResetCheckout,
  onSimulateTimeout,
  onRunSimultaneousTest,
}) {
  const [showLab, setShowLab] = useState(false);

  const isEmpty = cartItems.length === 0;
  const isTimedOut = checkoutStatus === 'timed_out';
  const isError = checkoutStatus === 'error';

  return (
    <div className="border border-[#39332A] bg-[#1B1916] rounded-sm">
      <div className="border-b border-[#39332A] px-6 py-4">
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#C6A76B]">
          Protected Transaction
        </p>
        <h2 className="font-serif text-xl text-[#F3EBDD]">Checkout Summary</h2>
      </div>

      <div className="space-y-5 px-6 py-5">
        {!isEmpty && (
          <div className="space-y-2.5 text-sm">
            {cartItems.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between text-[#A69D90]"
              >
                <span className="truncate pr-3">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-sans text-[#F3EBDD]">
                  {formatTaka(item.price * item.quantity)}
                </span>
              </div>
            ))}

            <div className="border-t border-[#39332A] pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#A69D90]">
                <span>Subtotal ({totals.itemCount} items)</span>
                <span>{formatTaka(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#A69D90]">
                <span>Courier &amp; Insurance</span>
                <span>Complimentary</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#39332A] pt-3">
                <span className="font-serif text-lg text-[#F3EBDD]">Total</span>
                <span className="font-sans text-xl font-medium text-[#C6A76B]">
                  {formatTaka(totals.total)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Persisted Idempotency Key Display */}
        <div className="border border-[#39332A] bg-[#11100E] p-3.5 rounded-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#A69D90]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C6A76B]" />
              Checkout ID (Idempotency Key)
            </span>
            {checkoutId && (
              <span className="text-[10px] tracking-[0.14em] uppercase text-[#82966A]">
                Persisted
              </span>
            )}
          </div>
          <p className="mt-1.5 break-all font-mono text-xs text-[#F3EBDD]">
            {checkoutId || 'Generated automatically when you add an item'}
          </p>
        </div>

        {/* Authentication Required Notice */}
        {!isEmpty && !isAuthenticated && (
          <div className="border border-[#C6A76B]/50 bg-[#25221D] p-4 rounded-sm space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#C6A76B]">
              <Lock className="h-3.5 w-3.5" />
              Account Authentication Required
            </div>
            <p className="text-xs leading-relaxed text-[#A69D90]">
              Sign in or create an account to confirm your order. Your bag and Checkout ID will remain preserved.
            </p>
          </div>
        )}

        {/* Timeout / Network Interruption Recovery Banner */}
        {isTimedOut && (
          <div className="border border-[#C6A76B]/60 bg-[#25221D] p-4 rounded-sm space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#C6A76B] mt-0.5" />
              <div className="text-xs leading-relaxed text-[#F3EBDD]">
                <p className="font-medium text-[#C6A76B] uppercase tracking-[0.12em]">
                  Unresolved Checkout — Verify Before Retrying
                </p>
                <p className="mt-1 text-[#A69D90]">
                  {errorMessage ||
                    'A timeout or page refresh occurred. The server may have already confirmed this order. Check status using the preserved Checkout ID.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Button
                onPress={onCheckStatus}
                isDisabled={isCheckingStatus || isSubmitting}
                radius="none"
                className="flex-1 h-9 rounded-sm border border-[#C6A76B] bg-transparent text-[#C6A76B] hover:bg-[#C6A76B]/10 text-xs tracking-[0.14em] uppercase"
                startContent={
                  isCheckingStatus ? (
                    <Spinner size="sm" color="primary" />
                  ) : (
                    <SearchCheck className="h-3.5 w-3.5" />
                  )
                }
              >
                {isCheckingStatus ? 'Checking...' : 'Check Order Status'}
              </Button>
              <Button
                onPress={() => onPlaceOrder()}
                isDisabled={isSubmitting || isCheckingStatus}
                radius="none"
                className="flex-1 h-9 rounded-sm bg-[#25221D] border border-[#39332A] text-[#F3EBDD] hover:border-[#C6A76B] text-xs tracking-[0.14em] uppercase"
                startContent={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Retry Same Checkout
              </Button>
            </div>
          </div>
        )}

        {/* Standard Error Banner */}
        {isError && errorMessage && (
          <div className="border border-[#C16B60]/60 bg-[#25221D] p-4 rounded-sm space-y-3">
            <p className="text-xs text-[#C16B60] leading-relaxed">{errorMessage}</p>
            <div className="flex gap-2.5">
              <Button
                onPress={onCheckStatus}
                isDisabled={isCheckingStatus || isSubmitting}
                radius="none"
                size="sm"
                className="rounded-sm border border-[#39332A] bg-[#11100E] text-[#F3EBDD] text-[11px] tracking-[0.14em] uppercase"
              >
                Check Status
              </Button>
              {!hasUnresolvedAttempt && (
                <Button
                  onPress={onResetCheckout}
                  isDisabled={isSubmitting}
                  radius="none"
                  size="sm"
                  className="rounded-sm border border-[#39332A] bg-transparent text-[#A69D90] hover:text-[#F3EBDD] text-[11px] tracking-[0.14em] uppercase"
                >
                  Clear Checkout
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Primary Place Order Action */}
        {!isEmpty && !isAuthenticated ? (
          <div className="space-y-2.5">
            <Link
              href="/login?redirect=/"
              className="flex w-full h-12 items-center justify-center rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] font-medium text-xs tracking-[0.2em] uppercase transition-colors"
            >
              Sign In to Place Order
            </Link>
            <Link
              href="/register?redirect=/"
              className="flex w-full h-10 items-center justify-center rounded-sm border border-[#39332A] bg-[#11100E] text-[#F3EBDD] hover:border-[#C6A76B] text-xs tracking-[0.16em] uppercase transition-colors"
            >
              Create Account
            </Link>
          </div>
        ) : (
          <Button
            onPress={() => onPlaceOrder()}
            isDisabled={isEmpty || isSubmitting || isCheckingStatus}
            radius="none"
            className="w-full h-12 rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] disabled:opacity-45 font-medium text-xs tracking-[0.2em] uppercase"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2.5">
                <Spinner size="sm" color="default" />
                Processing Protected Order...
              </span>
            ) : isTimedOut ? (
              'Retry Place Order (Same Key)'
            ) : (
              'Place Order'
            )}
          </Button>
        )}

        {/* Discreet Concurrency & Timeout Verification Controls (authenticated only) */}
        {!isEmpty && isAuthenticated && (
          <div className="border-t border-[#39332A] pt-4">
            <button
              type="button"
              onClick={() => setShowLab((prev) => !prev)}
              className="flex w-full items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#A69D90] hover:text-[#F3EBDD]"
            >
              <span>Idempotency Verification Tools</span>
              {showLab ? (
                <ChevronUp className="h-3.5 w-3.5 text-[#C6A76B]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#C6A76B]" />
              )}
            </button>

            {showLab && (
              <div className="mt-3 space-y-2.5 border border-[#39332A] bg-[#11100E] p-3.5 rounded-sm">
                <p className="text-[11px] leading-relaxed text-[#A69D90]">
                  Verify backend &amp; client safeguards live using the active Checkout ID:
                </p>
                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    radius="none"
                    isDisabled={isSubmitting || isCheckingStatus}
                    onPress={onSimulateTimeout}
                    className="h-9 justify-start rounded-sm border border-[#39332A] bg-[#1B1916] text-[#F3EBDD] hover:border-[#C6A76B] text-[11px] tracking-[0.12em] uppercase"
                    startContent={<Clock className="h-3.5 w-3.5 text-[#C6A76B]" />}
                  >
                    Simulate Client Timeout (1ms)
                  </Button>
                  <Button
                    size="sm"
                    radius="none"
                    isDisabled={isSubmitting || isCheckingStatus}
                    onPress={onRunSimultaneousTest}
                    className="h-9 justify-start rounded-sm border border-[#39332A] bg-[#1B1916] text-[#F3EBDD] hover:border-[#C6A76B] text-[11px] tracking-[0.12em] uppercase"
                    startContent={<Zap className="h-3.5 w-3.5 text-[#C6A76B]" />}
                  >
                    Fire 5× Simultaneous Requests
                  </Button>
                </div>

                {simulationReport && (
                  <div className="mt-2 border-t border-[#39332A] pt-2.5 space-y-1.5">
                    <p className="text-[10px] tracking-[0.15em] uppercase text-[#82966A]">
                      5× Concurrency Result: {simulationReport.uniqueOrderIds.length} Unique Order Created
                    </p>
                    <ul className="space-y-1 font-mono text-[11px] text-[#A69D90]">
                      {simulationReport.results.map((r) => (
                        <li key={r.attempt} className="flex justify-between">
                          <span>Req #{r.attempt}</span>
                          <span
                            className={
                              r.status === 201
                                ? 'text-[#82966A]'
                                : r.status === 200
                                ? 'text-[#C6A76B]'
                                : 'text-[#C16B60]'
                            }
                          >
                            {r.status}{' '}
                            {r.status === 201
                              ? '(Created)'
                              : r.status === 200
                              ? '(Duplicate Prevented)'
                              : `(${r.error || 'Error'})`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
