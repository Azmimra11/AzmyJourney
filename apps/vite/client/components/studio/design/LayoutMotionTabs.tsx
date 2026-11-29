import { RotateCcw } from "lucide-react"
import {
  EASINGS,
  LAYOUT_BASELINE,
  emptyLayout,
  emptyMotion,
  type DesignLayout,
  type DesignMotion,
  type DesignSystem,
} from "../../../content/designTypes"
import { ColorField, MiniSelect, NumberInput, SliderField } from "./DesignControls"

type Props = { design: DesignSystem; setDesign: (fn: (d: DesignSystem) => DesignSystem) => void }

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="4a1b26356c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
      <div className="flex flex-col gap-ds-sm" data-oid="c76f917713" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:h3|expression:d80ba5a3b84a">
        <h3 className="text-label uppercase text-muted-foreground" data-oid="91a0851f03" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{title}</h3>
        {note ? <p className="text-caption text-muted-foreground" data-oid="c8c8f8d6cc" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{note}</p> : null}
      </div>
      <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="b302effd06" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{children}</div>
    </section>
  )
}

export function LayoutTab({ design, setDesign }: Props) {
  const l = design.layout
  const set = (patch: Partial<DesignLayout>) => setDesign((d) => ({ ...d, layout: { ...d.layout, ...patch } }))
  const field = (key: keyof DesignLayout, label: string, unit = "px") => (
    <NumberInput label={label} unit={unit} min={0} value={l[key]} placeholder={LAYOUT_BASELINE[key]} onChange={(v) => set({ [key]: v } as Partial<DesignLayout>)} />
  )
  const touched = Object.values(l).some(Boolean)
  return (
    <div className="flex flex-col gap-ds-xl" data-oid="e0739bada8" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <Group title="Page" note="Empty fields keep the current layout exactly as it is.">
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-3" data-oid="acdfca7e43" data-oid-text-editable="false" data-oid-text-source="expression:45ad953f69fc|expression:3778d6f33e0f|expression:ec233b539a93">
          {field("maxWidth", "Maximum content width")}
          {field("pageMargin", "Page margins — desktop & tablet")}
          {field("pageMarginMobile", "Page margins — mobile")}
        </div>
      </Group>
      <Group title="Spacing" note="Vertical spacing is the space above each section; horizontal spacing is the gap between content columns.">
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2" data-oid="91892bfb40" data-oid-text-editable="false" data-oid-text-source="expression:899301e4f068|expression:5f6feeb4c463|expression:4483bbcd4bd6|expression:f48bf2fbda4a">
          {field("sectionSpacing", "Vertical spacing — desktop & tablet")}
          {field("sectionSpacingMobile", "Vertical spacing — mobile")}
          {field("columnGap", "Horizontal spacing (columns)")}
          {field("gridGap", "Gallery grid gap")}
        </div>
      </Group>
      <Group title="Lines & corners">
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2" data-oid="a87628b3d8" data-oid-text-editable="false" data-oid-text-source="expression:b515f00558aa|expression:0b20b906e029">
          {field("borderWidth", "Border thickness")}
          {field("radius", "Button & field corner radius")}
        </div>
      </Group>
      <Group title="Image containers" note="Frame styling only — fit, focal point and motion stay per project / per image.">
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2" data-oid="9c906cd545" data-oid-text-editable="false" data-oid-text-source="expression:deb9dc896ffd|expression:e3eea1839f72">
          {field("imageRadius", "Image corner radius")}
          {field("imageBorderWidth", "Image border thickness")}
        </div>
        <div className="grid grid-cols-1 gap-x-ds-lg gap-y-ds-md xl:grid-cols-2" data-oid="048fc367d1">
          <ColorField label="Image placeholder background" value={l.imageBackground} baseline={LAYOUT_BASELINE.imageBackground} onChange={(imageBackground) => set({ imageBackground })} />
          <ColorField label="Image border colour" value={l.imageBorderColor} baseline={LAYOUT_BASELINE.imageBorderColor} onChange={(imageBorderColor) => set({ imageBorderColor })} />
        </div>
        {touched ? (
          <button type="button" onClick={() => set(emptyLayout())} className="ds-button ds-button-secondary w-fit" data-oid="bd86353b16">
            <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="4c664e4a50" />
            Reset layout to current
          </button>
        ) : null}
      </Group>
    </div>
  )
}

export function MotionTab({ design, setDesign }: Props) {
  const m = design.motion
  const set = (patch: Partial<DesignMotion>) => setDesign((d) => ({ ...d, motion: { ...d.motion, ...patch } }))
  const touched = Boolean(m.duration || m.easing || m.hoverSpeed) || m.intensity !== 1 || m.scrollIntensity !== 1
  const pct = (v: number) => `${Math.round(v * 100)}%`
  return (
    <div className="flex flex-col gap-ds-xl" data-oid="091d5c6e1b" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <Group
        title="Default motion"
        note="These are site defaults only. Image display & motion settings chosen for a project or a gallery image always keep their own values."
      >
        <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-3" data-oid="4d23dd8fc4">
          <NumberInput label="Transition duration" unit="ms" min={0} step={50} value={m.duration} placeholder="700" onChange={(duration) => set({ duration })} />
          <MiniSelect label="Easing" value={m.easing} options={EASINGS.map((e) => ({ value: e.key as string, label: e.label }))} onChange={(easing) => set({ easing })} />
          <NumberInput label="Hover speed" unit="ms" min={0} step={50} value={m.hoverSpeed} placeholder="200–500" onChange={(hoverSpeed) => set({ hoverSpeed })} />
        </div>
      </Group>
      <Group title="Intensity" note="100% is the current site. 0% turns the default movement off (content still fades in).">
        <SliderField label="Global motion intensity" value={m.intensity} min={0} max={2} step={0.05} format={pct} onChange={(intensity) => set({ intensity })} />
        <SliderField label="Scroll animation intensity" value={m.scrollIntensity} min={0} max={2} step={0.05} format={pct} onChange={(scrollIntensity) => set({ scrollIntensity })} />
        <p className="text-caption text-muted-foreground" data-oid="16b84d5efc">Applies to page transitions, text reveals, the hero and Information parallax and the project row docking. Visitors who prefer reduced motion still get a static site.</p>
        {touched ? (
          <button type="button" onClick={() => set(emptyMotion())} className="ds-button ds-button-secondary w-fit" data-oid="5d949b6d53">
            <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="a7aca4a2cb" />
            Reset motion to current
          </button>
        ) : null}
      </Group>
    </div>
  )
}
