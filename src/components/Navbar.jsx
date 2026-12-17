'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@heroui/react';
import { ShoppingBag, Search, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function Navbar({ bagCount = 0 }) {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#39332A] bg-[#11100E]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 text-left focus:outline-none">
          <span className="inline-block h-2.5 w-2.5 rotate-45 border border-[#C6A76B] bg-[#C6A76B]/20" />
          <div>
            <span className="font-serif text-xl tracking-[0.18em] text-[#F3EBDD] uppercase">
              Maison Obsidian
            </span>
            <p className="text-[10px] tracking-[0.22em] text-[#A69D90] uppercase">
              Atelier Footwear
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5" aria-label="Primary navigation">
          <Link
            href="/"
            className={`px-2.5 py-1.5 text-xs tracking-[0.16em] uppercase transition-colors border-b ${
              pathname === '/'
                ? 'border-[#C6A76B] text-[#F3EBDD]'
                : 'border-transparent text-[#A69D90] hover:text-[#F3EBDD]'
            }`}
          >
            Collection
          </Link>

          <Link
            href="/orders"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs tracking-[0.16em] uppercase transition-colors border-b ${
              pathname === '/orders'
                ? 'border-[#C6A76B] text-[#F3EBDD]'
                : 'border-transparent text-[#A69D90] hover:text-[#F3EBDD]'
            }`}
          >
            <Search className="h-3.5 w-3.5 text-[#C6A76B]" />
            Orders
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {!isLoading && isAuthenticated && user ? (
            <>
              <div className="hidden md:flex items-center gap-2 border border-[#39332A] bg-[#1B1916] px-3 py-1.5 rounded-sm">
                <User className="h-3.5 w-3.5 text-[#C6A76B]" />
                <div className="leading-tight">
                  <p className="text-xs text-[#F3EBDD]">{user.name}</p>
                  <p className="text-[10px] text-[#A69D90]">{user.email}</p>
                </div>
              </div>

              <Button
                size="sm"
                variant="bordered"
                radius="none"
                onPress={logout}
                className="border-[#39332A] bg-[#1B1916] text-[#A69D90] hover:text-[#F3EBDD] hover:border-[#C6A76B] rounded-sm px-3 h-9 text-xs tracking-[0.14em] uppercase"
                startContent={<LogOut className="h-3.5 w-3.5 text-[#C6A76B]" />}
              >
                Sign Out
              </Button>
            </>
          ) : !isLoading ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs tracking-[0.14em] uppercase text-[#A69D90] hover:text-[#F3EBDD]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="border border-[#C6A76B] px-3 py-1.5 text-xs tracking-[0.14em] uppercase text-[#C6A76B] hover:bg-[#C6A76B] hover:text-[#11100E] transition-colors rounded-sm"
              >
                Register
              </Link>
            </div>
          ) : null}

          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[#39332A] bg-[#1B1916] text-[#F3EBDD] rounded-sm px-3.5 h-9 text-xs tracking-[0.14em] uppercase hover:border-[#C6A76B]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#C6A76B]" />
            Bag ({bagCount})
          </Link>
        </div>
      </div>
    </header>
  );
}
