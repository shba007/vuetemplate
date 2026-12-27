import { afterEach, describe, expect, it } from 'vite-plus/test'
import { useGoogleAnalytics } from '../composables/useGoogleAnalytics'

describe('useGoogleAnalytics', () => {
  afterEach(() => {
    delete window.dataLayer
    delete window.gtag
    document.head.querySelectorAll('script').forEach((script) => script.remove())
  })

  it('queues events in the format gtag.js processes', () => {
    const { trackEvent } = useGoogleAnalytics({ measurementId: 'G-TEST', enableInDev: true })
    trackEvent('signup', { plan: 'free' })

    const queued = window.dataLayer ?? []
    expect(queued.map((entry) => Object.prototype.toString.call(entry))).toEqual(
      Array(3).fill('[object Arguments]'),
    )
    expect(Array.from(queued[2] as ArrayLike<unknown>)).toEqual([
      'event',
      'signup',
      { plan: 'free' },
    ])
  })

  it('stays off without a measurement ID', () => {
    const { isConfigured, trackEvent } = useGoogleAnalytics({ measurementId: '' })
    trackEvent('signup')

    expect(isConfigured).toBe(false)
    expect(window.dataLayer).toBeUndefined()
  })
})