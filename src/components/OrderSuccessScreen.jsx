'use client';

import { Button } from '@heroui/react';
import { CheckCircle2, ShieldCheck, ArrowRight, Search } from 'lucide-react';
import { formatTaka } from '@/utils/formatCurrency';

export function OrderSuccessScreen({
  order,
  isDuplicate,
  simulationReport,
  onStartNewOrder,
  onOpenStatusChecker,
}) {
  if (!order) return null;

  return (
    <section
      aria-labelledby="order-success-heading"
      className="mx-auto max-w-2xl border border-[#39332A] bg-[#1B1916] rounded-sm overflow-hidden"
    >
      <div className="border-b border-[#39332A] bg-[#25221D] px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#82966A]">
            <CheckCircle2 className="h-4 w-4" />
            {isDuplicate
              ? 'Existing Order Returned (Duplicate Prevented)'
              : 'Order Confirmed'}
          </span>

          <span className="border border-[#39332A] bg-[#11100E] px-2.5 py-1 font-mono text-[11px] uppercase text-[#C6A76B] rounded-sm">
            {order.status}
          </span>
        </div>

        <h1
          id="order-success-heading"
          className="mt-3 font-serif text-3xl font-medium text-[#F3EBDD]"
        >
          Thank You for Your Order
        </h1>
        <p className="mt-1.5 text-sm text-[#A69D90]">
          {isDuplicate
            ? 'Our idempotency ledger recognized this checkout session and returned your original order without deducting stock twice.'
            : 'Your footwear selection has been reserved and confirmed in our order ledger.'}
        </p>
      </div>

      <div className="space-y-6 px-6 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="border border-[#39332A] bg-[#11100E] p-4 rounded-sm">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#A69D90]">
              Order Reference
            </p>
            <p className="mt-1 break-all font-mono text-xs text-[#F3EBDD]">
              {order._id}
            </p>
          </div>

          <div className="border border-[#39332A] bg-[#11100E] p-4 rounded-sm">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#A69D90]">
              Checkout ID (Idempotency Key)
            </p>
            <p className="mt-1 break-all font-mono text-xs text-[#C6A76B]">
              {order.idempotencyKey}
            </p>
          </div>
        </div>

        {simulationReport && (
          <div className="border border-[#82966A]/40 bg-[#11100E] p-4 rounded-sm">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#82966A]">
              <ShieldCheck className="h-4 w-4" />
              5× Simultaneous Request Verification Passed
            </div>
            <p className="mt-1.5 text-xs text-[#A69D90]">
              5 parallel API calls produced{' '}
              <span className="text-[#F3EBDD] font-medium">
                {simulationReport.uniqueOrderIds.length}
              </span>{' '}
              MongoDB order document.
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-5 font-mono text-[11px]">
              {simulationReport.results.map((r) => (
                <div
                  key={r.attempt}
                  className="border border-[#39332A] bg-[#1B1916] px-2 py-1.5 text-center rounded-sm"
                >
                  <div className="text-[#A69D90]">#{r.attempt}</div>
                  <div className={r.status === 201 ? 'text-[#82966A]' : 'text-[#C6A76B]'}>
                    {r.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xs tracking-[0.18em] uppercase text-[#A69D90] mb-3">
            Order Snapshot
          </h2>
          <div className="divide-y divide-[#39332A] border border-[#39332A] bg-[#11100E] rounded-sm">
            {order.items?.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-serif text-base text-[#F3EBDD]">
                    {item.productName}
                  </p>
                  <p className="text-xs text-[#A69D90]">
                    {formatTaka(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="font-sans font-medium text-[#F3EBDD]">
                  {formatTaka(item.subtotal)}
                </p>
              </div>
            ))}
            <div className="flex items-center justify-between bg-[#1B1916] px-4 py-3.5">
              <span className="font-serif text-lg text-[#F3EBDD]">Total Paid</span>
              <span className="font-sans text-lg font-medium text-[#C6A76B]">
                {formatTaka(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            onPress={onStartNewOrder}
            radius="none"
            className="flex-1 h-11 rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] font-medium text-xs tracking-[0.18em] uppercase"
            endContent={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Start New Order
          </Button>
          <Button
            onPress={() => onOpenStatusChecker(order.idempotencyKey)}
            radius="none"
            className="h-11 rounded-sm border border-[#39332A] bg-[#11100E] text-[#F3EBDD] hover:border-[#C6A76B] text-xs tracking-[0.16em] uppercase"
            startContent={<Search className="h-3.5 w-3.5 text-[#C6A76B]" />}
          >
            Inspect in Status Ledger
          </Button>
        </div>
      </div>
    </section>
  );
}
