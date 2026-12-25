import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useState } from 'react'
import { site } from '#/content/site'
import { useSiteState } from '#/lib/site-state'
import { Confetti } from '#/components/Birthday'
import { Intro } from '#/components/home/Intro'
import { Hero } from '#/components/home/Hero'
import { Statement } from '#/components/home/Statement'
import { Clothesline } from '#/components/home/Clothesline'
import { SunPrintMaker } from '#/components/home/SunPrintMaker'
import { SkySection } from '#/components/home/Sky'
import { Scrapbook } from '#/components/home/Scrapbook'

export const Route = createFileRoute('/')({
  head: () => ({
    links: [{ rel: 'canonical', href: `${site.url}/` }],
  }),
  component: Home,
})

function Home() {
  const { birthday } = useSiteState()
  const [ready, setReady] = useState(false)
  const onIntroDone = useCallback(() => setReady(true), [])

  return (
    <>
      <Intro onDone={onIntroDone} />
      <Hero ready={ready} />
      {birthday && ready && <Confetti />}
      <Statement />
      <Clothesline />
      <SunPrintMaker />
      <SkySection />
      <Scrapbook />
    </>
  )
}
