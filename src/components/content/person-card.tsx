import { Card } from "@/components/ui/card";
import { MediaSlot } from "@/components/ui/media-slot";
import type { Person } from "@/content/types";

/**
 * Officer / council card.
 *
 * Contact details are deliberately absent: `showContact` defaults to false in the
 * data model (doc 03 §1) because publishing student phone numbers and emails on an
 * indexable page is a privacy problem, not a feature. The office can opt individuals
 * in from the admin panel.
 */
export function PersonCard({ person }: { person: Person }) {
  const pending = person.name === "To be added";

  return (
    <Card as="li" className="overflow-hidden">
      <MediaSlot
        alt={person.photo.alt}
        media={person.photo}
        ratio="1/1"
        rounded={false}
        compact
        className="border-0 border-b"
      />
      <div className="p-3">
        <p
          className={
            pending
              ? "font-semibold text-ink-500 italic"
              : "font-semibold text-ink-900"
          }
        >
          {person.name}
        </p>
        <p className="mt-0.5 text-sm text-navy-600">{person.designation}</p>
        {person.department && (
          <p className="mt-0.5 text-sm text-ink-500">{person.department}</p>
        )}
        {person.session && (
          <p className="mt-1 text-xs text-ink-500" data-tabular>
            Session {person.session}
          </p>
        )}
      </div>
    </Card>
  );
}
