<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAppUpdater } from './composables/useAppUpdater'
import { useDarkMode } from './composables/useDarkMode'
import { useAppNotification } from './composables/useAppNotification'
import { useGoogleAnalytics } from './composables/useGoogleAnalytics'
import { useCounterStore } from './stores/counter'

const { version } = useAppUpdater({ checkOnStartup: true, autoInstall: false })
const { isDark, toggleDark } = useDarkMode()
const { isSupported: isNotificationSupported, sendNotification } = useAppNotification()
const counter = useCounterStore()
const { trackEvent } = useGoogleAnalytics()

const activeTab = ref<'app' | 'updater' | 'theme' | 'pwa'>('app')
const copiedCli = ref(false)
const copiedCode = ref(false)

const cliCommand = 'bunx giget@latest gh:shba007/vuetemplate#main my-app'

const codeTabs = [
  {
    id: 'app' as const,
    label: 'Minimal',
    file: 'src/App.vue',
    code: [
      '<script setup lang="ts">',
      "import { useCounterStore } from '@/stores/counter'",
      'const counter = useCounterStore()',
      '<' + '/script>',
      '',
      '<template>',
      '  <button @click="counter.increment">',
      '    Count: {{ counter.count }}',
      '  </button>',
      '</template>',
    ].join('\n'),
  },
  {
    id: 'updater' as const,
    label: 'Updater',
    file: 'src/composables/useAppUpdater.ts',
    code: `const {
  version,
  updateAvailable,
  downloadAndInstall,
} = useAppUpdater({
  checkOnStartup: true,
  autoInstall: false,
})`,
  },
  {
    id: 'theme' as const,
    label: 'Theme',
    file: 'src/composables/useDarkMode.ts',
    code: `import { useDark, useToggle } from '@vueuse/core'

export function useDarkMode() {
  const isDark = useDark()
  const toggleDark = useToggle(isDark)
  return { isDark, toggleDark }
}`,
  },
  {
    id: 'pwa' as const,
    label: 'PWA',
    file: 'vite.config.ts',
    code: `VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'VueTemplate',
    theme_color: '#000000',
    background_color: '#000000',
    display: 'standalone',
  },
})`,
  },
]

const currentTab = computed(
  () => codeTabs.find((tab) => tab.id === activeTab.value) ?? codeTabs[0]!,
)

onMounted(async () => {
  console.log('App Version', version.value)
})

const handleNotify = () => {
  trackEvent('test_notification_click')
  sendNotification({
    title: 'VueTemplate',
    body: 'Web Notifications are active!',
  })
}

