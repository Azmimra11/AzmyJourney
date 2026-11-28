import { PageShell } from "../components/PageShell"
import { GlobalContactSection } from "../components/GlobalContactSection"
import { SiteFooter } from "../components/SiteFooter"

export default function Contact() {
  return (
    <PageShell>
      <GlobalContactSection headingLevel="h1" />
      <SiteFooter />
    </PageShell>
  )
}
