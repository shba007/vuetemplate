# Testing Standard (Vue Official Methodology)

A reusable rule for writing, organizing, and running automated tests following the official Vue testing recommendations on top of Vite-Plus (`vp test` / Vitest) and `@vue/test-utils`.

> **How to Apply This Rule (Required)**
>
> - **Use the official Vue stack:** `vitest` (via `vite-plus/test`), `@vue/test-utils`, and `jsdom` (already configured in `vitest.config.ts`).
> - **Run tests in CI:** Every CI workflow must execute unit tests in non-interactive mode so broken changes fail before release.
> - **Test behavior, not implementation:** Assert rendered output, user interactions, emitted events, and state changes — not internal component variables or private methods.
> - **Keep tests deterministic & isolated:** Create a fresh Pinia instance (`createPinia()`) or mock external APIs per test so state never leaks across tests.

---

## 1. File Organization & Imports

- Place unit tests alongside or under `__tests__/` (e.g., `src/__tests__/App.spec.ts`).
- Import test APIs from `vite-plus/test` (never `vitest` directly, per `rules/MIGRATE-TOOLCHAIN.md`):
  ```ts
  import { describe, it, expect } from 'vite-plus/test'
  import { mount } from '@vue/test-utils'
  import { createPinia } from 'pinia'
  ```

## 2. Vue Testing Layers (Official Guidance)

| Layer                | Tooling                                      | Purpose                                                              |
| :------------------- | :------------------------------------------- | :------------------------------------------------------------------- |
| **Unit tests**       | `vp test` + `@vue/test-utils` + `jsdom`      | Test composables, Pinia stores, utilities, and isolated components.  |
| **Component tests**  | `@vue/test-utils` (`mount` / `shallowMount`) | Mount real SFCs, trigger user events, and verify DOM output & emits. |
| **End-to-end (E2E)** | Playwright _(when added)_                    | Verify critical user flows against the built app in a real browser.  |

## 3. CI Execution

In `.github/workflows/integrate.yml`, run tests non-interactively before linting/releasing:

```yaml
- name: ✅ Test Code
  run: bun run test:unit run
```

## 4. Lint & Quality Rules

- Follow the `vitest/*` rules enforced in `vite.config.ts`:
  - Every test must have an assertion (`vitest/expect-expect`).
  - No focused (`.only`), disabled (`.skip`), commented-out, or duplicate test titles.
  - Keep tests clean and free of unnecessary comments (`rules/NO-UNNECESSARY-COMMENTS.md`).

## 5. Verification Checklist

- [ ] Tests import from `vite-plus/test` and pass locally via `bun run test:unit run`.
- [ ] CI runs `bun run test:unit run` on pushes to `develop` (and fails the job on test failure).
- [ ] Fresh Pinia/router/mock instances are created per test.
- [ ] `bun run lint` and `bun run build` pass.