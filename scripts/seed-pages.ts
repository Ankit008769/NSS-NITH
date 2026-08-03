import { createScriptClient } from "./db-client";

/**
 * Seeds the standing pages from the text that was previously hard-coded in the
 * page components.
 *
 * Idempotent: it upserts by slug and only ever *creates* content. An existing
 * page's blocks are left alone, because by the time this is run a second time
 * the NSS office may have edited them, and a seed script that silently reverts
 * someone's edits is worse than no seed script.
 *
 * `isSystem` marks the pages a government site is required to carry — those
 * cannot be renamed, unpublished or deleted from the admin panel.
 */

type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "callout"; tone: "info" | "warning"; text: string }
  | { type: "definitions"; items: { term: string; description: string }[] };

type PageSeed = {
  slug: string;
  title: string;
  isSystem: boolean;
  seoDescription: string;
  blocks: Block[];
};

const INSTITUTE = "National Institute of Technology Hamirpur";

const PAGES: PageSeed[] = [
  {
    slug: "about/vision-mission",
    title: "Vision & Mission",
    isSystem: false,
    seoDescription: "Vision, mission and objectives of the NSS unit at NIT Hamirpur.",
    blocks: [
      { type: "heading", level: 2, text: "Vision" },
      {
        type: "paragraph",
        text: "That every student who passes through NIT Hamirpur leaves with a working understanding of the community around the campus, and the habit of contributing to it.",
      },
      { type: "heading", level: 2, text: "Mission" },
      {
        type: "list",
        ordered: false,
        items: [
          "To give volunteers sustained, practical contact with the communities neighbouring the institute rather than one-off events",
          "To direct the technical skills of an engineering campus at local problems — sanitation, digital access, water, energy",
          "To run the Special Camping Programme as a genuine residential engagement, not a formality",
          "To keep an honest public record of what the unit does, including what it has not managed to do",
        ],
      },
      { type: "heading", level: 2, text: "Guiding principles" },
      {
        type: "definitions",
        items: [
          {
            term: "Not me but you",
            description:
              "The community’s assessment of its own needs comes before the volunteer’s.",
          },
          {
            term: "Continuity over spectacle",
            description:
              "A weekly teaching session that runs all year is worth more than a single large event.",
          },
          {
            term: "Records that mean something",
            description: "Hours logged reflect work actually done.",
          },
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "This page is edited from the administration panel. The NSS office will replace this text with the unit’s approved vision and mission statement.",
      },
    ],
  },

  {
    slug: "disclaimer",
    title: "Disclaimer",
    isSystem: true,
    seoDescription: "The status of the information published on the NSS NIT Hamirpur website.",
    blocks: [
      {
        type: "paragraph",
        text: `This website is maintained by the National Service Scheme unit of ${INSTITUTE}. Although every effort is made to keep the information on it current and accurate, it should not be treated as a legal statement or relied upon for any legal purpose.`,
      },
      {
        type: "paragraph",
        text: "Where there is any discrepancy between information on this website and an official notice, circular or order issued by the NSS office, the institute or the Ministry of Youth Affairs & Sports, **the official document prevails**.",
      },
      {
        type: "paragraph",
        text: "Links to external websites are provided for convenience. The NSS unit is not responsible for the content, accuracy or availability of external websites, and a link does not constitute an endorsement.",
      },
      {
        type: "paragraph",
        text: "The unit accepts no responsibility for loss or damage arising from the use of information on this website. If you find an error, please report it through the [feedback form](/feedback) so it can be corrected.",
      },
    ],
  },

  {
    slug: "website-policies",
    title: "Website Policies",
    isSystem: true,
    seoDescription:
      "Privacy policy, copyright policy, hyperlinking policy and terms of use.",
    blocks: [
      {
        type: "callout",
        tone: "warning",
        text: "These policies are drafts prepared alongside the website build. They must be reviewed and approved by the NSS office and the institute before launch.",
      },
      { type: "heading", level: 2, text: "Privacy policy" },
      {
        type: "paragraph",
        text: "This website does not require you to identify yourself in order to read it. We do not collect personal information from visitors browsing the site.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Information you enter into the volunteer application or feedback form is stored so the NSS office can act on it, and is not sold or shared with third parties.",
          "The site sets no advertising or tracking cookies. Cookies are used only to remember your text-size and contrast preferences, and to keep an administrator signed in.",
          "Server logs may record your IP address for security and abuse prevention.",
        ],
      },
      { type: "heading", level: 2, text: "Copyright policy" },
      {
        type: "paragraph",
        text: "Material on this website may be reproduced free of charge in any format provided it is reproduced accurately and not used in a misleading context. Where material is being republished, the source must be acknowledged. Permission to reproduce does not extend to any material on this site identified as the copyright of a third party.",
      },
      { type: "heading", level: 2, text: "Hyperlinking policy" },
      {
        type: "paragraph",
        text: "**Links to external sites.** At several places this website contains links to other websites. These are provided for convenience. We are not responsible for the content or reliability of linked sites, and a link should not be taken as an endorsement.",
      },
      {
        type: "paragraph",
        text: "**Links to this site.** No prior permission is required to link to pages on this website. However, we would like to be informed so that any change of address can be notified. We do not permit our pages to be loaded into frames on your site.",
      },
      { type: "heading", level: 2, text: "Terms of use" },
      {
        type: "paragraph",
        text: "Every effort is made to keep this website accessible and available. We do not guarantee uninterrupted availability and accept no liability for any interruption. Where this website differs from an official document issued by the NSS office or the institute, the official document is authoritative — see the [disclaimer](/disclaimer).",
      },
      { type: "heading", level: 2, text: "Reporting a problem" },
      {
        type: "paragraph",
        text: "If any part of this policy is unclear, or if you believe material has been published in error, please write to the NSS office using the [feedback form](/feedback).",
      },
    ],
  },
];

const db = createScriptClient();

async function main(): Promise<void> {
  let created = 0;
  let skipped = 0;

  for (const page of PAGES) {
    const existing = await db.page.findUnique({ where: { slug: page.slug } });

    if (existing) {
      // Only the protection flag is corrected — never the content.
      if (existing.isSystem !== page.isSystem) {
        await db.page.update({
          where: { slug: page.slug },
          data: { isSystem: page.isSystem },
        });
      }
      skipped += 1;
      continue;
    }

    await db.page.create({
      data: {
        slug: page.slug,
        title: page.title,
        blocks: page.blocks,
        seoDescription: page.seoDescription,
        isSystem: page.isSystem,
        status: "PUBLISHED",
      },
    });
    created += 1;
  }

  console.log(
    `Pages seeded: ${created} created, ${skipped} left untouched (already present).`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => void db.$disconnect());
