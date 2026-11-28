import { useState } from "react"
import { Plus } from "lucide-react"
import { cms, useDraft } from "../../content/cmsStore"
import type { Contact, NavItem, SocialLink } from "../../content/cmsTypes"
import { StudioSection, TextField } from "./StudioFields"
import { PanelHeader, RowActions, ToggleField, moveItem, uid } from "./StudioKit"

const PLATFORMS = ["Instagram", "Behance", "GitHub", "LinkedIn", "Dribbble", "X", "YouTube", "Vimeo", "TikTok", "Pinterest", "Website"]

export function ContactPanel() {
  const { contact } = useDraft()
  const [platform, setPlatform] = useState(PLATFORMS[0])
  const set = (patch: Partial<Contact>) => cms.set("contact", (c) => ({ ...c, ...patch }))
  const setSocials = (fn: (list: SocialLink[]) => SocialLink[]) => cms.set("contact", (c) => ({ ...c, socials: fn(c.socials) }))
  const updateSocial = (id: string, patch: Partial<SocialLink>) => setSocials((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="716f4e9ee0" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader
        eyebrow={`${contact.socials.filter((s) => s.visible && s.url).length} links shown`}
        title="Contact & social"
        description="Feeds the Contact page, the contact block on the homepage and the contact list on the Information page."
      />

      <StudioSection title="Contact details">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="1829a2c363">
          <TextField label="Email address" value={contact.email} onChange={(email) => set({ email })} />
          <TextField label="Phone number" value={contact.phone} onChange={(phone) => set({ phone })} />
          <TextField label="Time zone (optional)" value={contact.timezone} onChange={(timezone) => set({ timezone })} placeholder="WIB / GMT+7" hint="Shown under the location on the Contact page." />
        </div>
        <TextField label="Contact headline" value={contact.headline} onChange={(headline) => set({ headline })} multiline rows={2} hint="The large heading on the Contact page and homepage." />
        <TextField label="Contact description" value={contact.description} onChange={(description) => set({ description })} multiline rows={2} hint="The invitation above the contact list on the Information page." />
      </StudioSection>

      <StudioSection
        title="Social media"
        aside={<p className="text-caption text-muted-foreground" data-oid="76649a42ba" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">Visible links with a URL appear on the site, in this order. The handle is the text visitors see.</p>}
      >
        <ul className="border-t border-border" data-oid="89490d2d00">
          {contact.socials.map((social, index) => (
            <li key={social.id} className="grid grid-cols-1 gap-ds-sm border-b border-border py-ds-md md:grid-cols-[160px_1fr_1.4fr_auto_auto] md:items-center md:gap-ds-md" data-oid="937debd8d9" data-oid-shared="true">
              <input type="text" value={social.platform} aria-label="Platform name" onChange={(e) => updateSocial(social.id, { platform: e.target.value })} className="ds-input font-semibold" data-oid="8cc3ac93e4" data-oid-shared="true" />
              <input type="text" value={social.handle} placeholder="@handle or display text" aria-label={`${social.platform} handle`} onChange={(e) => updateSocial(social.id, { handle: e.target.value })} className="ds-input" data-oid="bfa8932360" data-oid-shared="true" />
              <input type="url" value={social.url} placeholder="https://…" aria-label={`${social.platform} URL`} onChange={(e) => updateSocial(social.id, { url: e.target.value })} className="ds-input" data-oid="295728d2ad" data-oid-shared="true" />
              <ToggleField label="Show" checked={social.visible} onChange={(visible) => updateSocial(social.id, { visible })} />
              <RowActions
                index={index}
                total={contact.socials.length}
                label={social.platform}
                onMove={(d) => setSocials((list) => moveItem(list, index, d))}
                onRemove={() => setSocials((list) => list.filter((s) => s.id !== social.id))}
              />
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-ds-sm" data-oid="ff25214816">
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Platform to add" className="ds-input w-[200px]" data-oid="7f916fbfe5">
            {PLATFORMS.map((p) => (
              <option key={p} value={p} data-oid="8aeba8fd8c" data-oid-shared="true">
                {p}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setSocials((list) => [...list, { id: uid("so"), platform, handle: "", url: "", visible: true }])} className="ds-button ds-button-primary" data-oid="bbfc69e669">
            <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="9226bb863f" />
            Add platform
          </button>
        </div>
      </StudioSection>
    </div>
  )
}

const DESTINATIONS = [
  { value: "/", label: "Home" },
  { value: "/#projects", label: "Projects section (homepage)" },
  { value: "/information", label: "Information page" },
  { value: "/contact", label: "Contact page" },
  { value: "/#contact", label: "Contact section (homepage)" },
]

export function NavigationPanel() {
  const { navigation } = useDraft()
  const update = (id: string, patch: Partial<NavItem>) => cms.set("navigation", (list) => list.map((n) => (n.id === id ? { ...n, ...patch } : n)))
  const visible = navigation.filter((n) => n.visible).length

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="4aaa13c4bc" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader
        eyebrow={`${visible} of ${navigation.length} visible`}
        title="Navigation"
        description="The header menu, left to right. The last visible item sits next to the availability status. The header grid was designed for three items."
        actions={
          <button
            type="button"
            onClick={() => cms.set("navigation", (list) => [...list, { id: uid("n"), label: "New link", shortLabel: "", to: "/", visible: false }])}
            className="ds-button ds-button-primary" data-oid="d028a6dcb6" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true"
          >
            <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="4c9affc363" />
            Add link
          </button>
        }
      />
      <ul className="border-t border-foreground" data-oid="eb2db25837">
        {navigation.map((item, index) => {
          const preset = DESTINATIONS.some((d) => d.value === item.to)
          return (
            <li key={item.id} className="grid grid-cols-1 gap-ds-md border-b border-border py-ds-md lg:grid-cols-[48px_1fr_160px_1.4fr_auto_auto] lg:items-end" data-oid="ac49c7b0a1" data-oid-shared="true">
              <span className="text-label uppercase text-muted-foreground lg:pb-ds-sm" data-oid="6720400992" data-oid-shared="true">{`{${String(index + 1).padStart(2, "0")}}`}</span>
              <TextField label="Label" value={item.label} onChange={(label) => update(item.id, { label })} />
              <TextField label="Mobile label" value={item.shortLabel} onChange={(shortLabel) => update(item.id, { shortLabel })} placeholder="Optional" />
              <div className="ds-field" data-oid="18d893848b" data-oid-shared="true">
                <label htmlFor={`dest-${item.id}`} className="ds-field-label" data-oid="aed75e97a3" data-oid-shared="true">Destination</label>
                <div className="flex gap-ds-sm" data-oid="00b750b4c5" data-oid-shared="true">
                  <select
                    id={`dest-${item.id}`}
                    value={preset ? item.to : "custom"}
                    onChange={(e) => update(item.id, { to: e.target.value === "custom" ? "https://" : e.target.value })}
                    className="ds-input w-[48%]" data-oid="bd5dadcc4c" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:14b21e968e08|element:option"
                  >
                    {DESTINATIONS.map((d) => (
                      <option key={d.value} value={d.value} data-oid="ac32cdbef7" data-oid-shared="true">
                        {d.label}
                      </option>
                    ))}
                    <option value="custom" data-oid="d679d05142" data-oid-shared="true">Custom path or URL…</option>
                  </select>
                  <input type="text" value={item.to} aria-label="Destination path or URL" onChange={(e) => update(item.id, { to: e.target.value })} className="ds-input min-w-0 flex-1" data-oid="ec975974a5" data-oid-shared="true" />
                </div>
              </div>
              <div className="lg:pb-ds-sm" data-oid="f467c7df9f" data-oid-shared="true">
                <ToggleField label="Visible" checked={item.visible} onChange={(v) => update(item.id, { visible: v })} />
              </div>
              <div className="lg:pb-[2px]" data-oid="e4c573c5b4" data-oid-shared="true">
                <RowActions
                  index={index}
                  total={navigation.length}
                  label={item.label}
                  onMove={(d) => cms.set("navigation", (list) => moveItem(list, index, d))}
                  onRemove={() => cms.set("navigation", (list) => list.filter((n) => n.id !== item.id))}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
