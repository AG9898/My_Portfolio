// The guide's content file, written once at build time. Glass Atlas reads it
// from its server at most once a day, so it needs no CORS headers.

import { getGuideContent } from "@/app/components/Guide/guideContent";

export const dynamic = "force-static";

export function GET() {
  return Response.json(getGuideContent(), {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
