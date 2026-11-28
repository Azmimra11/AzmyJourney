import { PageShell } from "../components/PageShell"
import { ContactSection } from "../components/ContactSection"
import { SiteFooter } from "../components/SiteFooter"

export default function Contact() {
  return (
    <PageShell>
      <div className="md:-mt-ds-2xl" data-oid="aeeb6a3034">
        <ContactSection id="contact-page" headingLevel="h1" />
      </div>
      <SiteFooter />
    </PageShell>
  )
}
