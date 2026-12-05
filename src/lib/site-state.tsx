import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { getAge, isBirthday } from './age'

type SiteState = {
  /** Her age today, which is also the site's edition number. */
  age: number
  /** True on her birthday, or when previewing with ?birthday in the URL. */
  birthday: boolean
}

const SiteStateContext = createContext<SiteState>({ age: getAge(), birthday: false })

export function SiteStateProvider({ children }: { children: ReactNode }) {
  const preview = useRouterState({
    select: (s) => 'birthday' in ((s.location.search ?? {}) as Record<string, unknown>),
  })
  const value = useMemo(() => ({ age: getAge(), birthday: preview || isBirthday() }), [preview])
  return <SiteStateContext.Provider value={value}>{children}</SiteStateContext.Provider>
}

export function useSiteState() {
  return useContext(SiteStateContext)
}
