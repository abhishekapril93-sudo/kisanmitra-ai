import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppShell } from './AppShell';
import { PublicLayout } from './PublicLayout';

export function AdaptiveLayout({ title, subtitle, children }) {
  const { farmer } = useApp();

  if (farmer) {
    return (
      <AppShell title={title} subtitle={subtitle}>
        {children}
      </AppShell>
    );
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </PublicLayout>
  );
}
