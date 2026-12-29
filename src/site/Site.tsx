import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { useStrudel } from 'react-strudel-kit/react'
import { Package } from 'lucide-react'
import App from '../App'
import logo from '../assets/rsk-logo.png'
import githubMark from '../assets/github.svg'
import { SiteFooter } from './SiteFooter'
import { DOCS_NAV } from './navigation'
import { SectionNav } from './components'
import { PlaybackProvider } from './PlaybackProvider'
import { PlaygroundProvider } from './PlaygroundProvider'
import { HomePage } from './pages/HomePage'
import { DocsPage } from './pages/DocsPage'
import { InstallationPage } from './pages/InstallationPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { usePageMetadata } from './usePageMetadata'
import { ApiPage } from './pages/ApiPage'
import { BassPage, HiHatPage, KeysPage, KickPage, LeadPage, PadPage, SnarePage } from './pages/cookbook'
import { DanceMonkeyPage } from './pages/DanceMonkeyPage'
import {
  BackbeatPage, BassLinePage, ChordsPage, FourOnTheFloorPage, HiHatAccentsPage, HousePage, LayerASongPage, LofiPage, SimpleMelodyPage,
} from './pages/examples'
import { ReactMixerPage } from './pages/ReactMixerPage'
import { LessonPage } from './pages/LessonPage'
import { MakeBeatPage } from './pages/MakeBeatPage'
import { AddBassPage } from './pages/AddBassPage'
import { LayerPartsPage } from './pages/LayerPartsPage'
import { ControlReactPage } from './pages/ControlReactPage'
import { ROUTES, followSiteLink, href, useRoute } from './router'
import type { RoutePath } from './router'
import './site.css'

const SECTIONS: readonly { label: string, path: RoutePath }[] = [
  { label: 'Home', path: ROUTES.home },
  { label: 'Docs', path: ROUTES.docs },
  { label: 'Playground', path: ROUTES.playground },
]

const PAGES = {
  [ROUTES.home]: HomePage,
  [ROUTES.docs]: DocsPage,
  [ROUTES.installation]: InstallationPage,
  [ROUTES.firstSong]: LessonPage,
  [ROUTES.makeBeat]: MakeBeatPage,
  [ROUTES.addBass]: AddBassPage,
  [ROUTES.layerParts]: LayerPartsPage,
  [ROUTES.controlReact]: ControlReactPage,
  [ROUTES.kick]: KickPage,
  [ROUTES.snare]: SnarePage,
  [ROUTES.hiHat]: HiHatPage,
  [ROUTES.bass]: BassPage,
  [ROUTES.keys]: KeysPage,
  [ROUTES.lead]: LeadPage,
  [ROUTES.pad]: PadPage,
  [ROUTES.simpleMelody]: SimpleMelodyPage,
  [ROUTES.fourOnTheFloor]: FourOnTheFloorPage,
  [ROUTES.backbeat]: BackbeatPage,
  [ROUTES.hiHatAccents]: HiHatAccentsPage,
  [ROUTES.bassLine]: BassLinePage,
  [ROUTES.chords]: ChordsPage,
  [ROUTES.layerASong]: LayerASongPage,
  [ROUTES.reactMixer]: ReactMixerPage,
  [ROUTES.lofi]: LofiPage,
  [ROUTES.house]: HousePage,
  [ROUTES.api]: ApiPage,
  [ROUTES.danceMonkey]: DanceMonkeyPage,
  [ROUTES.playground]: App,
} satisfies Record<RoutePath, ComponentType>

/** Slides one underline to the current section instead of jumping between links. */
const useNavIndicator = (route: RoutePath | null) => {
  const nav = useRef<HTMLElement>(null)
  const [bar, setBar] = useState<{ left: number, width: number } | null>(null)
  useLayoutEffect(() => {
    const element = nav.current
    if (!element) return
    const measure = () => {
      const active = element.querySelector<HTMLElement>('[aria-current="page"]')
      setBar(active ? { left: active.offsetLeft, width: active.offsetWidth } : null)
      // On narrow screens the nav scrolls sideways; keep the current section in view.
      if (active && (active.offsetLeft < element.scrollLeft || active.offsetLeft + active.offsetWidth > element.scrollLeft + element.clientWidth)) {
        element.scrollLeft = active.offsetLeft
      }
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    // Web fonts and narrow layouts change link widths after the first measure.
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [route])
  return { nav, bar }
}

export function Site({ initialRoute }: { initialRoute?: RoutePath | null }) {
  const content = useRef<HTMLElement>(null)
  const route = useRoute(initialRoute)
  const { stop } = useStrudel()
  const Page = route === null ? NotFoundPage : PAGES[route]
  const standalone = route === null || route === ROUTES.home || route === ROUTES.playground
  const { nav, bar } = useNavIndicator(route)
  usePageMetadata(route)

  // Leaving a page always stops its music; the next page waits for its own Play.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    return () => stop()
  }, [route, stop])

  return (
    <PlaybackProvider><PlaygroundProvider>
      <div className={`site${route === ROUTES.home ? ' site-home' : ''}`} onClick={followSiteLink}>
        <a className="skip-link" href="#content" onClick={(event) => {
          // Move focus without adding a browser-history entry.
          event.preventDefault()
          content.current?.focus({ preventScroll: true })
          window.scrollTo(0, 0)
        }}>Skip to content</a>
        <header className="site-header"><div className="site-header-inner">
          <a className="brand-logo" href={href(ROUTES.home)} aria-label="react-strudel-kit home"><img src={logo} alt="" width={86} height={28} /><span className="brand-name">react-strudel-kit</span></a>
          <nav className="site-nav" aria-label="Sections" ref={nav}>
            {SECTIONS.map((section) => <a key={section.path} href={href(section.path)} aria-label={section.label} aria-current={(section.path === ROUTES.docs ? !standalone : route === section.path) ? 'page' : undefined}>{section.label}</a>)}
            {bar && <span className="site-nav-bar" aria-hidden="true" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />}
          </nav>
          <nav className="header-projects" aria-label="Package links">
            <a href="https://github.com/ngvihoa/react-strudel-kit" aria-label="GitHub repository" title="GitHub repository" target="_blank" rel="noreferrer noopener"><img src={githubMark} width={18} height={18} alt="" /><span>GitHub</span></a>
            <a href="https://www.npmjs.com/package/react-strudel-kit" aria-label="npm package" title="npm package" target="_blank" rel="noreferrer noopener"><Package size={18} aria-hidden="true" /><span>npm</span></a>
          </nav>
        </div></header>
        <main id="content" ref={content} tabIndex={-1} className={route === ROUTES.playground ? 'site-main site-main-playground' : 'site-main'}>
          {standalone ? <Page key={route} /> : <div className="docs">
            <div className="docs-nav"><SectionNav groups={DOCS_NAV} current={route!} label="Documentation" /></div>
            <div className="docs-content"><Page key={route} /><SiteFooter /></div>
          </div>}
        </main>
        {standalone && <SiteFooter />}
      </div>
    </PlaygroundProvider></PlaybackProvider>
  )
}
