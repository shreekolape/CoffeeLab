import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

type Loader = () => Promise<{ default: ComponentType }>
export type RouteDef = { path: string; load: Loader; Component: LazyExoticComponent<ComponentType> }

const def = (path: string, load: Loader): RouteDef => ({ path, load, Component: lazy(load) })

export const routes: RouteDef[] = [
  def('/', () => import('./pages/Home')),
  def('/menu', () => import('./pages/Menu')),
  def('/visit', () => import('./pages/Visit')),
  def('/owners', () => import('./pages/Owners')),
]

export const notFoundRoute = def('*', () => import('./pages/NotFound'))

export const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

/** Fetch the code chunk for a pathname (used to preload while the curtain covers the screen). */
export function preloadRoute(pathname: string): Promise<unknown> {
  const route = routes.find((r) => r.path === normalizePath(pathname)) ?? notFoundRoute
  return route.load().catch(() => undefined)
}
