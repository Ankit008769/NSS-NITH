import "server-only";

import { cache } from "react";

import type { Person, PersonRole } from "@/content/types";

import { fromSource } from "./base";
import { PERSON_ROLE_TO_DB, toPerson } from "./mappers";
import { personInclude } from "./queries";

/**
 * `isPublic` is the editor's switch for hiding a roster entry. Contact details
 * are governed separately by `showContact` and are not exposed by these
 * projections at all — see the Person model note in prisma/schema.prisma.
 */
export const getPeopleByRole = cache(
  async (role: PersonRole): Promise<Person[]> =>
    fromSource(
      async (db) => {
        const rows = await db.person.findMany({
          where: { role: PERSON_ROLE_TO_DB[role], isPublic: true },
          include: personInclude,
          orderBy: { order: "asc" },
        });
        return rows.map(toPerson);
      },
      (snapshot) =>
        snapshot.people
          .filter((p) => p.role === role)
          .sort((a, b) => a.order - b.order),
    ),
);

export const getPeople = cache(async (): Promise<Person[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.person.findMany({
        where: { isPublic: true },
        include: personInclude,
        orderBy: [{ role: "asc" }, { order: "asc" }],
      });
      return rows.map(toPerson);
    },
    (snapshot) => snapshot.people,
  );
});
