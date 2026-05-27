import type { ReactNode } from 'react';

/** Props for the root Providers component. */
export type ProvidersProps = {
  children: ReactNode;
};

/**
 * Composes all app-level React context providers.
 * Add providers here (e.g. query client, theme) as features are built out.
 */
export function Providers({ children }: ProvidersProps) {
  return <>{children}</>;
}
