import type { Metadata } from "next"
import Schema from "@/content/Schema"
import Overview from "@/sections/Overview"
import Airflow from "@/sections/Airflow"
import Engine from "@/sections/Engine"
import Structure from "@/sections/Structure"
import Cockpit from "@/sections/Cockpit"
import Commission from "@/sections/Commission"
import Footer from "@/sections/Commission/Footer"

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default function Page() {
  return (
    <>
      <Schema />
      <main id="content" tabIndex={-1}>
        <Overview />
        <Airflow />
        <Engine />
        <Structure />
        <Cockpit />
        <Commission />
      </main>
      <Footer />
    </>
  )
}
