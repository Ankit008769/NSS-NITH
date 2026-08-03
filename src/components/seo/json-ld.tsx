import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";

/**
 * Schema.org structured data.
 *
 * The payload is built here from typed inputs and serialised with
 * `JSON.stringify`, never assembled as a string. `<` is escaped on the way out
 * so a title containing `</script>` cannot close the tag and turn a notice
 * heading into executable markup — the classic JSON-LD injection.
 */

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

const base = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

/** Site-wide identity. Rendered once, in the public layout. */
export function OrganizationJsonLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "GovernmentOrganization",
        name: `${siteConfig.name}, ${siteConfig.institute}`,
        alternateName: siteConfig.shortName,
        url: base(),
        parentOrganization: {
          "@type": "GovernmentOrganization",
          name: siteConfig.parentOrg,
        },
        slogan: siteConfig.motto,
      }}
    />
  );
}

export function NoticeJsonLd({
  title,
  summary,
  slug,
  publishedAt,
}: {
  title: string;
  summary: string;
  slug: string;
  publishedAt: string;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description: summary,
        datePublished: publishedAt,
        mainEntityOfPage: `${base()}/notices/${slug}`,
        publisher: {
          "@type": "GovernmentOrganization",
          name: `${siteConfig.name}, ${siteConfig.institute}`,
        },
      }}
    />
  );
}

export function EventJsonLd({
  title,
  summary,
  slug,
  startAt,
  endAt,
  venue,
}: {
  title: string;
  summary: string;
  slug: string;
  startAt: string;
  endAt?: string;
  venue: string;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Event",
        name: title,
        description: summary,
        startDate: startAt,
        ...(endAt ? { endDate: endAt } : {}),
        // These events are physical gatherings in and around the campus, and
        // Google warns on Event markup that omits the attendance mode.
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: {
          "@type": "Place",
          name: venue,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Hamirpur",
            addressRegion: "Himachal Pradesh",
            addressCountry: "IN",
          },
        },
        organizer: {
          "@type": "GovernmentOrganization",
          name: `${siteConfig.name}, ${siteConfig.institute}`,
          url: base(),
        },
        url: `${base()}/events/${slug}`,
        isAccessibleForFree: true,
      }}
    />
  );
}
