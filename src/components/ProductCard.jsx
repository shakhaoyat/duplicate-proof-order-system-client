'use client';

import { useState } from 'react';
import { Button } from '@heroui/react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { formatTaka } from '@/utils/formatCurrency';

export function ProductCard({ product, onAddToCart, disabled }) {
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock <= 0;
  const maxSelectable = Math.max(1, product.stock);

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(maxSelectable, prev + 1));
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setQuantity(1);
  };

  return (
    <article className="flex flex-col justify-between border border-[#39332A] bg-[#1B1916] rounded-sm overflow-hidden">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#11100E] border-b border-[#39332A]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute top-3 right-3 border border-[#39332A] bg-[#11100E]/90 px-2.5 py-1 rounded-sm">
            <span
              className={`text-[11px] tracking-[0.14em] uppercase ${
                isOutOfStock
                  ? 'text-[#C16B60]'
                  : product.stock <= 5
                  ? 'text-[#C6A76B]'
                  : 'text-[#A69D90]'
              }`}
            >
              {isOutOfStock ? 'Sold Out' : `${product.stock} in stock`}
            </span>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-serif text-2xl font-medium tracking-wide text-[#F3EBDD]">
              {product.name}
            </h2>
            <span className="font-sans text-lg font-medium text-[#C6A76B] whitespace-nowrap">
              {formatTaka(product.price)}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#A69D90]">
            {product.description}
          </p>
        </div>
      </div>

      <div className="border-t border-[#39332A] bg-[#1B1916] px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div
            className="flex items-center border border-[#39332A] bg-[#11100E] rounded-sm"
            aria-label={`Select quantity for ${product.name}`}
          >
            <button
              type="button"
              onClick={handleDecrement}
              disabled={isOutOfStock || quantity <= 1 || disabled}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center text-[#A69D90] hover:text-[#F3EBDD] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-sm text-[#F3EBDD]">
              {isOutOfStock ? 0 : quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={isOutOfStock || quantity >= product.stock || disabled}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center text-[#A69D90] hover:text-[#F3EBDD] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            onPress={handleAdd}
            isDisabled={isOutOfStock || disabled}
            radius="none"
            className="flex-1 h-10 rounded-sm bg-[#C6A76B] text-[#11100E] hover:bg-[#D8BC8A] font-medium text-xs tracking-[0.16em] uppercase"
            startContent={<ShoppingBag className="h-3.5 w-3.5" />}
          >
            {isOutOfStock ? 'Unavailable' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </article>
  );
}
