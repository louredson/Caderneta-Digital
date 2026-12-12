import { useEffect } from 'react'

/** Dá a cada página um título próprio no separador do navegador (WCAG 2.4.2). */
export function useTitulo(titulo: string) {
  useEffect(() => { document.title = `${titulo} · Caderneta Digital` }, [titulo])
}
