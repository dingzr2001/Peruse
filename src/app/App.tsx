import { Providers } from './providers';

/**
 * Application root. Wraps the entire app in shared providers
 * and will host the top-level layout/routing once those are built.
 */
export function App() {
  return (
    <Providers>
      <div className="flex h-screen w-screen items-center justify-center bg-white text-gray-500">
        Peruse — loading…
      </div>
    </Providers>
  );
}
