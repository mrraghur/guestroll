import { NextResponse } from "next/server";
import { requireEventAdmin } from "@/lib/http";
import { getPhoto } from "@/lib/photos";

export async function GET(request: Request, { params }: RouteContext<"/api/admin/photos/[id]/exif">) {
  const photo = getPhoto((await params).id);
  if (!photo) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const { denied } = await requireEventAdmin(request, photo.eventId);
  if (denied) return denied;
  let exif: Record<string, unknown> | null = null;
  if (photo.exif) {
    try {
      const parsed: unknown = JSON.parse(photo.exif);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) exif = parsed as Record<string, unknown>;
    } catch {
      exif = null;
    }
  }
  return NextResponse.json({ exif });
}
