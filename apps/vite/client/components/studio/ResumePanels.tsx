import { Plus } from "lucide-react"
import { cms, useDraft } from "../../content/cmsStore"
import type { Education, Experience } from "../../content/cmsTypes"
import { experienceDate, yearRange } from "../../content/cmsInsights"
import { TextField } from "./StudioFields"
import { EmptyNote, PanelHeader, RowActions, moveItem, uid } from "./StudioKit"

export function EducationPanel() {
  const { education } = useDraft()
  const update = (id: string, patch: Partial<Education>) => cms.set("education", (list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  const add = () =>
    cms.set("education", (list) => [...list, { id: uid("e"), institution: "", program: "", startYear: "", endYear: "", description: "" }])

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="4319c770b9" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <PanelHeader
        eyebrow={`${education.length} ${education.length === 1 ? "entry" : "entries"}`}
        title="Education"
        description="Listed in this order in the Education section of the Information page."
        actions={
          <button type="button" onClick={add} className="ds-button ds-button-primary" data-oid="750d5e693a" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
            <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="306d6d6694" />
            Add education
          </button>
        }
      />
      {education.length === 0 ? <EmptyNote>No education entries yet — the Education section shows only its heading until you add one.</EmptyNote> : null}
      <ol className="flex flex-col gap-ds-xl" data-oid="f987b64558">
        {education.map((entry, index) => (
          <li key={entry.id} className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="a027f3e847" data-oid-shared="true">
            <div className="flex flex-col gap-ds-sm" data-oid="926340be37" data-oid-shared="true">
              <span className="text-label uppercase text-muted-foreground" data-oid="4a043cbfcf" data-oid-shared="true">{`{${String(index + 1).padStart(2, "0")}}`}</span>
              <p className="text-[20px] font-medium leading-[1.15] tracking-[-0.03em]" data-oid="eeacd071c4" data-oid-shared="true">{entry.program || "Untitled programme"}</p>
              <p className="text-caption uppercase text-muted-foreground" data-oid="e6c23f4f42" data-oid-shared="true">{yearRange(entry.startYear, entry.endYear) || "No dates"}</p>
              <RowActions
                index={index}
                total={education.length}
                label={entry.program || "entry"}
                onMove={(d) => cms.set("education", (list) => moveItem(list, index, d))}
                onRemove={() => window.confirm("Delete this education entry?") && cms.set("education", (list) => list.filter((e) => e.id !== entry.id))}
              />
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2 lg:col-span-3" data-oid="33a4eb7689" data-oid-shared="true">
              <TextField label="Degree or study programme" value={entry.program} onChange={(program) => update(entry.id, { program })} />
              <TextField label="Institution" value={entry.institution} onChange={(institution) => update(entry.id, { institution })} />
              <TextField label="Start year" value={entry.startYear} onChange={(startYear) => update(entry.id, { startYear })} placeholder="2022" />
              <TextField label="End year" value={entry.endYear} onChange={(endYear) => update(entry.id, { endYear })} placeholder="2026 or Present" />
              <div className="md:col-span-2" data-oid="066adcdd68" data-oid-shared="true">
                <TextField label="Description (optional)" value={entry.description} onChange={(description) => update(entry.id, { description })} multiline rows={3} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function ExperiencePanel() {
  const { experience } = useDraft()
  const update = (id: string, patch: Partial<Experience>) => cms.set("experience", (list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  const add = (atTop: boolean) => {
    const entry: Experience = { id: uid("x"), position: "", organization: "", startDate: "", endDate: "", description: "" }
    cms.set("experience", (list) => (atTop ? [entry, ...list] : [...list, entry]))
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="53869a1157" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <PanelHeader
        eyebrow={`${experience.length} roles`}
        title="Experience"
        description="The numbered timeline on the Information page follows this order. Dates are free text, e.g. “June 2025” or “Present”."
        actions={
          <>
            <button type="button" onClick={() => add(true)} className="ds-button ds-button-secondary" data-oid="1f8022fdf9">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="73428ed47b" />
              Add at top
            </button>
            <button type="button" onClick={() => add(false)} className="ds-button ds-button-primary" data-oid="d7055ec163">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="0f3b009728" />
              Add experience
            </button>
          </>
        }
      />
      {experience.length === 0 ? <EmptyNote>No experience entries yet.</EmptyNote> : null}
      <ol className="flex flex-col gap-ds-xl" data-oid="d7d5341770">
        {experience.map((entry, index) => (
          <li key={entry.id} className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="1b8826d68a" data-oid-shared="true">
            <div className="flex flex-col gap-ds-sm" data-oid="0b1a2676bd" data-oid-shared="true">
              <span className="text-label uppercase text-muted-foreground" data-oid="c92033f9aa" data-oid-shared="true">{`{${String(index + 1).padStart(2, "0")}}`}</span>
              <p className="text-[20px] font-medium leading-[1.15] tracking-[-0.03em]" data-oid="efdfd63c5e" data-oid-shared="true">{entry.position || "Untitled role"}</p>
              <p className="text-caption uppercase text-muted-foreground" data-oid="dbbdd841f4" data-oid-shared="true">{experienceDate(entry) || "No dates"}</p>
              <RowActions
                index={index}
                total={experience.length}
                label={entry.position || "role"}
                onMove={(d) => cms.set("experience", (list) => moveItem(list, index, d))}
                onRemove={() => window.confirm("Delete this experience entry?") && cms.set("experience", (list) => list.filter((e) => e.id !== entry.id))}
              />
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2 lg:col-span-3" data-oid="ecdb42aec8" data-oid-shared="true">
              <TextField label="Position title" value={entry.position} onChange={(position) => update(entry.id, { position })} />
              <TextField label="Organization" value={entry.organization} onChange={(organization) => update(entry.id, { organization })} />
              <TextField label="Start date" value={entry.startDate} onChange={(startDate) => update(entry.id, { startDate })} placeholder="June 2025" />
              <TextField label="End date (optional)" value={entry.endDate} onChange={(endDate) => update(entry.id, { endDate })} placeholder="February 2026 or Present" />
              <div className="md:col-span-2" data-oid="028e9584d6" data-oid-shared="true">
                <TextField label="Description (optional)" value={entry.description} onChange={(description) => update(entry.id, { description })} multiline rows={3} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
