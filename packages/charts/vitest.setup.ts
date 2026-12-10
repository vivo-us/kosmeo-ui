import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";

// Any console.error a test doesn't expect fails it, so React warnings can't
// pile up unnoticed. A test that expects one mocks console.error itself.
// Installed once: files sharing an environment re-run this setup each time.
type Recorder = typeof console.error & { unexpected?: unknown[][] };
if (!(console.error as Recorder).unexpected) {
  const original = console.error;
  const unexpected: unknown[][] = [];
  console.error = Object.assign(
    (...args: unknown[]) => {
      unexpected.push(args);
      original(...args);
    },
    { unexpected }
  );
}
const unexpectedErrors = (console.error as Recorder).unexpected!;
beforeEach(() => {
  unexpectedErrors.length = 0;
});
afterEach(() => {
  if (unexpectedErrors.length === 0) return;
  const [first] = unexpectedErrors.splice(0);
  throw new Error(
    `Unexpected console.error: ${first.map(String).join(" ").slice(0, 300)}`
  );
});

// Testing Library only auto-cleans when the runner exposes a global afterEach.
afterEach(() => cleanup());
