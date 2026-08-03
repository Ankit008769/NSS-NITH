import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MediaSlot } from "@/components/ui/media-slot";
import { getAchievements } from "@/server/repos";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Achievements & Recognition",
  description: "Awards and recognition received by the NSS unit at NIT Hamirpur.",
};

export default async function AchievementsPage() {
  const achievements = await getAchievements();
  return (
    <PageShell
      crumbs={[{ label: "Achievements" }]}
      title="Achievements & Recognition"
      lead="Awards, recognitions and media coverage of the unit's work."
      wide
    >
      {achievements.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((item, i) => (
            <Card as="li" key={`${item.title}-${i}`} className="overflow-hidden">
              <MediaSlot
                alt={item.media.alt}
                media={item.media}
                ratio="16/9"
                rounded={false}
                className="border-0 border-b"
              />
              <div className="p-4">
                <h2 className="text-h4">{item.title}</h2>
                {item.date && (
                  <p className="mt-1 text-sm text-ink-500" data-tabular>
                    <time dateTime={item.date}>{formatDate(item.date)}</time>
                  </p>
                )}
                <p className="mt-2 text-sm text-ink-700">{item.description}</p>
              </div>
            </Card>
          ))}
        </ul>
      ) : (
        <EmptyState title="No achievements recorded yet" />
      )}
    </PageShell>
  );
}
