import { NssEmblem } from "@/components/brand/emblems";
import { siteConfig } from "@/lib/site-config";

/** Frame shared by every step of the sign-in flow. */
export function LoginShell({
  title,
  lead,
  children,
  footer,
}: {
  title: string;
  lead?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-6 flex items-center gap-3">
        {/* alt="" — "NSS NITH Admin" is the adjacent heading. */}
        <NssEmblem size={40} className="shrink-0" />
        <div>
          <p className="font-serif text-h4 font-semibold text-ink-900">
            {siteConfig.shortName} Admin
          </p>
          <p className="text-sm text-ink-500">{siteConfig.institute}</p>
        </div>
      </div>

      <div className="rounded-lg border border-ink-300 bg-paper p-6 shadow-card">
        <h1 className="text-h3">{title}</h1>
        {lead && <p className="mt-1.5 text-sm text-ink-700">{lead}</p>}
        <div className="mt-5">{children}</div>
      </div>

      {footer && <div className="mt-4 text-sm text-ink-500">{footer}</div>}
    </div>
  );
}
