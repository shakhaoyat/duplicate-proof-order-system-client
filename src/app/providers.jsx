'use client';

import { HeroUIProvider } from '@heroui/react';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';

export function Providers({ children }) {
  return (
    <HeroUIProvider>
      <AuthProvider>{children}</AuthProvider>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1B1916',
            color: '#F3EBDD',
            border: '1px solid #39332A',
            borderRadius: '4px',
            fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif',
          },
        }}
      />
    </HeroUIProvider>
  );
}
