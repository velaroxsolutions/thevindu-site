// Asks another website for something, once per build. If it doesn't answer, the answer is null,
// and whatever needed the number hides. It never falls back to an old number.
import { FAKE } from './fake.ts';

const asked = new Map<string, Promise<unknown>>();

export function once<T>(name: keyof typeof FAKE, ask: () => Promise<T | null>): Promise<T | null> {
  // The tests use made-up numbers, so they don't depend on other websites being up.
  if (process.env.FAKE_NUMBERS) return Promise.resolve(FAKE[name] as T);

  if (!asked.has(name)) {
    asked.set(
      name,
      ask().catch((error: Error) => {
        console.warn(`[live] ${name} didn't load, so it's hidden: ${error.message}`);
        return null;
      }),
    );
  }
  return asked.get(name) as Promise<T | null>;
}

/** Gets a page. Gives up after 8 seconds, and tries twice. */
export async function get(url: string, options: RequestInit = {}): Promise<Response> {
  const tryOnce = async () => {
    const answer = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; planet-thev)', ...options.headers },
    });
    if (!answer.ok) throw new Error(`${new URL(url).hostname} said ${answer.status}`);
    return answer;
  };
  return tryOnce().catch(tryOnce);
}
