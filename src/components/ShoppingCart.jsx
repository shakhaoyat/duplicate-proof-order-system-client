'use client';

import { Minus, Plus, Trash2, Lock } from 'lucide-react';
import { formatTaka } from '@/utils/formatCurrency';

export function ShoppingCart({
  items,
  locked,
  onUpdateQuantity,
  onRemoveItem,
}) {
  return (
    <div className="border border-[#39332A] bg-[#1B1916] rounded-sm">
      <div className="flex items-center justify-between border-b border-[#39332A] px-6 py-4">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#A69D90]">
            Selection
          </p>
          <h2 className="font-serif text-xl text-[#F3EBDD]">Shopping Bag</h2>
        </div>
        {locked && (
          <span className="inline-flex items-center gap-1.5 border border-[#C6A76B]/40 bg-[#25221D] px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-[#C6A76B] rounded-sm">
            <Lock className="h-3 w-3" />
            Session Locked
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm text-[#A69D90]">
            Your bag is empty. Select a pair from the collection to begin a protected checkout.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#39332A]">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-4 px-6 py-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden border border-[#39332A] bg-[#11100E] rounded-sm">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-serif text-base text-[#F3EBDD]">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#C6A76B]">
                  {formatTaka(item.price)} each
                </p>

                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex items-center border border-[#39332A] bg-[#11100E] rounded-sm">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                      disabled={locked}
                      aria-label={`Decrease ${item.name} quantity`}
                      className="flex h-7 w-7 items-center justify-center text-[#A69D90] hover:text-[#F3EBDD] disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-7 text-center font-mono text-xs text-[#F3EBDD]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                      disabled={locked || item.quantity >= (item.maxStock || 99)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="flex h-7 w-7 items-center justify-center text-[#A69D90] hover:text-[#F3EBDD] disabled:opacity-40"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.productId)}
                    disabled={locked}
                    aria-label={`Remove ${item.name}`}
                    className="text-[#A69D90] hover:text-[#C16B60] disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <p className="font-sans text-sm font-medium text-[#F3EBDD]">
                  {formatTaka(item.price * item.quantity)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
