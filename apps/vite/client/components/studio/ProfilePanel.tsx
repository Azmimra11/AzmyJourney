import { cms, useDraft } from "../../content/cmsStore"
import type { Profile, SiteSettings } from "../../content/cmsTypes"
import { profileCompletion } from "../../content/cmsInsights"
import { MediaField, StudioSection, TextField } from "./StudioFields"
import { LinesField, PanelHeader, ToggleField } from "./StudioKit"

export function ProfilePanel() {
  const doc = useDraft()
  const { profile, settings } = doc
  const set = (patch: Partial<Profile>) => cms.set("profile", (p) => ({ ...p, ...patch }))
  const setAvailability = (patch: Partial<SiteSettings["availability"]>) =>
    cms.set("settings", (s) => ({ ...s, availability: { ...s.availability, ...patch } }))
  const completion = profileCompletion(doc)

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="34b0d24d00" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader
        eyebrow={`Profile ${completion.percent}% complete`}
        title="Profile & information"
        description="Personal details, introduction and homepage hero copy. Used on the homepage, the Information page, the footer and in search previews."
      />

      <StudioSection title="Personal profile">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="1106fb8427">
          <TextField label="Full name" value={profile.fullName} onChange={(fullName) => set({ fullName })} hint="Footer captions, image credits and search previews." />
          <TextField label="Professional title" value={profile.title} onChange={(title) => set({ title })} />
          <TextField label="Location" value={profile.location} onChange={(location) => set({ location })} />
          <TextField label="Age (optional)" value={profile.age} onChange={(age) => set({ age })} placeholder="Leave empty to hide" />
        </div>
        <TextField label="Short introduction" value={profile.shortIntro} onChange={(shortIntro) => set({ shortIntro })} multiline rows={3} hint="The paragraph at the top of the homepage." />
        <TextField label="Long biography" value={profile.biography} onChange={(biography) => set({ biography })} multiline rows={6} hint="Shown under the introduction on the Information page when filled in." />
        <MediaField label="Profile photograph" media={profile.photo} onChange={(photo) => set({ photo })} />
      </StudioSection>

      <StudioSection title="Availability">
        <ToggleField label="Available for work" checked={settings.availability.available} onChange={(available) => setAvailability({ available })} hint="Switches the status dot between green and grey in the header and homepage." />
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="b9fd1af849">
          <TextField label="Availability label" value={settings.availability.label} onChange={(label) => setAvailability({ label })} placeholder="Ready to Hire" />
          <TextField label="Availability description (optional)" value={settings.availability.description} onChange={(description) => setAvailability({ description })} placeholder="e.g. Booking projects from March 2027" />
        </div>
      </StudioSection>

      <StudioSection title="Introduction">
        <TextField label="Main headline" value={profile.headline} onChange={(headline) => set({ headline })} hint="The large display name on the homepage and Information page. On Information it breaks onto two lines after the first word." />
        <TextField label="Introduction paragraph" value={profile.introduction} onChange={(introduction) => set({ introduction })} multiline rows={6} hint="Lights up word by word as visitors scroll the Information page." />
        <TextField label="Additional biography" value={profile.additionalBio} onChange={(additionalBio) => set({ additionalBio })} multiline rows={4} hint="Optional extra paragraph, shown in grey under the biography." />
        <MediaField label="Introduction image (optional — uses the profile photograph when empty)" media={profile.introImage} onChange={(introImage) => set({ introImage })} />
      </StudioSection>

      <StudioSection title="Homepage hero">
        <TextField label="Index label" value={settings.heroLabel} onChange={(heroLabel) => cms.set("settings", (s) => ({ ...s, heroLabel }))} />
        <LinesField label="Disciplines (one per line)" values={profile.disciplines} onChange={(disciplines) => set({ disciplines })} rows={6} />
      </StudioSection>
    </div>
  )
}
