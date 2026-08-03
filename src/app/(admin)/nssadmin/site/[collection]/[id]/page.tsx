import { notFound } from "next/navigation";

import { CollectionForm } from "@/components/admin/collection-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { atLeast, requireUser } from "@/lib/auth/guard";
import { deleteCollectionItemAction } from "@/server/admin/actions/collections";
import { findCollection } from "@/server/admin/collections/registry";

export default async function EditCollectionItemPage(
  props: PageProps<"/nssadmin/site/[collection]/[id]">,
) {
  const user = await requireUser();
  const { collection: key, id } = await props.params;
  const { created } = await props.searchParams;

  const collection = findCollection(key);
  if (!collection) notFound();

  const values = await collection.adapter.get(id);
  if (!values) notFound();

  const canEdit = atLeast(user, collection.minRole);

  return (
    <>
      <AdminPageHeader
        title={`Edit ${collection.singular}`}
        crumbs={[
          { label: "Site content", href: "/nssadmin/site" },
          { label: collection.label, href: `/nssadmin/site/${collection.key}` },
          { label: "Edit" },
        ]}
      />

      {created && (
        <p
          role="status"
          className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success"
        >
          Added.
        </p>
      )}

      {canEdit ? (
        <CollectionForm
          collectionKey={collection.key}
          singular={collection.singular}
          fields={collection.fields}
          values={values}
          id={id}
        />
      ) : (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          You do not have permission to edit this.
        </p>
      )}

      {canEdit && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this {collection.singular}</h2>
          <p className="mt-1 text-sm text-ink-700">
            Permanent. To take it off the public site without losing it, untick the
            visibility box above instead.
          </p>
          <form action={deleteCollectionItemAction} className="mt-3">
            <input type="hidden" name="__collection" value={collection.key} />
            <input type="hidden" name="id" value={id} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
            >
              Delete permanently
            </button>
          </form>
        </section>
      )}
    </>
  );
}
