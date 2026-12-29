import { NextResponse } from "next/server";
import { getApiAppContext } from "@/lib/auth/api-context";
import { createStreamDirectUpload, VideoProviderUnavailableError } from "@/lib/video/cloudflare-stream";

export async function POST(_request: Request, { params }: { params: Promise<{ lectureId: string }> }) {
  const context = await getApiAppContext(["admin", "owner"]);
  if (!context.ok) return NextResponse.json({ error: context.status === 401 ? "Sign in to continue." : "Administrator access is required." }, { status: context.status });
  const { lectureId } = await params;
  const { data: lecture, error } = await context.supabase.from("academy_lectures").select("id,title").eq("id", lectureId).maybeSingle();
  if (error || !lecture) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  try {
    const upload = await createStreamDirectUpload(lecture.id, lecture.title);
    const { error: updateError } = await context.supabase.from("academy_lectures").update({ video_provider: "cloudflare_stream", video_uid: upload.uid, video_status: "uploading" }).eq("id", lecture.id);
    if (updateError) return NextResponse.json({ error: "Upload was prepared but the lesson record could not be updated. Please contact the administrator before retrying." }, { status: 500 });
    return NextResponse.json({ uploadUrl: upload.uploadURL }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof VideoProviderUnavailableError) return NextResponse.json({ error: "Video delivery is not configured. Add the approved provider settings to the server environment first." }, { status: 503 });
    return NextResponse.json({ error: "The video upload service could not prepare this upload." }, { status: 502 });
  }
}
