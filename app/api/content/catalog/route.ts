import { isResponse, requireApiUser } from "@/lib/auth";
import { catalogPayload } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  return Response.json(catalogPayload());
}
