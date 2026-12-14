import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

let worker: ReturnType<typeof setupWorker> | null = null;
let startPromise: Promise<unknown> | null = null;

export function startMockApi(): Promise<unknown> {
  if (startPromise) return startPromise;
  worker = setupWorker(...handlers);
  startPromise = worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
    quiet: true,
  });
  return startPromise;
}
