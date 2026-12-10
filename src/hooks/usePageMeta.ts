import { useEffect } from 'react'
import { site } from '../data/site'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Per-page title, description and Open Graph tags. */
export function usePageMeta({ title, description }: { title?: string; description?: string }) {
  useEffect(() => {
    const fullTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.tagline.replace(/\.$/, '')}`
    const desc = description ?? site.description
    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', window.location.origin + window.location.pathname)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
  }, [title, description])
}
