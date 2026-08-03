import { createScriptClient } from "./db-client";
const db = createScriptClient();
async function main() {
  // A notice whose title tries to break out of the JSON-LD <script> block.
  const slug = "jsonld-injection-probe";
  await db.notice.deleteMany({ where: { slug } });
  await db.notice.create({ data: {
    slug, title: `Exam notice </script><script>alert('xss')</script>`,
    summary: "Probe for JSON-LD escaping.", body: ["Probe."],
    category: "GENERAL", status: "PUBLISHED", publishAt: new Date(),
  }});
  console.log("probe notice created:", slug);
}
main().catch(console.error).finally(() => void db.$disconnect());
