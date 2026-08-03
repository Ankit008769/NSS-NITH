import "server-only";

import { cache } from "react";

import type { DocumentItem } from "@/content/types";

import { fromSource } from "./base";
import { toDocument } from "./mappers";
import { PUBLIC_STATUS } from "./queries";

export const getDocuments = cache(async (): Promise<DocumentItem[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.document.findMany({
        where: PUBLIC_STATUS,
        orderBy: [{ year: "desc" }, { title: "asc" }],
      });
      return rows.map(toDocument);
    },
    (snapshot) => snapshot.documents,
  );
});
