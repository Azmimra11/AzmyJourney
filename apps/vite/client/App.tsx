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

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        if (!window.location.hash) window.scrollTo(0, 0)
      }}
    >
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/projects/:slug" element={<Project />} />
        <Route path="/information" element={<Information />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/studio" element={<Studio />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SiteHeader />
        <AnimatedRoutes />
        <CustomCursor />
        <Toaster position="bottom-left" />
      </BrowserRouter>
    </ThemeProvider>
  )
}
