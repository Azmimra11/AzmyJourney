import { useCallback, useEffect, useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowUpRight,
  Briefcase,
  Contact as ContactIcon,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  Images,
  LayoutDashboard,
  Menu,
  Palette,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { cms, useCmsStatus, useDraft } from "../content/cmsStore"
import { formatDateTime } from "../content/cmsInsights"
import { DashboardPanel } from "../components/studio/DashboardPanel"
import { ProjectsPanel } from "../components/studio/ProjectsPanel"
import { ProfilePanel } from "../components/studio/ProfilePanel"
import { EducationPanel, ExperiencePanel } from "../components/studio/ResumePanels"
import { SkillsPanel } from "../components/studio/SkillsPanel"
import { ContactPanel, NavigationPanel } from "../components/studio/ContactNavPanels"
import { SettingsPanel } from "../components/studio/SettingsPanel"
import { MediaLibraryPanel } from "../components/studio/MediaLibraryPanel"
import { PreviewPanel } from "../components/studio/PreviewPanel"
import { DesignSystemPanel } from "../components/studio/DesignSystemPanel"
import { StatusDot } from "../components/studio/StudioKit"

type Section = "dashboard" | "projects" | "profile" | "education" | "experience" | "skills" | "contact" | "navigation" | "settings" | "media" | "design"

const SECTION_TITLES: Record<Section, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  profile: "Profile",
  education: "Education",
  experience: "Experience",
  skills: "Skills",
  contact: "Contact",
  navigation: "Navigation",
  settings: "Settings",
  media: "Media library",
  design: "Design System",
}

const DEFAULT_PREVIEW: Record<Section, string> = {
  dashboard: "/",
  projects: "/",
  profile: "/information",
  education: "/information",
  experience: "/information",
  skills: "/information",
  contact: "/contact",
  navigation: "/",
  settings: "/",
  media: "/",
  design: "/",
}

const NAV_LINK =
  "flex items-center gap-ds-sm px-ds-sm py-[9px] text-[14px] font-semibold tracking-[-0.01em] text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background"

