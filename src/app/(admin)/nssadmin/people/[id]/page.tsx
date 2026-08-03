import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/page-header";
import { PersonForm } from "@/components/admin/person-form";
import { can, requireUser } from "@/lib/auth/guard";
import { deletePersonAction } from "@/server/admin/actions/people";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit person" };

export default async function EditPersonPage(
  props: PageProps<"/nssadmin/people/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const person = await requireDb().person.findUnique({
    where: { id },
    include: { photo: { select: { alt: true } } },
  });
  if (!person) notFound();

  return (
    <>
      <AdminPageHeader
        title={person.name}
        crumbs={[{ label: "People", href: "/nssadmin/people" }, { label: "Edit" }]}
      />

      {created && (
        <p
          role="status"
          className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success"
        >
          Added to the roster.
        </p>
      )}

      <PersonForm
        mode="edit"
        initial={{
          id: person.id,
          name: person.name,
          role: person.role,
          designation: person.designation,
          department: person.department ?? "",
          session: person.session ?? "",
          unit: person.unit ?? "",
          branch: person.branch ?? "",
          rollNumber: person.rollNumber ?? "",
          email: person.email ?? "",
          phone: person.phone ?? "",
          order: person.order,
          isPublic: person.isPublic,
          showContact: person.showContact,
          photoAlt: person.photo?.alt ?? "",
        }}
      />

      {can.deleteMedia(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Remove from the roster</h2>
          <p className="mt-1 text-sm text-ink-700">
            Permanent. To take someone off the public site temporarily, untick
            &ldquo;Show this person&rdquo; above instead.
          </p>
          <form action={deletePersonAction} className="mt-3">
            <input type="hidden" name="id" value={person.id} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
            >
              Remove permanently
            </button>
          </form>
        </section>
      )}
    </>
  );
}
