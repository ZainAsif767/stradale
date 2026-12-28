export const chapters = [
  { id: "prologue", name: "Prologue", label: "Tipo 01  /  V12 Hybrid", title: "The shape", accent: "of speed", figure: "Aero monolith",
    copy: "A naturally aspirated V12 hybrid, sculpted by the air that moves around it." },
  { id: "aerodynamics", name: "Active aerodynamics", label: "01  /  Air management", title: "Active", accent: "aerodynamics", figure: "Wing lattice",
    copy: "Three surfaces generate up to 860 kg of downforce at speed." },
  { id: "powertrain", name: "Powertrain", label: "02  /  Powertrain", title: "V12", accent: "Hybrid", figure: "Thermal core",
    copy: "A naturally aspirated 6.5-litre V12 climbs to 9,500 rpm. An axial-flux electric motor fills the gaps between shifts." },
  { id: "apex-lab", name: "Apex Lab", label: "03  /  Telemetry", title: "Apex", accent: "Lab", figure: "Live aero",
    copy: "LIVE AERO & CHASSIS TELEMETRY · 60 HZ" },
  { id: "atelier", name: "Atelier", label: "04  /  Bespoke materials", title: "The", accent: "Atelier", figure: "Material studies",
    copy: "Select a finish to explore its composition and place in the car." },
  { id: "commissioning", name: "Commissioning", label: "05  /  Commissioning", title: "Your", accent: "Stradale", figure: "Circuit at dawn",
    copy: "Each allocation begins with a private conversation. Meet the atelier to commission your Tipo 01." }
] as const

export const specifications = [
  ["0–100 km/h", "2.5", "s"], ["Dry weight", "1,540", "kg"],
  ["Peak downforce", "860", "kg"], ["Redline", "9,500", "rpm"]
]

export const aero = [
  ["Active splitter", "The leading lip extends at speed to load the front axle."],
  ["Articulated rear wing", "Three hinged elements trade drag for grip under braking."],
  ["Venturi diffuser", "Nine fins guide expanding air out from beneath the floor."]
]
