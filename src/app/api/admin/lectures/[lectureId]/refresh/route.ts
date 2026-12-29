import { NextResponse } from "next/server";
import { getApiAppContext } from "@/lib/auth/api-context";
import { getStreamVideo, VideoProviderUnavailableError } from "@/lib/video/cloudflare-stream";

export async function POST(_request: Request, { params }: { params: Promise<{ lectureId: string }> }) {
  const context = await getApiAppContext(["admin", "owner"]);
  if (!context.ok) return NextResponse.json({ error: context.status === 401 ? "Sign in to continue." : "Administrator access is required." }, { status: context.status });
  const { lectureId } = await params;
  const { data: lecture, error } = await context.supabase.from("academy_lectures").select("id,video_uid,video_provider").eq("id", lectureId).maybeSingle();
  if (error || !lecture) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  if (!lecture.video_uid || lecture.video_provider !== "cloudflare_stream") return NextResponse.json({ error: "No Stream upload is attached to this lesson." }, { status: 409 });
  try {
    const video = await getStreamVideo(lecture.video_uid);
    const videoStatus = video.readyToStream ? "ready" : video.status?.state === "error" ? "failed" : "processing";
    const { error: updateError } = await context.supabase.from("academy_lectures").update({ video_status: videoStatus }).eq("id", lecture.id);
    if (updateError) return NextResponse.json({ error: "The provider status loaded but the lesson record could not be updated." }, { status: 500 });
    return NextResponse.json({ status: videoStatus }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof VideoProviderUnavailableError) return NextResponse.json({ error: "Video delivery is not configured." }, { status: 503 });
    return NextResponse.json({ error: "The video provider status could not be checked." }, { status: 502 });
  }
}
