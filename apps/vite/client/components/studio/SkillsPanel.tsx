import { useState } from "react"
import { Plus } from "lucide-react"
import { cms, useDraft } from "../../content/cmsStore"
import type { Skill } from "../../content/cmsTypes"
import { PanelHeader, RowActions, moveItem, uid } from "./StudioKit"

export function SkillsPanel() {
  const { skills, skillGroups } = useDraft()
  const [newSkill, setNewSkill] = useState("")
  const [newGroup, setNewGroup] = useState("")
  const update = (id: string, patch: Partial<Skill>) => cms.set("skills", (list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const addSkill = () => {
    const name = newSkill.trim()
    if (!name) return
    cms.set("skills", (list) => [...list, { id: uid("s"), name, description: "", groupId: "" }])
    setNewSkill("")
  }
  const addGroup = () => {
    const name = newGroup.trim()
    if (!name) return
    cms.set("skillGroups", (list) => [...list, { id: uid("g"), name }])
    setNewGroup("")
  }
  const removeGroup = (id: string, name: string) => {
    if (!window.confirm(`Delete the “${name}” group? Its skills stay, ungrouped.`)) return
    cms.update((doc) => ({
      ...doc,
      skillGroups: doc.skillGroups.filter((g) => g.id !== id),
      skills: doc.skills.map((s) => (s.groupId === id ? { ...s, groupId: "" } : s)),
    }))
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="befc601cec" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader
        eyebrow={`${skills.length} skills · ${skillGroups.length} groups`}
        title="Skills"
        description="The stacked Key Skills list on the Information page follows this order. Group names appear as small labels next to each skill."
      />

      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="4864202454">
        <div className="flex flex-col gap-ds-sm" data-oid="0518b5623c">
          <h2 className="text-label uppercase text-muted-foreground" data-oid="096d3f3b1c">Skills</h2>
          <p className="text-[15px] leading-[1.5] text-muted-foreground" data-oid="c8591b0542">Rename, describe, group and reorder.</p>
        </div>
        <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="7bba67b8d6">
          <ul data-oid="15016a1a8e">
            {skills.map((skill, index) => (
              <li key={skill.id} className="grid grid-cols-1 gap-ds-sm border-b border-border py-ds-md md:grid-cols-[48px_1fr_200px_auto] md:items-center md:gap-ds-md" data-oid="3d9bcaffdf" data-oid-shared="true">
                <span className="text-label uppercase text-muted-foreground" data-oid="79127057f9" data-oid-shared="true">{`{${String(index + 1).padStart(2, "0")}}`}</span>
                <input type="text" value={skill.name} aria-label="Skill name" onChange={(e) => update(skill.id, { name: e.target.value })} className="ds-input text-[18px] font-semibold" data-oid="e78e46196f" data-oid-shared="true" />
                <select value={skill.groupId} aria-label="Skill group" onChange={(e) => update(skill.id, { groupId: e.target.value })} className="ds-input" data-oid="cd8b95c94b" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:option|expression:8875fe324d01">
                  <option value="" data-oid="9a8fcae783" data-oid-shared="true">No group</option>
                  {skillGroups.map((g) => (
                    <option key={g.id} value={g.id} data-oid="82701052a9" data-oid-shared="true">
                      {g.name}
                    </option>
                  ))}
                </select>
                <RowActions
                  index={index}
                  total={skills.length}
                  label={skill.name}
                  onMove={(d) => cms.set("skills", (list) => moveItem(list, index, d))}
                  onRemove={() => cms.set("skills", (list) => list.filter((s) => s.id !== skill.id))}
                />
                <input
                  type="text"
                  value={skill.description}
                  placeholder="Short description (optional)"
                  aria-label={`${skill.name} description`}
                  onChange={(e) => update(skill.id, { description: e.target.value })}
                  className="ds-input md:col-span-3 md:col-start-2" data-oid="756b26ec86" data-oid-shared="true"
                />
              </li>
            ))}
          </ul>
          <div className="flex gap-ds-sm" data-oid="f2dc3720ce">
            <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSkill()} placeholder="New skill" aria-label="New skill" className="ds-input max-w-[360px] flex-1" data-oid="d7faad9459" />
            <button type="button" onClick={addSkill} className="ds-button ds-button-primary" data-oid="5be4770827">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="39c5ca9519" />
              Add skill
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="9842d62987">
        <div className="flex flex-col gap-ds-sm" data-oid="29b2f366dc">
          <h2 className="text-label uppercase text-muted-foreground" data-oid="24fd5f0460">Skill groups</h2>
          <p className="text-[15px] leading-[1.5] text-muted-foreground" data-oid="e1592b87e7">Categories for organising skills.</p>
        </div>
        <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="8490744a6e">
          <ul data-oid="f8a4cf4ba6">
            {skillGroups.map((group, index) => (
              <li key={group.id} className="grid grid-cols-1 gap-ds-sm border-b border-border py-ds-md md:grid-cols-[1fr_auto_auto] md:items-center md:gap-ds-md" data-oid="e6055a621b" data-oid-shared="true">
                <input
                  type="text"
                  value={group.name}
                  aria-label="Group name"
                  onChange={(e) => cms.set("skillGroups", (list) => list.map((g) => (g.id === group.id ? { ...g, name: e.target.value } : g)))}
                  className="ds-input" data-oid="d3f0c3f0ef" data-oid-shared="true"
                />
                <span className="text-caption uppercase text-muted-foreground" data-oid="6399182753" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:c05ce355127a|text">{skills.filter((s) => s.groupId === group.id).length} skills</span>
                <RowActions
                  index={index}
                  total={skillGroups.length}
                  label={group.name}
                  onMove={(d) => cms.set("skillGroups", (list) => moveItem(list, index, d))}
                  onRemove={() => removeGroup(group.id, group.name)}
                />
              </li>
            ))}
          </ul>
          <div className="flex gap-ds-sm" data-oid="552cf89e07">
            <input type="text" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addGroup()} placeholder="New group" aria-label="New group" className="ds-input max-w-[360px] flex-1" data-oid="76ec09b0e3" />
            <button type="button" onClick={addGroup} className="ds-button ds-button-secondary" data-oid="d42a7bc84f">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="382c17f43d" />
              Add group
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
