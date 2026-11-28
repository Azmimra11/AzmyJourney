import { useEffect } from "react"
import { ThemeProvider } from "next-themes"
import { AnimatePresence } from "framer-motion"
import { useLocation } from "react-router-dom"
import { BrowserRouter, Route, Routes } from "./lib/router"
import Index from "./pages/Index"
import Project from "./pages/Project"
import Information from "./pages/Information"
import Contact from "./pages/Contact"
import Studio from "./pages/Studio"
import { Toaster } from "sonner"
import NotFound from "./pages/NotFound"
import { SiteHeader } from "./components/SiteHeader"
import { CustomCursor } from "./components/CustomCursor"
import { SiteMeta } from "./components/SiteMeta"
import { DesignRuntime } from "./components/DesignRuntime"
import { requestScrollRefresh, scrollToTarget, startScrollEngine } from "./lib/scrollMotion"

function AnimatedRoutes() {
  const location = useLocation()
  // Studio sections share one route key so switching sections doesn't replay the page transition.
  const routeKey = location.pathname.startsWith("/studio") ? "/studio" : location.pathname
  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        if (!window.location.hash) scrollToTarget(0, { immediate: true })
        requestScrollRefresh()
      }}
    >
      <Routes location={location} key={routeKey}>
        <Route path="/" element={<Index />} />
        <Route path="/projects/:slug" element={<Project />} />
        <Route path="/information" element={<Information />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/studio/:section" element={<Studio />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  )
}

/** Public chrome (header + cursor) is hidden inside Studio, which has its own interface. */
function PublicChrome({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  if (pathname.startsWith("/studio")) return null
  return <>{children}</>
}

export default function App() {
  useEffect(() => startScrollEngine(), [])

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SiteMeta />
        <DesignRuntime />
        <PublicChrome>
          <SiteHeader />
        </PublicChrome>
        <AnimatedRoutes />
        <PublicChrome>
          <CustomCursor />
        </PublicChrome>
        <Toaster position="bottom-left" />
      </BrowserRouter>
    </ThemeProvider>
  )
}
