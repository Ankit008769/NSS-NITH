import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeJsonLd } from "@/components/seo/json-ld";
import { Breadcrumb, PageHeader } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { PdfChip } from "@/components/ui/pdf-chip";
import { formatDate, isNew } from "@/lib/utils";
import { getNotice, getNotices } from "@/server/repos";

/** Pre-render every notice at build time. */
export async function generateStaticParams() {
  return (await getNotices()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata(
  props: PageProps<"/notices/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const notice = await getNotice(slug);
  if (!notice) return { title: "Notice not found" };
  return {
    title: notice.title,
    description: notice.summary,
    openGraph: {
      title: notice.title,
      description: notice.summary,
      type: "article",
      publishedTime: notice.publishedAt,
    },
  };
}

export default async function NoticePage(props: PageProps<"/notices/[slug]">) {
  const { slug } = await props.params;
  const notice = await getNotice(slug);
  if (!notice) notFound();

  return (
    <>
      <NoticeJsonLd
        title={notice.title}
        summary={notice.summary}
        slug={notice.slug}
        publishedAt={notice.publishedAt}
      />
      <Breadcrumb
        items={[
          { label: "Notices", href: "/notices" },
          { label: notice.title },
        ]}
      />
      <PageHeader
        title={notice.title}
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="category">{notice.category}</Badge>
            {isNew(notice.publishedAt) && <Badge variant="new">New</Badge>}
            <span className="text-sm text-ink-500" data-tabular>
              Published{" "}
              <time dateTime={notice.publishedAt}>
                {formatDate(notice.publishedAt)}
              </time>
            </span>
            {notice.session && (
              <span className="text-sm text-ink-500">
                · Session {notice.session}
              </span>
            )}
          </div>
        }
      />

      <div className="container-content py-8 sm:py-10">
        <article className="measure space-y-4 text-ink-700">
          <p className="text-body font-medium text-ink-900">{notice.summary}</p>
          {notice.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </article>

        {notice.attachments && notice.attachments.length > 0 && (
          <section className="mt-8">
            <h2 className="text-h3">Attachments</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {notice.attachments.map((a) => (
                <li key={a.title}>
                  <PdfChip
                    href={a.href}
                    label={a.title}
                    bytes={a.bytes}
                    pages={a.pages}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-12 border-t border-ink-300 pt-4 text-xs text-ink-500">
          Last updated:{" "}
          <time dateTime={notice.publishedAt}>{formatDate(notice.publishedAt)}</time>
        </p>
      </div>
    </>
  );
}
