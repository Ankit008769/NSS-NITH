import { notFound } from "next/navigation";

import { CollectionForm } from "@/components/admin/collection-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { atLeast, requireUser } from "@/lib/auth/guard";
import { findCollection } from "@/server/admin/collections/registry";

export default async function NewCollectionItemPage(
  props: PageProps<"/nssadmin/site/[collection]/new">,
) {
  const user = await requireUser();
  const { collection: key } = await props.params;

  const collection = findCollection(key);
  if (!collection) notFound();
  if (!atLeast(user, collection.minRole)) {
    return (
      <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
        You do not have permission to edit this.
      </p>
    );
  }

  // New items default to visible and to the end of the list.
  const defaults: Record<string, unknown> = { isActive: true, order: 0 };

  return (
    <>
      <AdminPageHeader
        title={`Add ${collection.singular}`}
        crumbs={[
          { label: "Site content", href: "/nssadmin/site" },
          { label: collection.label, href: `/nssadmin/site/${collection.key}` },
          { label: "Add" },
        ]}
      />
      <CollectionForm
        collectionKey={collection.key}
        singular={collection.singular}
        fields={collection.fields}
        values={defaults}
      />
    </>
  );
}
