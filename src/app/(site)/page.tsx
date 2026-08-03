import Link from "next/link";
import { KonarkWheel } from "@/components/brand/konark-wheel";
import { AlbumCard } from "@/components/content/album-card";
import { EventRow } from "@/components/content/event-card";
import { NoticeRow } from "@/components/content/notice-row";
import { WingTile } from "@/components/content/wing-tile";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { ButtonLink } from "@/components/ui/button";
import { Card, SectionHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MediaSlot } from "@/components/ui/media-slot";
import { importantLinks, siteConfig } from "@/lib/site-config";
import {
  getAchievements,
  getAlbums,
  getHeroSlides,
  getLatestNotices,
  getStats,
  getUpcomingEvents,
  getWings,
} from "@/server/repos";
import { formatDate } from "@/lib/utils";

/**
 * The "New" badge window and the upcoming-events list are both relative to now, so
 * the page is regenerated hourly rather than frozen at build time.
 */
export const revalidate = 3600;

/**
 * Home page — notice-first, not hero-first (doc 02 §3).
 *
 * Institutional visitors arrive looking for a specific notice or date, so the
 * two-column Announcements / Upcoming Events row sits directly under the hero and
 * above everything promotional.
 */
export default async function HomePage() {
  const [heroSlides, notices, upcoming, stats, wings, albums, achievements] =
    await Promise.all([
      getHeroSlides(),
      getLatestNotices(6),
      getUpcomingEvents(),
      getStats(),
      getWings(),
      getAlbums(),
      getAchievements(),
    ]);
  const events = upcoming.slice(0, 4);

  return (
    <>
      {/*
        Every page needs exactly one h1. The hero headline can't be it — it changes
        as the carousel rotates, so a screen-reader user would get a different page
        title depending on timing. A stable visually-hidden h1 names the page instead,
        and the hero headlines stay at h2.
      */}
      <h1 className="sr-only">
        {siteConfig.name}, {siteConfig.institute}
      </h1>

      <HeroCarousel slides={heroSlides} />

      {/* ── Motto band ─────────────────────────────────────────────────── */}
      <section aria-label="Motto" className="border-b border-gold-500 bg-gold-100">
        <div className="container-content flex items-center justify-center gap-4 py-4">
          <KonarkWheel size={28} className="text-maroon-600" />
          <p className="text-center font-serif text-h4 font-semibold tracking-[0.15em] text-maroon-700 uppercase">
            {siteConfig.motto}
          </p>
          <KonarkWheel size={28} className="text-maroon-600" />
        </div>
      </section>

      {/* ── Announcements + Upcoming events ────────────────────────────── */}
      <section className="container-content py-10">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <SectionHeading
              title="Announcements"
              action={
                <Link
                  href="/notices"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-600 hover:underline"
                >
                  View all notices
                </Link>
              }
            />
            {notices.length > 0 ? (
              <ul>
                {notices.map((notice) => (
                  <NoticeRow key={notice.slug} notice={notice} compact />
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No announcements yet"
                description="Notices published by the NSS office will appear here."
              />
            )}
          </div>

          <div className="lg:col-span-2">
            <SectionHeading
              title="Upcoming Events"
              action={
                <Link
                  href="/events"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-600 hover:underline"
                >
                  All events
                </Link>
              }
            />
            {events.length > 0 ? (
              <ul>
                {events.map((event) => (
                  <EventRow key={event.slug} event={event} />
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No upcoming events"
                description="Scheduled activities will be listed here."
              />
            )}
          </div>
        </div>
      </section>

      {/* ── Impact counters ────────────────────────────────────────────── */}
      <section
        aria-labelledby="impact-heading"
        className="border-y border-ink-300 bg-navy-600"
      >
        <div className="container-content py-8">
          <h2 id="impact-heading" className="sr-only">
            Our work in numbers
          </h2>
          <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {stats.map((stat) => (
              <li key={stat.label} className="text-center">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-paper/10 text-paper">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d={stat.iconPath} />
                  </svg>
                </span>
                <p className="mt-2 font-serif text-h2 font-bold text-paper" data-tabular>
                  {stat.value > 0 ? stat.value.toLocaleString("en-IN") : "—"}
                  {stat.suffix}
                </p>
                <p className="mt-0.5 text-sm text-paper/80">{stat.label}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-xs text-paper/70">
            Figures are maintained by the NSS office and updated each session.
          </p>
        </div>
      </section>

      {/* ── Wings ──────────────────────────────────────────────────────── */}
      <section className="container-content py-10">
        <SectionHeading
          title="Our Wings"
          action={
            <Link
              href="/programmes"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-600 hover:underline"
            >
              All programmes
            </Link>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wings.map((wing) => (
            <WingTile key={wing.slug} wing={wing} />
          ))}
        </ul>
      </section>

      {/* ── About ──────────────────────────────────────────────────────── */}
      <section className="border-y border-ink-300 bg-paper">
        <div className="container-content grid items-center gap-8 py-10 lg:grid-cols-2">
          <div>
            <SectionHeading title="About NSS at NIT Hamirpur" />
            <div className="measure space-y-3 text-ink-700">
              <p>
                The National Service Scheme is a central-sector scheme of the Ministry
                of Youth Affairs &amp; Sports that gives students a structured way to
                take part in community service alongside their studies.
              </p>
              <p>
                Our unit works in the schools, villages and hospitals around the NIT
                Hamirpur campus — teaching, running health and blood donation camps,
                plantation and sanitation drives, and a seven-day residential camp each
                year in an adopted village.
              </p>
              <p>
                Volunteers commit 120 hours of service a year, or 240 hours over two
                years, and carry the scheme&apos;s motto into that work:{" "}
                <strong className="text-ink-900">not me, but you</strong>.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/about/unit" variant="primary">
                Read more
              </ButtonLink>
              <ButtonLink href="/about/nss" variant="secondary">
                About the scheme
              </ButtonLink>
            </div>
          </div>
          <MediaSlot
            alt="Volunteers of the NSS unit at NIT Hamirpur during a community programme"
            label="About section photograph"
            ratio="4/3"
          />
        </div>
      </section>

      {/* ── Recent gallery ─────────────────────────────────────────────── */}
      <section className="container-content py-10">
        <SectionHeading
          title="From our activities"
          action={
            <Link
              href="/gallery"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-600 hover:underline"
            >
              Full gallery
            </Link>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {albums.map((album) => (
            <AlbumCard key={album.slug} album={album} />
          ))}
        </ul>
      </section>

      {/* ── Achievements ───────────────────────────────────────────────── */}
      <section className="border-y border-ink-300 bg-paper">
        <div className="container-content py-10">
          <SectionHeading
            title="Achievements & Recognition"
            action={
              <Link
                href="/achievements"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-navy-600 hover:underline"
              >
                All achievements
              </Link>
            }
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {achievements.map((item, i) => (
              <Card as="li" key={`${item.title}-${i}`} className="overflow-hidden">
                <MediaSlot
                  alt={item.media.alt}
                  ratio="16/9"
                  rounded={false}
                  className="border-0 border-b"
                />
                <div className="p-4">
                  <h3 className="text-h4">{item.title}</h3>
                  {item.date && (
                    <p className="mt-1 text-sm text-ink-500" data-tabular>
                      {formatDate(item.date)}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-ink-700">{item.description}</p>
                </div>
              </Card>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Join CTA ───────────────────────────────────────────────────── */}
      <section aria-labelledby="join-heading" className="bg-navy-800">
        <div className="container-content flex flex-col items-start gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2
              id="join-heading"
              className="font-serif text-h2 font-semibold text-paper"
            >
              Join the NSS unit
            </h2>
            <p className="measure mt-2 text-paper/85">
              Enrolment opens each session. Volunteers complete 120 hours of service a
              year and take part in one special camping programme.
            </p>
          </div>
          <ButtonLink href="/join" variant="accent" size="lg" className="shrink-0">
            Enrolment details
          </ButtonLink>
        </div>
      </section>

      {/* ── Important links ────────────────────────────────────────────── */}
      <section className="container-content py-10">
        <SectionHeading title="Important Links" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {importantLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center justify-between gap-3 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm font-medium text-navy-700 shadow-card hover:border-navy-600 hover:bg-navy-50"
              >
                {link.label}
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                  focusable="false"
                  className="shrink-0 text-ink-500"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
