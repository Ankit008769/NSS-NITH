import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  EventRegisterButton,
  EventStatusBadge,
} from "@/components/content/event-time-status";
import { EventJsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, PageHeader } from "@/components/ui/breadcrumb";
import { Card, CardBody } from "@/components/ui/card";
import { MediaSlot } from "@/components/ui/media-slot";
import { PdfChip } from "@/components/ui/pdf-chip";
import { formatDate, formatTime } from "@/lib/utils";
import { getAlbum, getEvent, getEvents, getWingMap } from "@/server/repos";

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata(
  props: PageProps<"/events/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event not found" };
  return {
    title: event.title,
    description: event.summary,
    openGraph: { title: event.title, description: event.summary, type: "article" },
  };
}

export default async function EventPage(props: PageProps<"/events/[slug]">) {
  const { slug } = await props.params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const wing = (await getWingMap()).get(event.wing);
  const album = event.albumSlug ? await getAlbum(event.albumSlug) : null;

  return (
    <>
      <EventJsonLd
        title={event.title}
        summary={event.summary}
        slug={event.slug}
        startAt={event.startAt}
        {...(event.endAt ? { endAt: event.endAt } : {})}
        venue={event.venue}
      />
      <Breadcrumb
        items={[{ label: "Events", href: "/events" }, { label: event.title }]}
      />
      <PageHeader
        title={event.title}
        meta={
          <div className="flex flex-wrap items-center gap-2">
            {wing && <Badge variant="wing">{wing.name}</Badge>}
            {/* Computed against the visitor's clock — see EventStatusBadge. */}
            <EventStatusBadge
              startAt={event.startAt}
              endAt={event.endAt}
              registrationUrl={event.registrationUrl}
              registrationDeadline={event.registrationDeadline}
            />
          </div>
        }
      />

      {/* schema.org/Event — shared links and search results carry the real date. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: event.title,
            description: event.summary,
            startDate: event.startAt,
            endDate: event.endAt ?? event.startAt,
            eventStatus: "https://schema.org/EventScheduled",
            location: { "@type": "Place", name: event.venue },
            organizer: {
              "@type": "Organization",
              name: "National Service Scheme, NIT Hamirpur",
            },
          }),
        }}
      />

      <div className="container-content grid gap-8 py-8 lg:grid-cols-3 sm:py-10">
        <div className="lg:col-span-2">
          <MediaSlot
            alt={event.cover.alt}
            media={event.cover}
            label={event.cover.label}
            ratio="16/9"
            className="mb-6"
          />

          <div className="measure space-y-4 text-ink-700">
            <p className="text-body font-medium text-ink-900">{event.summary}</p>
            {event.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {(event.volunteersCount !== undefined ||
            event.beneficiaries !== undefined) && (
            <section className="mt-8">
              <h2 className="text-h3">Participation</h2>
              <dl className="mt-3 grid grid-cols-2 gap-4 sm:max-w-md">
                {event.volunteersCount !== undefined && (
                  <div className="rounded-md border border-ink-300 bg-paper p-4">
                    <dt className="text-sm text-ink-500">Volunteers</dt>
                    <dd
                      className="mt-1 font-serif text-h2 font-bold text-navy-700"
                      data-tabular
                    >
                      {event.volunteersCount > 0 ? event.volunteersCount : "—"}
                    </dd>
                  </div>
                )}
                {event.beneficiaries !== undefined && (
                  <div className="rounded-md border border-ink-300 bg-paper p-4">
                    <dt className="text-sm text-ink-500">Beneficiaries</dt>
                    <dd
                      className="mt-1 font-serif text-h2 font-bold text-navy-700"
                      data-tabular
                    >
                      {event.beneficiaries > 0 ? event.beneficiaries : "—"}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {event.report && (
            <section className="mt-8">
              <h2 className="text-h3">Report</h2>
              <div className="mt-3">
                <PdfChip
                  href={event.report.href}
                  label={event.report.title}
                  bytes={event.report.bytes}
                  pages={event.report.pages}
                />
              </div>
            </section>
          )}

          {album && (
            <section className="mt-8">
              <h2 className="text-h3">Photographs</h2>
              <p className="mt-2 text-sm text-ink-700">
                {album.items.length} photographs from this activity.{" "}
                <Link
                  href={`/gallery/${album.slug}`}
                  className="text-navy-600 hover:underline"
                >
                  Open the album
                </Link>
                .
              </p>
            </section>
          )}
        </div>

        {/* Details rail */}
        <aside>
          <Card>
            <CardBody>
              <h2 className="text-h4">Details</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-ink-500">Date</dt>
                  <dd className="mt-0.5 font-medium text-ink-900" data-tabular>
                    <time dateTime={event.startAt}>{formatDate(event.startAt)}</time>
                    {event.endAt &&
                      formatDate(event.endAt) !== formatDate(event.startAt) && (
                        <>
                          {" – "}
                          <time dateTime={event.endAt}>{formatDate(event.endAt)}</time>
                        </>
                      )}
                  </dd>
                </div>
                {!event.isAllDay && (
                  <div>
                    <dt className="text-ink-500">Time</dt>
                    <dd className="mt-0.5 font-medium text-ink-900" data-tabular>
                      {formatTime(event.startAt)}
                      {event.endAt && ` – ${formatTime(event.endAt)}`}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-ink-500">Venue</dt>
                  <dd className="mt-0.5 font-medium text-ink-900">{event.venue}</dd>
                </div>
                {wing && (
                  <div>
                    <dt className="text-ink-500">Wing</dt>
                    <dd className="mt-0.5">
                      <Link
                        href={`/programmes/${wing.slug}`}
                        className="font-medium text-navy-600 hover:underline"
                      >
                        {wing.name}
                      </Link>
                    </dd>
                  </div>
                )}
                {event.registrationDeadline && (
                  <div>
                    <dt className="text-ink-500">Registration closes</dt>
                    <dd className="mt-0.5 font-medium text-ink-900" data-tabular>
                      <time dateTime={event.registrationDeadline}>
                        {formatDate(event.registrationDeadline)}
                      </time>
                    </dd>
                  </div>
                )}
              </dl>

              <EventRegisterButton
                startAt={event.startAt}
                endAt={event.endAt}
                registrationUrl={event.registrationUrl}
                registrationDeadline={event.registrationDeadline}
              />
            </CardBody>
          </Card>
        </aside>
      </div>
    </>
  );
}
