'use client';

import { Button, Spinner } from '@heroui/react';
import { ProductCard } from './ProductCard';

export function ProductListing({
  products,
  isLoading,
  error,
  onRetry,
  onAddToCart,
  cartLocked,
}) {
  if (isLoading) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center border border-[#39332A] bg-[#1B1916] rounded-sm p-10">
        <Spinner color="primary" size="md" />
        <p className="mt-4 text-xs tracking-[0.18em] uppercase text-[#A69D90]">
          Curating Footwear Collection
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-[#C16B60]/50 bg-[#1B1916] rounded-sm p-8 text-center">
        <p className="font-serif text-xl text-[#F3EBDD]">Unable to load collection</p>
        <p className="mt-2 text-sm text-[#A69D90]">{error}</p>
        <Button
          onPress={onRetry}
          radius="none"
          className="mt-5 rounded-sm border border-[#C6A76B] bg-transparent text-[#C6A76B] hover:bg-[#C6A76B]/10 text-xs tracking-[0.16em] uppercase"
        >
          Retry Connection
        </Button>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="border border-[#39332A] bg-[#1B1916] rounded-sm p-10 text-center">
        <p className="font-serif text-xl text-[#F3EBDD]">No footwear available</p>
      </div>
    );
  }

  return (
    <section aria-labelledby="collection-heading">
      <div className="mb-6 flex items-end justify-between border-b border-[#39332A] pb-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#C6A76B]">
            Private Release
          </p>
          <h1
            id="collection-heading"
            className="mt-1 font-serif text-3xl font-medium tracking-wide text-[#F3EBDD]"
          >
            Signature Footwear
          </h1>
        </div>
        <span className="text-xs tracking-[0.14em] uppercase text-[#A69D90]">
          {products.length} {products.length === 1 ? 'Piece' : 'Pieces'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onAddToCart={onAddToCart}
            disabled={cartLocked}
          />
        ))}
      </div>
    </section>
  );
}