const copyText = async (value: string, target: 'cli' | 'code') => {
  try {
    await navigator.clipboard.writeText(value)
    if (target === 'cli') {
      copiedCli.value = true
      setTimeout(() => {
        copiedCli.value = false
      }, 1800)
    } else {
      copiedCode.value = true
      setTimeout(() => {
        copiedCode.value = false
      }, 1800)
    }
  } catch {
    // Clipboard unavailable in restricted contexts
  }
}
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-white text-black dark:bg-black dark:text-white transition-colors"
  >
    <!-- Sticky frosted header -->
    <header
      class="sticky top-0 z-50 h-16 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-black/80 backdrop-blur-md"
    >
      <div
        class="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <a href="#" class="flex items-center gap-2.5 shrink-0">
          <img :src="'/logo.svg'" alt="VueTemplate Logo" class="h-7 w-7 shrink-0 dark:invert" />
          <span class="text-base font-bold tracking-tight">VueTemplate</span>
          <span
            class="hidden sm:inline-flex items-center px-1.5 py-0.5 font-mono text-[11px] font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-sm"
          >
            v{{ version ?? '0.0.8' }}
          </span>
        </a>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            :aria-label="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            @click="toggleDark()"
          >
            <svg
              v-if="isDark"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              class="h-4 w-4 shrink-0"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              class="h-4 w-4 shrink-0"
            >
              <path
                d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-16a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1Zm0 18a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1ZM4.22 4.22a1 1 0 0 1 1.42 0l.7.7a1 1 0 0 1-1.41 1.42l-.71-.71a1 1 0 0 1 0-1.41Zm13.44 13.44a1 1 0 0 1 1.41 0l.71.71a1 1 0 0 1-1.42 1.41l-.7-.7a1 1 0 0 1 0-1.42ZM2 12a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1Zm18 0a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2h-1a1 1 0 0 1-1-1ZM4.22 19.78a1 1 0 0 1 0-1.41l.71-.71a1 1 0 1 1 1.41 1.42l-.7.7a1 1 0 0 1-1.42 0ZM17.66 6.34a1 1 0 0 1 0-1.42l.7-.7a1 1 0 1 1 1.42 1.41l-.71.71a1 1 0 0 1-1.41 0Z"
              />
            </svg>
          </button>

          <a
            href="https://github.com/shba007/vuetemplate"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Repository"
            title="GitHub Repository"
            class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              class="h-4 w-4 shrink-0"
            >
              <path
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>

    <!-- Hero with subtle atmospheric wash -->
    <main
      class="relative flex flex-1 items-center overflow-hidden border-b border-neutral-200 dark:border-neutral-800 bg-linear-to-b from-neutral-100/80 dark:from-neutral-900/60 to-transparent"
    >
      <div class="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <!-- Left hero stack -->
          <div class="space-y-7">
            <span
              class="inline-flex items-center gap-2 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3.5 py-1 text-xs font-semibold tracking-wide text-black dark:text-white"
            >
              <span>Tauri v2 + Vite-Plus Ready</span>
            </span>

            <div class="space-y-4">
              <h1 class="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
                The Cross-Platform Vue Starter
              </h1>
              <p
                class="max-w-xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg"
              >
                Build fast, production-ready apps for web, desktop, and mobile. Powered by Vue 3,
                Tailwind CSS v4, Vite-Plus, and Tauri v2 — preconfigured out of the box.
              </p>
            </div>

            <!-- Interactive CTA row -->
            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                class="inline-flex items-center justify-center gap-2 rounded-md bg-black dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                @click="counter.increment"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-4 w-4 shrink-0"
                >
                  <path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2h6Z" />
                </svg>
                <span>Count: {{ counter.count }}</span>
              </button>

              <button
                type="button"
                class="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-5 py-2.5 text-sm font-semibold text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
                :disabled="!isNotificationSupported"
                @click="handleNotify"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-4 w-4 shrink-0"
                >
                  <path
                    d="M12 2a6 6 0 0 0-6 6v3.586l-1.707 1.707A1 1 0 0 0 5 15h14a1 1 0 0 0 .707-1.707L18 11.586V8a6 6 0 0 0-6-6Zm0 20a3 3 0 0 0 2.816-2H9.184A3 3 0 0 0 12 22Z"
                  />
                </svg>
                <span>Notify</span>
              </button>
            </div>

            <!-- CLI scaffold bar -->
            <div
              class="flex max-w-xl items-center justify-between gap-3 rounded-md border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 px-3.5 py-2.5 font-mono text-xs text-neutral-800 dark:text-neutral-200"
            >
              <span class="truncate select-all">$ {{ cliCommand }}</span>
              <button
                type="button"
                class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                :title="copiedCli ? 'Copied' : 'Copy command'"
                aria-label="Copy scaffold command"
                @click="copyText(cliCommand, 'cli')"
              >
                <svg
                  v-if="copiedCli"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-4 w-4"
                >
                  <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z" />
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-4 w-4"
                >
                  <path
                    d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <!-- Right interactive tabbed code preview card -->
          <div
            id="preview"
            class="overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950"
          >
            <div class="flex overflow-x-auto border-b border-neutral-200 dark:border-neutral-800">
              <button
                v-for="tab in codeTabs"
                :key="tab.id"
                type="button"
                class="px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2"
                :class="
                  activeTab === tab.id
                    ? 'border-black dark:border-white bg-white dark:bg-black text-black dark:text-white'
                    : 'border-transparent text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                "
                @click="activeTab = tab.id"
              >
                {{ tab.label }}
              </button>
            </div>

            <div
              class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black px-4 py-2 font-mono text-xs text-neutral-500 dark:text-neutral-400"
            >
              <span>{{ currentTab.file }}</span>
              <button
                type="button"
                class="inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                :title="copiedCode ? 'Copied' : 'Copy snippet'"
                aria-label="Copy code snippet"
                @click="copyText(currentTab.code, 'code')"
              >
                <svg
                  v-if="copiedCode"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-3.5 w-3.5"
                >
                  <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z" />
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  class="h-3.5 w-3.5"
                >
                  <path
                    d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z"
                  />
                </svg>
              </button>
            </div>

            <pre
              class="overflow-x-auto p-5 font-mono text-xs leading-6 text-neutral-800 dark:text-neutral-200"
            ><code>{{ currentTab.code }}</code></pre>
          </div>
        </div>
      </div>
    </main>

    <!-- Minimal footer -->
    <footer class="py-6">
      <div
        class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8"
      >
        <div class="flex items-center gap-2.5 text-sm text-neutral-600 dark:text-neutral-400">
          <img :src="'/logo.svg'" alt="VueTemplate Logo" class="h-5 w-5 shrink-0 dark:invert" />
          <span>VueTemplate · MIT License</span>
        </div>

        <a
          href="https://github.com/shba007/vuetemplate"
          target="_blank"
          rel="noopener noreferrer"
          class="text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
        >
          github.com/shba007/vuetemplate
        </a>
      </div>
    </footer>
  </div>
</template>