export default function Studio() {
  const params = useParams()
  const navigate = useNavigate()
  const section = (params.section && params.section in SECTION_TITLES ? params.section : "dashboard") as Section
  const status = useCmsStatus()
  const { settings } = useDraft()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewPath, setPreviewPath] = useState(DEFAULT_PREVIEW[section])
  const [mobileNav, setMobileNav] = useState(false)
  const [accessBusy, setAccessBusy] = useState(false)
  const [cmsBusy, setCmsBusy] = useState(false)
  const [accessPassword, setAccessPassword] = useState("")
  const [accessSetupKey, setAccessSetupKey] = useState("")

  useEffect(() => {
    setPreviewPath(DEFAULT_PREVIEW[section])
    setMobileNav(false)
    window.scrollTo(0, 0)
  }, [section])

  const save = useCallback(async () => {
    if (cmsBusy) return
    setCmsBusy(true)
    try {
      const result = await cms.saveDraft()
      if (result.ok) toast.success("Draft saved on IndoWebsite — the live site is unchanged.")
      else toast.error(`Draft not saved: ${result.error}`)
    } finally {
      setCmsBusy(false)
    }
  }, [cmsBusy])

  const publish = useCallback(async () => {
    if (cmsBusy) return
    setCmsBusy(true)
    try {
      const result = await cms.publish()
      if (result.ok) toast.success("Published — saved on IndoWebsite and now live for every visitor.")
      else toast.error(`Not published: ${result.error}`)
    } finally {
      setCmsBusy(false)
    }
  }, [cmsBusy])

  // Cmd/Ctrl + S saves the draft.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [save])

  const submitAccess = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAccessBusy(true)
    const result = status.setupRequired
      ? await cms.setup(accessSetupKey, accessPassword)
      : await cms.login(accessPassword)
    setAccessBusy(false)
    setAccessPassword("")
    if (result.ok) {
      setAccessSetupKey("")
      toast.success(status.setupRequired ? "Studio is ready. Your first Publish will connect this browser's content to IndoWebsite." : "Signed in to Studio.")
    } else toast.error(result.error)
  }

  if (status.connection === "checking") {
    return <main className="grid min-h-screen place-items-center bg-background p-ds-md"><p className="text-caption uppercase text-muted-foreground">Connecting to IndoWebsite…</p></main>
  }

  if (status.connection === "offline") {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-ds-md">
        <section className="w-full max-w-[440px] border border-border bg-background p-ds-xl">
          <p className="text-caption uppercase text-muted-foreground">AZMI Studio</p>
          <h1 className="mt-ds-sm text-[36px] font-semibold leading-none tracking-[-0.04em]">Hosting CMS is offline</h1>
          <p className="mt-ds-md text-[15px] text-muted-foreground">The shared IndoWebsite connection is not ready, so Save and Publish are disabled. Your existing browser content remains available in this browser.</p>
          <p className="mt-ds-md text-[13px] text-destructive">{status.error}</p>
        </section>
      </main>
    )
  }

  if (!status.authenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-ds-md">
        <section className="w-full max-w-[440px] border border-border bg-background p-ds-xl">
          <p className="text-caption uppercase text-muted-foreground">AZMI Studio · IndoWebsite</p>
          <h1 className="mt-ds-sm text-[36px] font-semibold leading-none tracking-[-0.04em]">{status.setupRequired ? "Set up Studio" : "Sign in to Studio"}</h1>
          <p className="mt-ds-md text-[15px] text-muted-foreground">Only the signed-in site owner can save drafts, upload media, or publish changes.</p>
          <form onSubmit={(event) => { void submitAccess(event) }} className="mt-ds-xl flex flex-col gap-ds-md">
            {status.setupRequired ? (
              <label className="flex flex-col gap-ds-xs text-label uppercase">
                Private setup key
                <input required autoComplete="off" value={accessSetupKey} onChange={(event) => setAccessSetupKey(event.target.value)} className="border border-border bg-background px-ds-sm py-ds-sm text-[15px] normal-case" />
                <span className="text-caption normal-case text-muted-foreground">Read it from the private cms-config.php file on your hosting account. Never paste it into chat.</span>
              </label>
            ) : null}
            <label className="flex flex-col gap-ds-xs text-label uppercase">
              {status.setupRequired ? "Create Studio password" : "Studio password"}
              <input required minLength={status.setupRequired ? 14 : undefined} type="password" autoComplete={status.setupRequired ? "new-password" : "current-password"} value={accessPassword} onChange={(event) => setAccessPassword(event.target.value)} className="border border-border bg-background px-ds-sm py-ds-sm text-[15px] normal-case" />
            </label>
            <button type="submit" disabled={accessBusy} className="ds-button ds-button-primary disabled:opacity-50">{accessBusy ? "Connecting…" : status.setupRequired ? "Set up secure Studio" : "Sign in"}</button>
          </form>
          {status.error ? <p className="mt-ds-md text-[13px] text-destructive">{status.error}</p> : null}
        </section>
      </main>
    )
  }

  const tone = status.dirty || status.unpublished ? "warning" : "success"
  const statusLabel = status.dirty ? "Unsaved changes (kept on refresh)" : status.unpublished ? "Draft saved · not live" : "Connected · live site up to date"

  const navItem = (id: Section, label: string, Icon: typeof LayoutDashboard) => (
    <Link to={id === "dashboard" ? "/studio" : `/studio/${id}`} aria-current={section === id ? "page" : undefined} className={NAV_LINK} data-oid="7d93e389a5" data-oid-component-root="true" data-oid-text-editable="false" data-oid-classname-dynamic="true">
      <Icon className="h-[16px] w-[16px]" aria-hidden="true" />
      {label}
    </Link>
  )

  const panel = (() => {
    switch (section) {
      case "projects":
        return <ProjectsPanel onSelectProject={(slug) => slug && previewOpen && setPreviewPath(`/projects/${slug}`)} />
      case "profile":
        return <ProfilePanel />
      case "education":
        return <EducationPanel />
      case "experience":
        return <ExperiencePanel />
      case "skills":
        return <SkillsPanel />
      case "contact":
        return <ContactPanel />
      case "navigation":
        return <NavigationPanel />
      case "settings":
        return <SettingsPanel />
      case "media":
        return <MediaLibraryPanel />
      case "design":
        return <DesignSystemPanel previewOpen={previewOpen} onOpenPreview={() => setPreviewOpen(true)} />
      default:
        return <DashboardPanel onSave={save} onPublish={publish} busy={cmsBusy} />
    }
  })()

  return (
    <div className="min-h-screen bg-background text-foreground" data-oid="18f754550a" data-oid-component-root="true" data-oid-text-editable="false" data-oid-text-source="element:aside|element:div|expression:633107736aa5|expression:85b7c529fcb3">
      {/* Sidebar */}
      <aside
        data-lenis-prevent
        data-open={mobileNav}
        className="fixed inset-y-0 left-0 z-50 hidden w-[248px] flex-col overflow-y-auto border-r border-foreground bg-background data-[open=true]:flex lg:flex" data-oid="76c615c785"
      >
        <div className="border-b border-border px-ds-md py-ds-md" data-oid="aaa14794c7">
          <p className="text-[22px] font-semibold leading-[1] tracking-[-0.04em]" data-oid="2bae8f3e4e">Studio</p>
          <p className="mt-ds-xs truncate text-caption uppercase text-muted-foreground" data-oid="2ebde045d0">{settings.siteTitle}</p>
        </div>
        <nav aria-label="Studio" className="flex flex-1 flex-col gap-ds-lg px-ds-sm py-ds-md" data-oid="82cd4d8cea">
          <div className="flex flex-col gap-[2px]" data-oid="9b4c6cfcc0">
            {navItem("dashboard", "Dashboard", LayoutDashboard)}
          </div>
          <div className="flex flex-col gap-[2px]" data-oid="fe9bc83e01" data-oid-text-editable="false" data-oid-text-source="element:p|expression:934cc65477ca|expression:f6c5d3c8b6e0|expression:27a7ba92066e|expression:180d925e6f45|expression:f40a70a13578|expression:b0b1e9e6d8d8">
            <p className="px-ds-sm pb-ds-xs text-caption uppercase text-muted-foreground" data-oid="333ba0bcd6">Content</p>
            {navItem("projects", "Projects", FolderKanban)}
            {navItem("profile", "Profile & information", UserRound)}
            {navItem("education", "Education", GraduationCap)}
            {navItem("experience", "Experience", Briefcase)}
            {navItem("skills", "Skills", Sparkles)}
            {navItem("contact", "Contact & social", ContactIcon)}
          </div>
          <div className="flex flex-col gap-[2px]" data-oid="e6cfcbc8b4" data-oid-text-editable="false" data-oid-text-source="element:p|expression:611fd5b3b51d|expression:6ea6fe236f96|expression:facd05208a88|expression:0ab605c6ebeb">
            <p className="px-ds-sm pb-ds-xs text-caption uppercase text-muted-foreground" data-oid="4c6a9928f1">Website</p>
            {navItem("design", "Design System", Palette)}
            {navItem("navigation", "Navigation", Menu)}
            {navItem("settings", "Settings", Settings)}
            {navItem("media", "Media library", Images)}
          </div>
        </nav>
        <div className="flex flex-col gap-ds-sm border-t border-border px-ds-md py-ds-md" data-oid="b3a923fbca">
          <p className="text-caption text-muted-foreground" data-oid="1f3197b3db" data-oid-text-editable="false" data-oid-text-source="text|expression:f8263b272294">Last published {formatDateTime(status.publishedAt)}</p>
          <button type="button" onClick={() => { void cms.logout() }} className="w-fit text-label uppercase text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Log out</button>
          <Link to="/" className="inline-flex items-center gap-ds-xs text-label uppercase underline-offset-4 hover:underline" data-oid="6b14643771">
            Exit to site
            <ArrowUpRight className="h-[12px] w-[12px]" aria-hidden="true" data-oid="e44b3bfe77" />
          </Link>
        </div>
      </aside>

      <div className="lg:pl-[248px]" data-oid="73b8e9c197" data-oid-text-editable="false" data-oid-text-source="element:header|expression:ccad0292749a|element:div">
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex h-[64px] items-center justify-between gap-ds-md border-b border-foreground bg-background/95 px-ds-md backdrop-blur-md lg:px-ds-xl" data-oid="539527cc2a">
          <div className="flex min-w-0 items-center gap-ds-md" data-oid="e5fdf7f447">
            <button type="button" aria-label="Open Studio menu" onClick={() => setMobileNav((v) => !v)} className="ds-button ds-button-secondary px-ds-sm lg:hidden" data-oid="de2ba2e08e">
              <Menu className="h-[14px] w-[14px]" aria-hidden="true" data-oid="950d90bfe6" />
            </button>
            <p className="truncate text-[16px] font-semibold tracking-[-0.02em]" data-oid="7af335dc25" data-oid-text-editable="false" data-oid-text-source="element:span|expression:c47231c2ab43">
              <span className="text-muted-foreground" data-oid="9e93f4ff41">Studio / </span>
              {SECTION_TITLES[section]}
            </p>
            <p className="hidden items-center gap-ds-sm text-label uppercase text-muted-foreground md:flex" role="status" data-oid="2d2a77e4b0" data-oid-text-editable="false">
              <StatusDot tone={tone} />
              {statusLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-ds-sm" data-oid="59e2a03832" data-oid-text-editable="false" data-oid-text-source="element:button|expression:444561fca7f6|element:button|element:button">
            <button type="button" aria-pressed={previewOpen} onClick={() => setPreviewOpen((v) => !v)} className="ds-button ds-button-secondary aria-pressed:bg-foreground aria-pressed:text-background" data-oid="bd6a0daf2b" data-oid-text-editable="false" data-oid-text-source="expression:939b94f3e341|text">
              {previewOpen ? <EyeOff className="h-[14px] w-[14px]" aria-hidden="true" data-oid="1ed20921f1" /> : <Eye className="h-[14px] w-[14px]" aria-hidden="true" data-oid="3ddebe6a22" />}
              Preview
            </button>
            {status.dirty ? (
              <button
                type="button"
                onClick={() => window.confirm("Discard all changes since your last save?") && cms.discardUnsaved()}
                className="ds-button ds-button-secondary hidden md:inline-flex" data-oid="bf4f5b4335"
              >
                Discard
              </button>
            ) : null}
            <button type="button" disabled={!status.dirty || cmsBusy} onClick={save} className="ds-button ds-button-secondary disabled:opacity-40" title="Save draft (Ctrl/⌘ + S)" data-oid="d141eb4e64">
              {cmsBusy ? "Saving…" : "Save draft"}
            </button>
            <button type="button" disabled={(!status.dirty && !status.unpublished) || cmsBusy} onClick={publish} className="ds-button ds-button-primary disabled:opacity-40" data-oid="a50951b847">
              {cmsBusy ? "Publishing…" : "Publish changes"}
            </button>
          </div>
        </header>

        {status.error ? <p className="border-b border-destructive bg-background px-ds-xl py-ds-sm text-[14px] font-semibold text-destructive" data-oid="42ea6ae7f2">{status.error}</p> : null}

        <div data-preview={previewOpen} className="grid grid-cols-1 xl:data-[preview=true]:grid-cols-[minmax(0,1fr)_minmax(0,46%)]" data-oid="c8b47c991c" data-oid-text-editable="false" data-oid-text-source="element:main|expression:b95091a0aea6">
          <main className="min-w-0 px-ds-md py-ds-xl lg:px-ds-xl" data-oid="99fa7c6d4a" data-oid-text-editable="false" data-oid-text-source="expression:7040cb72e5b1|element:div">
            {panel}
            <div className="h-ds-2xl" data-oid="9f1ed167ac" />
          </main>
          {previewOpen ? (
            <div className="fixed inset-0 top-[64px] z-30 xl:sticky xl:top-[64px] xl:h-[calc(100vh-64px)]" data-oid="801516947d">
              <PreviewPanel path={previewPath} onPathChange={setPreviewPath} onClose={() => setPreviewOpen(false)} />
            </div>
          ) : null}
        </div>
      </div>
      {mobileNav ? <button type="button" aria-label="Close Studio menu" onClick={() => setMobileNav(false)} className="fixed inset-0 z-40 bg-foreground/30 lg:hidden" data-oid="36252428e4" /> : null}
      {/* Keeps the section valid when navigating to an unknown /studio/... path */}
      {params.section && !(params.section in SECTION_TITLES) ? <RedirectHome onGo={() => navigate("/studio", { replace: true })} /> : null}
    </div>
  )
}

function RedirectHome({ onGo }: { onGo: () => void }) {
  useEffect(() => {
    onGo()
  }, [onGo])
  return null
}
