import { cockpit } from "@/content"
import Scene from "./Scene"

export default function Cockpit() {
  return (
    <section id={cockpit.id} data-gear={5} aria-labelledby="cockpit-title">
      <Scene />
    </section>
  )
}
