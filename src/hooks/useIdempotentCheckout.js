'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ApiError,
  checkOrderByCheckoutId,
  placeOrder as apiPlaceOrder,
} from '@/services/api';
import {
  clearCheckoutSession,
  generateCheckoutId,
  loadCheckoutSession,
  saveCheckoutSession,
} from '@/utils/checkoutStorage';

/**
 * Manages cart state and duplicate-proof checkout protection:
 * 1. React useState for loading/status UI state.
 * 2. React useRef synchronous lock to block rapid double-clicks before re-render.
 * 3. Stable checkoutId (crypto.randomUUID()) generated once per checkout session.
 * 4. sessionStorage persistence across page refreshes and login redirects.
 * 5. Timeout / disconnect preservation + checkout status recovery.
 */
export function useIdempotentCheckout({
  isAuthenticated,
  onAuthRequired,
  onSessionExpired,
  onOrderResolved,
}) {
  const [hydrated, setHydrated] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [checkoutId, setCheckoutId] = useState(null);
  // 'idle' | 'in_flight' | 'timed_out' | 'error' | 'resolved'
  const [checkoutStatus, setCheckoutStatus] = useState('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isDuplicateResult, setIsDuplicateResult] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [simulationReport, setSimulationReport] = useState(null);

  const submissionLockRef = useRef(false);

  useEffect(() => {
    const saved = loadCheckoutSession();
    if (saved) {
      setCartItems(Array.isArray(saved.cartItems) ? saved.cartItems : []);
      setCheckoutId(saved.checkoutId || null);
      const restoredStatus =
        saved.checkoutStatus === 'in_flight'
          ? 'timed_out'
          : saved.checkoutStatus || 'idle';
      setCheckoutStatus(restoredStatus);
      setConfirmedOrder(saved.confirmedOrder || null);
      setIsDuplicateResult(Boolean(saved.isDuplicateResult));
      setErrorMessage(
        saved.checkoutStatus === 'in_flight'
          ? 'Page refreshed during an active checkout. Your Checkout ID was preserved — check status or retry safely.'
          : saved.errorMessage || ''
      );
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!checkoutId && cartItems.length === 0 && !confirmedOrder) {
      clearCheckoutSession();
      return;
    }
    saveCheckoutSession({
      checkoutId,
      cartItems,
      checkoutStatus,
      confirmedOrder,
      isDuplicateResult,
      errorMessage,
      updatedAt: Date.now(),
    });
  }, [
    hydrated,
    checkoutId,
    cartItems,
    checkoutStatus,
    confirmedOrder,
    isDuplicateResult,
    errorMessage,
  ]);

  const hasUnresolvedAttempt =
    checkoutStatus === 'in_flight' || checkoutStatus === 'timed_out';

  const ensureCheckoutId = useCallback(() => {
    if (checkoutId) return checkoutId;
    const freshId = generateCheckoutId();
    setCheckoutId(freshId);
    return freshId;
  }, [checkoutId]);

  const addToCart = useCallback(
    (product, quantityToAdd = 1) => {
      if (checkoutStatus === 'resolved') {
        toast.error('Please start a new order before adding items.');
        return;
      }
      if (hasUnresolvedAttempt) {
        toast.error(
          'Resolve or verify your current checkout before modifying items.'
        );
        return;
      }
      if (!product || product.stock <= 0) {
        toast.error('This piece is currently out of stock.');
        return;
      }

      if (!checkoutId) {
        setCheckoutId(generateCheckoutId());
      }

      setErrorMessage('');
      setCheckoutStatus('idle');

      setCartItems((prev) => {
        const existing = prev.find((item) => item.productId === product._id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantityToAdd);
          if (nextQty === existing.quantity) {
            toast.warning(`Maximum available stock (${product.stock}) reached.`);
            return prev;
          }
          toast.success(`Updated ${product.name} quantity to ${nextQty}`);
          return prev.map((item) =>
            item.productId === product._id ? { ...item, quantity: nextQty } : item
          );
        }

        const clampedQty = Math.min(product.stock, Math.max(1, quantityToAdd));
        toast.success(`Added ${product.name} to bag`);
        return [
          ...prev,
          {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            maxStock: product.stock,
            quantity: clampedQty,
          },
        ];
      });
    },
    [checkoutId, checkoutStatus, hasUnresolvedAttempt]
  );

  const updateCartQuantity = useCallback(
    (productId, nextQuantity) => {
      if (hasUnresolvedAttempt || checkoutStatus === 'resolved') {
        toast.error('Current checkout is locked until resolved.');
        return;
      }
      setErrorMessage('');
      setCheckoutStatus('idle');

      setCartItems((prev) => {
        if (nextQuantity <= 0) {
          const filtered = prev.filter((item) => item.productId !== productId);
          if (filtered.length === 0) {
            setCheckoutId(null);
          }
          return filtered;
        }
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(item.maxStock || 99, nextQuantity) }
            : item
        );
      });
    },
    [checkoutStatus, hasUnresolvedAttempt]
  );

  const removeFromCart = useCallback(
    (productId) => {
      if (hasUnresolvedAttempt || checkoutStatus === 'resolved') {
        toast.error('Current checkout is locked until resolved.');
        return;
      }
      setCartItems((prev) => {
        const filtered = prev.filter((item) => item.productId !== productId);
        if (filtered.length === 0) {
          setCheckoutId(null);
        }
        return filtered;
      });
    },
    [checkoutStatus, hasUnresolvedAttempt]
  );

  const submitOrder = useCallback(
    async ({ timeoutMs = 12000 } = {}) => {
      if (submissionLockRef.current) {
        toast.info('Order submission is already in progress.');
        return null;
      }

      if (!isAuthenticated) {
        toast.info('Please sign in to place your order.');
        if (onAuthRequired) onAuthRequired();
        return null;
      }

      if (cartItems.length === 0) {
        toast.error('Your shopping bag is empty.');
        return null;
      }

      if (checkoutStatus === 'resolved' && confirmedOrder) {
        toast.info('This checkout has already been completed.');
        return confirmedOrder;
      }

      submissionLockRef.current = true;
      setIsSubmitting(true);
      setCheckoutStatus('in_flight');
      setErrorMessage('');

      const activeCheckoutId = ensureCheckoutId();
      const payloadItems = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      try {
        const { data } = await apiPlaceOrder({
          items: payloadItems,
          checkoutId: activeCheckoutId,
          timeoutMs,
        });

        setConfirmedOrder(data.order);
        setIsDuplicateResult(Boolean(data.duplicate));
        setCheckoutStatus('resolved');

        if (data.duplicate) {
          toast.info('Duplicate prevented — existing confirmed order returned.');
        } else {
          toast.success('Order placed successfully.');
        }

        if (onOrderResolved) {
          onOrderResolved(data.order);
        }
        return data.order;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          // Preserve checkoutId and cart so user can finish checkout after re-login
          setCheckoutStatus('idle');
          if (onSessionExpired) onSessionExpired('/');
          return null;
        }
        if (err instanceof ApiError && (err.isTimeout || err.isNetworkError)) {
          setCheckoutStatus('timed_out');
          setErrorMessage(err.message);
          toast.warning(
            'Connection interrupted — Checkout ID preserved. Check order status before retrying.'
          );
        } else {
          setCheckoutStatus('error');
          const msg = err?.message || 'Unable to place order';
          setErrorMessage(msg);
          toast.error(msg);
        }
        return null;
      } finally {
        submissionLockRef.current = false;
        setIsSubmitting(false);
      }
    },
    [
      isAuthenticated,
      cartItems,
      checkoutStatus,
      confirmedOrder,
      ensureCheckoutId,
      onAuthRequired,
      onSessionExpired,
      onOrderResolved,
    ]
  );

  const verifyCurrentCheckoutStatus = useCallback(async () => {
    if (!checkoutId || isCheckingStatus) return null;

    if (!isAuthenticated) {
      toast.info('Please sign in to verify your checkout status.');
      if (onAuthRequired) onAuthRequired();
      return null;
    }

    setIsCheckingStatus(true);
    try {
      const { data } = await checkOrderByCheckoutId({
        checkoutId,
      });

      setConfirmedOrder(data.order);
      setIsDuplicateResult(true);
      setCheckoutStatus('resolved');
      setErrorMessage('');
      toast.success('Existing order found for this Checkout ID.');

      if (onOrderResolved) {
        onOrderResolved(data.order);
      }
      return data.order;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        if (onSessionExpired) onSessionExpired('/');
        return null;
      }
      if (err instanceof ApiError && err.status === 404) {
        setCheckoutStatus('idle');
        setErrorMessage(
          'No order exists on the server for this Checkout ID yet. You may safely retry placing the order.'
        );
        toast.info('No order recorded yet — safe to retry with the same Checkout ID.');
      } else {
        const msg = err?.message || 'Could not verify checkout status';
        setErrorMessage(msg);
        toast.error(msg);
      }
      return null;
    } finally {
      setIsCheckingStatus(false);
    }
  }, [
    checkoutId,
    isCheckingStatus,
    isAuthenticated,
    onAuthRequired,
    onSessionExpired,
    onOrderResolved,
  ]);

  const runSimultaneousStressTest = useCallback(async () => {
    if (submissionLockRef.current) return;

    if (!isAuthenticated) {
      toast.info('Please sign in to run the concurrency verification.');
      if (onAuthRequired) onAuthRequired();
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Add at least one item to bag before running the concurrency test.');
      return;
    }

    submissionLockRef.current = true;
    setIsSubmitting(true);
    setCheckoutStatus('in_flight');
    setErrorMessage('');
    setSimulationReport(null);

    const activeCheckoutId = ensureCheckoutId();
    const payloadItems = cartItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    try {
      const results = await Promise.all(
        Array.from({ length: 5 }, (_, idx) =>
          apiPlaceOrder({
            items: payloadItems,
            checkoutId: activeCheckoutId,
          })
            .then((res) => ({
              attempt: idx + 1,
              status: res.status,
              duplicate: res.data.duplicate,
              orderId: res.data.order?._id,
            }))
            .catch((err) => ({
              attempt: idx + 1,
              status: err.status || 0,
              error: err.message,
            }))
        )
      );

      if (results.every((r) => r.status === 401)) {
        setCheckoutStatus('idle');
        if (onSessionExpired) onSessionExpired('/');
        return;
      }

      const successes = results.filter((r) => r.orderId);
      const uniqueOrderIds = [...new Set(successes.map((r) => r.orderId))];

      setSimulationReport({
        checkoutId: activeCheckoutId,
        results,
        uniqueOrderIds,
      });

      if (successes.length > 0) {
        const { data } = await checkOrderByCheckoutId({
          checkoutId: activeCheckoutId,
        });
        setConfirmedOrder(data.order);
        setIsDuplicateResult(false);
        setCheckoutStatus('resolved');
        toast.success(
          `5 simultaneous requests resolved to ${uniqueOrderIds.length} unique order.`
        );
        if (onOrderResolved) {
          onOrderResolved(data.order);
        }
      } else {
        setCheckoutStatus('error');
        setErrorMessage(results[0]?.error || 'All simultaneous requests failed.');
      }
    } finally {
      submissionLockRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    isAuthenticated,
    cartItems,
    ensureCheckoutId,
    onAuthRequired,
    onSessionExpired,
    onOrderResolved,
  ]);

  const startNewCheckout = useCallback(() => {
    if (hasUnresolvedAttempt) {
      toast.error(
        'Cannot start a new checkout while an unresolved checkout is active. Verify its status first.'
      );
      return;
    }
    setCartItems([]);
    setCheckoutId(null);
    setCheckoutStatus('idle');
    setConfirmedOrder(null);
    setIsDuplicateResult(false);
    setErrorMessage('');
    setSimulationReport(null);
    clearCheckoutSession();
  }, [hasUnresolvedAttempt]);

  const totals = useMemo(() => {
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return {
      itemCount,
      subtotal,
      total: subtotal,
    };
  }, [cartItems]);

  return {
    hydrated,
    cartItems,
    checkoutId,
    checkoutStatus,
    isSubmitting,
    isCheckingStatus,
    hasUnresolvedAttempt,
    confirmedOrder,
    isDuplicateResult,
    errorMessage,
    simulationReport,
    totals,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    submitOrder,
    verifyCurrentCheckoutStatus,
    runSimultaneousStressTest,
    startNewCheckout,
  };
}
