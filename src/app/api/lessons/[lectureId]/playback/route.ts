import { NextResponse } from "next/server";
import { getApiAppContext } from "@/lib/auth/api-context";
import { createStreamPlaybackUrl, getStreamVideo, VideoProviderUnavailableError } from "@/lib/video/cloudflare-stream";

export async function POST(_request: Request, { params }: { params: Promise<{ lectureId: string }> }) {
  const context = await getApiAppContext(["student"]);
  if (!context.ok) return NextResponse.json({ error: context.status === 401 ? "Sign in to continue." : "An active student account is required." }, { status: context.status });
  const { lectureId } = await params;
  const { data: lecture, error } = await context.supabase.from("academy_lectures").select("id,video_provider,video_uid").eq("id", lectureId).maybeSingle();
  if (error || !lecture) return NextResponse.json({ error: "This lesson is not available to your account." }, { status: 404 });
  if (!lecture.video_uid || lecture.video_provider !== "cloudflare_stream") return NextResponse.json({ error: "A video has not been added to this lesson yet." }, { status: 404 });
  try {
    const video = await getStreamVideo(lecture.video_uid);
    if (!video.readyToStream) return NextResponse.json({ error: "The lesson video is still processing. Try again shortly." }, { status: 202 });
    if (!video.requireSignedURLs) return NextResponse.json({ error: "This video is not marked private. An administrator must secure it before playback." }, { status: 409 });
    const url = await createStreamPlaybackUrl(lecture.video_uid);
    return NextResponse.json({ url, expiresInSeconds: 3600 }, { headers: { "Cache-Control": "private, no-store, max-age=0" } });
  } catch (error) {
    if (error instanceof VideoProviderUnavailableError) return NextResponse.json({ error: "Protected video delivery is not configured yet." }, { status: 503 });
    return NextResponse.json({ error: "The protected video link could not be issued." }, { status: 502 });
  }
}
