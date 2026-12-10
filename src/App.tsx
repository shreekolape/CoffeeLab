import { BrowserRouter } from 'react-router-dom'
import { AppStateProvider } from './context/AppState'
import { TrayProvider } from './context/Tray'
import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { TransitionRoutes } from './components/PageTransition'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import { DemoBadge } from './components/DemoBadge'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppStateProvider>
        <TrayProvider>
        <SmoothScroll>
          <a
            href="#main"
            className="label-mono fixed left-4 top-4 z-preloader -translate-y-[200%] rounded-full bg-ember px-4 py-2 text-espresso transition-transform focus:translate-y-0"
          >
            Skip to content
          </a>
          <div className="noise">
            <Nav />
            <TransitionRoutes />
          </div>
          <DemoBadge />
          <Cursor />
          <Preloader />
        </SmoothScroll>
        </TrayProvider>
      </AppStateProvider>
    </BrowserRouter>
  )
}
