import { defineConfig } from 'vitest/config';

// The Angular unit-test builder defaults to `isolate: false`. With few CPUs
// (e.g. the 2-vCPU GitHub runner) several spec files share one worker and its
// module cache, so `vi.mock()` of third-party packages (socket.io-client,
// canvas-confetti) is ignored when another spec already loaded the real module.
export default defineConfig({
  test: {
    isolate: true,
  },
});
