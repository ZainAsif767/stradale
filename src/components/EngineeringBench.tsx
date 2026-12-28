"use client"

import * as stylex from "@stylexjs/stylex"
import { colorVars, spacingVars } from "@astryxdesign/core/theme/tokens.stylex"
import { Badge } from "@astryxdesign/core/Badge"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { Section } from "@astryxdesign/core/Section"
import { Selector } from "@astryxdesign/core/Selector"
import { Slider } from "@astryxdesign/core/Slider"
import { Stack } from "@astryxdesign/core/Stack"
import { StatusDot } from "@astryxdesign/core/StatusDot"
import { Switch } from "@astryxdesign/core/Switch"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Table } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { TextArea } from "@astryxdesign/core/TextArea"
import { ArrowUpRight, Check, Copy, RotateCcw } from "lucide-react"
import { useMemo, useState } from "react"
import { brakes, configurationName, presets, reference, simulateBuild, tubs, wheels, type Build, type Performance } from "@/engine/physics"
import { CommissionDialog } from "./CommissionDialog"
import { EngineeringPlot } from "./EngineeringPlot"

const styles = stylex.create({
  controls: {
    backgroundColor: "var(--draft-paper)",
    borderColor: colorVars["--color-border"],
    minWidth: 0
  },
  readout: {
    minWidth: 0,
    fontVariantNumeric: "tabular-nums",
    color: colorVars["--color-text-primary"]
  },
  heading: {
    letterSpacing: "-0.04em",
    color: colorVars["--color-text-primary"]
  },
  spec: {
    borderTopWidth: "var(--hairline)",
    borderTopColor: colorVars["--color-border"],
    borderTopStyle: "solid",
    paddingTop: spacingVars["--spacing-8"]
  }
})

const categories = ["Aerodynamics", "Chassis", "Powertrain"]
const degrees = (n: number) => `${n > 0 ? "+" : ""}${n}°`
const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 })

function Choice<T extends string>({ label, value, options, change }: {
  label: string, value: T, options: readonly T[], change: (value: T) => void
}) {
  return <Selector label={label} value={value} options={[...options]} onChange={next => {
    const option = options.find(v => v === next)
    if (option) change(option)
  }} />
}

function Controls({ build, change }: { build: Build, change: (build: Build) => void }) {
  const [category, select] = useState(categories[0])
  const preset = configurationName(build)
  return <Card xstyle={styles.controls} padding={6}>
    <Stack gap={6}>
      <Stack direction="horizontal" justify="between" align="center">
        <Heading level={3} weight="medium" xstyle={styles.heading}>Configuration</Heading>
        <Button label="Reset" size="sm" variant="ghost" icon={<RotateCcw size={15} />}
          onClick={() => change(reference)} isDisabled={preset === "Pista Active"} />
      </Stack>
      <Selector label="Setup preset" value={preset in presets ? preset : undefined} placeholder="Bespoke"
        options={Object.keys(presets)} onChange={name => { if (name) change(presets[name]) }} />
      <TabList role="tablist" aria-label="Configuration" value={category} onChange={select} hasDivider size="sm" edge="outset">
        {categories.map(name => <Tab key={name} label={name} value={name} panelId="controls-panel" />)}
      </TabList>
      <section role="tabpanel" id="controls-panel" aria-label={category}>
        {category === "Aerodynamics" && <Stack gap={6}>
          <Slider label="Front splitter angle" min={-2} max={6} step={0.5} value={build.splitter}
            onChange={(splitter: number) => change({ ...build, splitter })} formatValue={degrees} valueDisplay="text"
            marks={[{ value: -2, label: "−2°" }, { value: 6, label: "+6°" }]} />
          <Slider label="Rear wing incidence" min={0} max={14} step={0.5} value={build.wing}
            onChange={(wing: number) => change({ ...build, wing })} formatValue={degrees} valueDisplay="text"
            marks={[{ value: 0, label: "0°" }, { value: 14, label: "+14°" }]} />
          <Divider />
          <Switch label="Active Venturi / DRS" labelPosition="start" labelSpacing="spread" value={build.active}
            onChange={active => change({ ...build, active })} />
          <Text color="secondary">Active tunnels add load through corners. DRS reduces drag on the straights.</Text>
        </Stack>}
        {category === "Chassis" && <Stack gap={6}>
          <Choice label="Tub specification" options={tubs} value={build.tub} change={tub => change({ ...build, tub })} />
          <Choice label="Wheels" options={wheels} value={build.wheels} change={wheels => change({ ...build, wheels })} />
          <Choice label="Brakes" options={brakes} value={build.brakes} change={brakes => change({ ...build, brakes })} />
        </Stack>}
        {category === "Powertrain" && <Stack gap={6}>
          <Grid columns={2} gap={4}>
            <Stack gap={2}><Text color="secondary">Displacement</Text><Text type="large">4.0 L · V12</Text></Stack>
            <Stack gap={2}><Text color="secondary">Redline</Text><Text type="large">9,200 rpm</Text></Stack>
          </Grid>
          <Divider />
          <Switch label="Titanium exhaust valves" value={build.valves} labelPosition="start" labelSpacing="spread"
            onChange={valves => change({ ...build, valves })} />
          <Text color="secondary">{build.valves
            ? "Open valves shorten the exhaust path at high revs. Peak output is 890 PS."
            : "Closed valves route the exhaust through the silencers. Peak output is 874 PS."}</Text>
        </Stack>}
      </section>
    </Stack>
  </Card>
}

