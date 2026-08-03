import type { Metadata } from "next";
import { KonarkWheel } from "@/components/brand/konark-wheel";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About NSS",
  description:
    "The National Service Scheme — its motto, emblem, objectives and history.",
};

export default function AboutNssPage() {
  return (
    <PageShell
      crumbs={[{ label: "About", href: "/about/nss" }, { label: "About NSS" }]}
      title="About the National Service Scheme"
      lead="A central-sector scheme of the Ministry of Youth Affairs & Sports that gives students a structured way to serve the community alongside their studies."
    >
      <Prose>
        <p>
          The National Service Scheme was launched in 1969 and is administered by the
          Ministry of Youth Affairs &amp; Sports, Government of India. It operates
          through universities, colleges and institutions across the country, with
          volunteer units attached to each participating institution.
        </p>

        <h2>The motto</h2>
        <p>
          The motto of the National Service Scheme is{" "}
          <strong>&ldquo;NOT ME BUT YOU&rdquo;</strong>. It expresses the essence of
          democratic living and upholds the need to appreciate another person&rsquo;s
          point of view first, and to show consideration for fellow human beings.
        </p>

        <h2>The emblem</h2>
        <p>
          The NSS emblem is based on the giant <em>Rath</em> wheel of the Konark Sun
          Temple in Odisha — the Black Pagoda. The wheel portrays the cycle of
          creation, preservation and release, and signifies movement in life across
          time and space. It stands for continuity as well as change.
        </p>
        <p>
          The eight bars of the wheel represent the twenty-four hours of a day,
          reminding the volunteer to be ready for service at any time.
        </p>

        <h3>The badge colours</h3>
        <ul>
          <li>
            <strong>Red</strong> indicates that the volunteer is full of young blood
            that is lively, active, energetic and full of high spirit.
          </li>
          <li>
            <strong>Navy blue</strong> indicates the cosmos, of which the NSS is a tiny
            part, ready to contribute its share for the welfare of mankind.
          </li>
        </ul>

        <Callout tone="info" title="Note on the emblem shown on this site">
          The mark used across this website is a line-art interpretation of the Konark
          wheel. The official NSS emblem will be uploaded by the NSS office through the
          administration panel.
        </Callout>

        <h2>Objectives</h2>
        <p>
          The scheme aims to develop a volunteer&rsquo;s personality and character
          through community service. Its stated objectives include:
        </p>
        <ul>
          <li>Understanding the community in which the volunteer works</li>
          <li>Understanding oneself in relation to that community</li>
          <li>Identifying the needs and problems of the community</li>
          <li>Developing a sense of social and civic responsibility</li>
          <li>
            Applying education to finding practical solutions to individual and
            community problems
          </li>
          <li>Developing competence for group living and shared responsibility</li>
          <li>Acquiring skills to mobilise community participation</li>
          <li>Developing capacity to meet emergencies and natural disasters</li>
          <li>Practising national integration and social harmony</li>
        </ul>

        <h2>The volunteer&rsquo;s commitment</h2>
        <p>
          An enrolled volunteer completes <strong>120 hours of service a year</strong>,
          or 240 hours over two years, and takes part in at least one{" "}
          <strong>Special Camping Programme</strong> — a seven-day residential camp in
          an adopted village or community.
        </p>
      </Prose>

      <div className="mt-10 flex items-center justify-center gap-6 rounded-md border border-gold-500 bg-gold-100 p-6">
        <KonarkWheel size={64} className="text-maroon-600" />
        <p className="font-serif text-h3 font-semibold tracking-[0.12em] text-maroon-700 uppercase">
          Not me but you
        </p>
      </div>
    </PageShell>
  );
}
