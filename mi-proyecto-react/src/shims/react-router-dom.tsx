import React, { useContext, useEffect, useState } from 'react'

type NavigateFn = (to: string) => void

const RouterContext = React.createContext<{ path: string; navigate: NavigateFn } | undefined>(undefined)

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate: NavigateFn = (to) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, '', to)
      // notify listeners
      window.dispatchEvent(new PopStateEvent('popstate'))
      setPath(to)
    }
  }

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>
}

export function Routes({ children }: { children: React.ReactNode }) {
  const ctx = useContext(RouterContext)
  if (!ctx) return null
  let match: React.ReactNode = null
  React.Children.forEach(children, (child: any) => {
    if (!child) return
    const { path: p, element } = child.props
    if (p === ctx.path && match === null) match = element
  })
  return <>{match}</>
}

export function Route(_props: { path: string; element: React.ReactNode }) {
  // This component is handled by Routes; it itself renders nothing
  return null
}

export function Link({ to, children, ...rest }: any) {
  const ctx = useContext(RouterContext)
  if (!ctx) return <a href={to} {...rest}>{children}</a>
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        e.preventDefault()
        ctx.navigate(to)
      }}
    >
      {children}
    </a>
  )
}

export function useNavigate() {
  const ctx = useContext(RouterContext)
  if (!ctx) return (() => {}) as NavigateFn
  return ctx.navigate
}

export default {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
}
