import { describe, it, expect } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import App from '../App.vue'
import packageJson from '../../package.json'

describe('App', () => {
  it('mounts and renders properly', () => {
    const pinia = createPinia()
    const wrapper = mount(App, {
      global: {
        plugins: [pinia],
      },
    })
    expect(wrapper.text()).toContain('VueTemplate')
    expect(wrapper.text()).toContain('Count: 0')
  })

  it('shows the version from package.json', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia()],
      },
    })
    expect(wrapper.find('header').text()).toContain(`v${packageJson.version}`)
  })

  it('increments counter on click', async () => {
    const pinia = createPinia()
    const wrapper = mount(App, {
      global: {
        plugins: [pinia],
      },
    })
    const countBtn = wrapper.findAll('button').find((button) => button.text() === 'Count: 0')
    await countBtn?.trigger('click')
    expect(wrapper.text()).toContain('Count: 1')
  })
})