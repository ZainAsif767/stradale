import Header from "@/components/Header"
import Hero from "@/components/Hero"
import VehicleSchema from "@/components/VehicleSchema"
import StradaleInstrument from "@/components/StradaleInstrument"
import { Arrow, Brand } from "@/components/Primitives"
import { nav } from "@/components/instrument"
import { preview } from "@/components/EngineeringBench.copy"
import styles from "@/components/EngineeringBench.module.css"

export const metadata = { alternates: { canonical: "/" } }

export default function Page() {
  return (
    <>
      <VehicleSchema />
      <Header />
      <main id="content" tabIndex={-1}>
        <Hero />
        <StradaleInstrument />
      </main>
      <footer className={styles.footer}>
        <Brand />
        <a href={nav[0].href}>{preview.top}<span className="round"><Arrow direction="up" /></span></a>
      </footer>
    </>
  )
}