function Readouts({ stats }: { stats: Performance }) {
  const numbers = [
    ["Dry weight", integer.format(stats.mass), "kg"],
    ["Power-to-weight", integer.format(stats.powerToWeight), "PS/t"],
    ["Downforce @ 250 km/h", stats.downforce, "kg"],
    ["Aero balance", stats.balance.toFixed(1), "% F"],
    ["0–200 km/h", stats.acceleration.toFixed(2), "s"],
    ["200–0 braking", stats.braking.toFixed(1), "m"]
  ]
  return <dl className="metrics gauges" aria-label="Simulated performance">
    {numbers.map(([name, value, unit]) => <Stack key={name} gap={2}>
      <dt>{name}</dt><dd>{value} <small>{unit}</small></dd>
    </Stack>)}
  </dl>
}

function specification(build: Build, stats: Performance) {
  return [
    { name: "Setup", value: configurationName(build) },
    { name: "Tub", value: build.tub },
    { name: "Wheels", value: build.wheels },
    { name: "Brakes", value: build.brakes },
    { name: "Engine", value: `4.0L NA V12 · ${stats.power} PS` },
    { name: "Titanium exhaust valves", value: build.valves ? "Open" : "Closed" },
    { name: "Splitter / rear wing", value: `${degrees(build.splitter)} / ${degrees(build.wing)}` },
    { name: "Active Venturi / DRS", value: build.active ? "Enabled" : "Disabled" },
    { name: "Dry weight", value: `${integer.format(stats.mass)} kg` },
    { name: "Downforce at 250 km/h", value: `${stats.downforce} kg` }
  ]
}

function CopySpec({ json }: { json: string }) {
  const [result, setResult] = useState<"copy" | "copied" | "manual">("copy")
  async function copy() {
    try {
      await navigator.clipboard.writeText(json)
      setResult("copied")
      window.setTimeout(() => setResult("copy"), 2400)
    } catch {
      setResult("manual")
    }
  }
  return <Stack gap={3}>
    <Button label={result === "copied" ? "Copied" : "Copy Spec JSON"}
      icon={result === "copied" ? <Check size={16} /> : <Copy size={16} />} onClick={copy} />
    {result === "manual" && <TextArea label="Copy this specification" value={json} isReadOnly rows={6} onFocus={e => e.target.select()} />}
  </Stack>
}

export function EngineeringBench({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [build, setBuild] = useState(reference)
  const stats = useMemo(() => simulateBuild(build), [build])
  const rows = specification(build, stats)
  const json = JSON.stringify({ model: "Tipo 01", configuration: build, specification: Object.fromEntries(rows.map(row => [row.name, row.value])) }, null, 2)

  return <section className="chapter bench" id="engineering" aria-label="Engineering bench">
    <Section variant="transparent" padding={0}>
      <Stack gap={10}>
        <header className="chapter-head">
          <h2 className="editorial">Engineering <em>bench</em>.</h2>
          <Stack direction="horizontal" align="center" gap={2}>
            <StatusDot variant="accent" label="Live" /><p className="bench-caption">Live simulation</p>
          </Stack>
        </header>
        <article className="workbench">
          <Controls build={build} change={setBuild} />
          <Stack gap={6} xstyle={styles.readout}>
            <Readouts stats={stats} />
            <EngineeringPlot build={build} stats={stats} />
          </Stack>
        </article>
        <Stack gap={6} xstyle={styles.spec}>
          <header className="chapter-head">
            <Stack direction="horizontal" gap={3} align="center">
              <Heading level={3} weight="medium" xstyle={styles.heading}>Chassis specification</Heading>
              <Badge label={rows.length} />
            </Stack>
            <Stack direction="horizontal" gap={3} wrap="wrap">
              <CopySpec json={json} key={json} />
              <Button label="Request Allocation" endContent={<ArrowUpRight size={16} />} variant="primary" onClick={() => onOpenChange(true)} />
            </Stack>
          </header>
          <Table data={rows} idKey="name" dividers="rows" columns={[
            { key: "name", header: "Component" }, { key: "value", header: "Tipo 01", align: "end" }
          ]} />
        </Stack>
      </Stack>
    </Section>
    <CommissionDialog open={open} onOpenChange={onOpenChange}
      specification={["Stradale Tipo 01", ...rows.map(row => `${row.name} — ${row.value}`)].join("\n")} />
  </section>
}
