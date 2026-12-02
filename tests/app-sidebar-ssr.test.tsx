import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  SidebarPanel,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  type SidebarProviderProps,
} from '../src/react/client/SidebarProvider'

/**
 * Sidebar SSR: CSS-first first paint. The server cannot know the viewport, so
 * the server HTML (and the hydration render) must be the in-flow <aside> with
 * no `data-mobile`, and a media query decides visibility until JS takes over.
 * Up to 3.5.1 the server rendered the *mobile* branch and every desktop page
 * shifted by the sidebar width after hydration (estomasystech `sidebar-space`
 * workaround, CLS ~0.18).
 */

function Probe() {
  const { isMobile } = useSidebar()
  return <span data-testid="probe">{String(isMobile)}</span>
}

function App(props: Partial<SidebarProviderProps>) {
  return (
    <SidebarProvider {...props}>
      <SidebarTrigger />
      <SidebarPanel>
        <nav>links</nav>
      </SidebarPanel>
      <Probe />
    </SidebarProvider>
  )
}

function stubViewport(desktop: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: desktop,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('SidebarProvider — server render', () => {
  it('renders the in-flow <aside> with no data-mobile, whatever the eventual viewport', () => {
    const html = renderToString(<App />)
    expect(html).toContain('<aside')
    expect(html).toContain('class="sv-app-sidebar"')
    expect(html).not.toContain('data-mobile')
    expect(html).not.toContain('data-breakpoint')
    expect(html).not.toContain('<style')
    // isMobile is false before hydration: nothing should reserve space for a
    // sidebar that is already in the HTML.
    expect(html).toContain('>false</span>')
  })

  it('emits a scoped media rule for a custom breakpoint', () => {
    const html = renderToString(<App breakpoint={768} />)
    expect(html).toContain('data-breakpoint="768"')
    expect(html).toContain('@media (width < 768px)')
    expect(html).toContain('.sv-app-shell[data-breakpoint="768"]:not([data-mobile])')
  })
})

describe('SidebarProvider — hydration', () => {
  async function hydrate(desktop: boolean, props: Partial<SidebarProviderProps> = {}) {
    const html = renderToString(<App {...props} />)
    stubViewport(desktop)
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const recoverable = vi.fn()
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    await act(async () => {
      hydrateRoot(container, <App {...props} />, { onRecoverableError: recoverable })
    })
    const errors = consoleError.mock.calls
    consoleError.mockRestore()
    return { container, recoverable, errors }
  }

  it('hydrates on desktop without a mismatch and keeps the <aside> in flow', async () => {
    const { container, recoverable, errors } = await hydrate(true)
    expect(recoverable).not.toHaveBeenCalled()
    expect(errors).toEqual([])
    const shell = container.querySelector('.sv-app-shell')!
    expect(shell.getAttribute('data-mobile')).toBe('false')
    expect(container.querySelector('aside.sv-app-sidebar')).not.toBeNull()
  })

  it('hydrates on mobile without a mismatch, then switches to the drawer', async () => {
    const { container, recoverable, errors } = await hydrate(false, { defaultOpen: false })
    expect(recoverable).not.toHaveBeenCalled()
    expect(errors).toEqual([])
    expect(container.querySelector('.sv-app-shell')!.getAttribute('data-mobile')).toBe('true')
    expect(container.querySelector('aside.sv-app-sidebar')).toBeNull()
    expect(container.querySelector('[data-testid="probe"]')!.textContent).toBe('true')
  })

  it('drops the custom-breakpoint <style> once hydrated', async () => {
    const { container, recoverable } = await hydrate(true, { breakpoint: 768 })
    expect(recoverable).not.toHaveBeenCalled()
    expect(container.querySelector('style')).toBeNull()
  })
})

describe('style.css — pre-hydration media rule', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/css/style.css'), 'utf8')

  it('hides the pre-hydration <aside> below the default 1024px breakpoint', () => {
    expect(css).toMatch(
      /@media \(width < 1024px\) \{\s*\.sv-app-shell:not\(\[data-mobile\]\):not\(\[data-breakpoint\]\):not\(\[data-collapsible='none'\]\)\s*\.sv-app-sidebar \{\s*display: none;/,
    )
  })
})
