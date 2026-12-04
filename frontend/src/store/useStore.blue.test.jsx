// @vitest-environment happy-dom

/* My Gym: a profile saved before blue became the default still said 'lime', openGym's old
   default, so the app came up green. Boot turns it blue once per device; green picked on purpose
   after that stays green. */
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api.js', () => ({ api: vi.fn(), setRemoteAuth: vi.fn() }))
vi.mock('./useUI.js', () => ({ useUI: { getState: () => ({ toast: vi.fn() }) } }))

import { api } from '../lib/api.js'
import { useStore, BLUE_DONE, DELOAD_DONE } from './useStore.js'

const boot = async () => {
  api.mockImplementation(async path => {
    if (path === '/api/config') return { allow_guest: true }
    if (path === '/api/me') throw Object.assign(new Error('not signed in'), { status: 401 })
    throw new Error('unexpected ' + path)
  })
  useStore.setState({ user: null, ready: false })
  await useStore.getState().boot()
}

beforeEach(() => { localStorage.clear(); api.mockReset() })

describe('the old green accent', () => {
  it('becomes blue on the first boot, and the change is saved', async () => {
    useStore.setState(s => ({ S: { ...s.S, accent: 'lime' } }))
    await boot()
    expect(useStore.getState().S.accent).toBe('sky')
    expect(localStorage.getItem(BLUE_DONE)).toBe('1')
  })
  it('green picked on purpose afterwards stays green', async () => {
    localStorage.setItem(BLUE_DONE, '1')
    useStore.setState(s => ({ S: { ...s.S, accent: 'lime' } }))
    await boot()
    expect(useStore.getState().S.accent).toBe('lime')
  })
  it('any other colour is left alone', async () => {
    useStore.setState(s => ({ S: { ...s.S, accent: 'orange' } }))
    await boot()
    expect(useStore.getState().S.accent).toBe('orange')
  })
})

// openGym 1.4.6's deload weeks replaced My Gym's own every-5th-week deload.
describe('the deload rhythm', () => {
  it('starts at every 5 weeks on the first boot of a profile that has trained', async () => {
    useStore.setState(s => ({ S: { ...s.S, workouts: [{ d: '2026-11-02', entries: [] }], deloadCycle: undefined } }))
    await boot()
    expect(useStore.getState().S.deloadCycle?.every).toBe(5)
    expect(localStorage.getItem(DELOAD_DONE)).toBe('1')
  })
  it('leaves a new profile with no workouts as it is', async () => {
    useStore.setState(s => ({ S: { ...s.S, workouts: [], deloadCycle: undefined } }))
    await boot()
    expect(useStore.getState().S.deloadCycle?.every || 0).toBe(0)
  })
  it('keeps a rhythm already chosen', async () => {
    useStore.setState(s => ({ S: { ...s.S, deloadCycle: { every: 8, from: '2026-W40' } } }))
    await boot()
    expect(useStore.getState().S.deloadCycle.every).toBe(8)
  })
  it('runs once: turned off afterwards stays off', async () => {
    localStorage.setItem(DELOAD_DONE, '1')
    useStore.setState(s => ({ S: { ...s.S, workouts: [{ d: '2026-11-02', entries: [] }], deloadCycle: undefined } }))
    await boot()
    expect(useStore.getState().S.deloadCycle?.every || 0).toBe(0)
  })
})
