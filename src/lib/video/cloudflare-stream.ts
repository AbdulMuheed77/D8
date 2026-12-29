import "server-only";

type CloudflareEnvelope<T> = { success: boolean; errors?: Array<{ message?: string }>; result?: T };
type StreamVideo = { uid: string; readyToStream?: boolean; requireSignedURLs?: boolean; status?: { state?: string; errorReasonCode?: string | null } };

export class VideoProviderUnavailableError extends Error {
  constructor() { super("Protected video delivery is not configured."); this.name = "VideoProviderUnavailableError"; }
}

function config() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_STREAM_API_TOKEN?.trim();
  const customerCode = process.env.CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim();
  if (process.env.VIDEO_PROVIDER !== "cloudflare_stream" || !accountId || !apiToken || !customerCode) {
    throw new VideoProviderUnavailableError();
  }
  return { accountId, apiToken, customerCode };
}

async function streamRequest<T>(path: string, init: RequestInit = {}) {
  const values = config();
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(values.accountId)}/stream${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${values.apiToken}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const payload = await response.json().catch(() => null) as CloudflareEnvelope<T> | null;
  if (!response.ok || !payload?.success || !payload.result) {
    const message = payload?.errors?.map((item) => item.message).filter(Boolean).join(" ");
    throw new Error(message || "Cloudflare Stream request failed.");
  }
  return { result: payload.result, customerCode: values.customerCode };
}

export async function createStreamDirectUpload(lectureId: string, title: string) {
  const { result } = await streamRequest<{ uid: string; uploadURL: string }>("/direct_upload", {
    method: "POST",
    body: JSON.stringify({
      maxDurationSeconds: 3600,
      requireSignedURLs: true,
      meta: { name: title.slice(0, 180), academyLectureId: lectureId },
    }),
  });
  if (!result.uid || !result.uploadURL) throw new Error("Stream did not return an upload URL.");
  return result;
}

export async function getStreamVideo(videoUid: string) {
  const { result } = await streamRequest<StreamVideo>(`/${encodeURIComponent(videoUid)}`, { method: "GET" });
  return result;
}

export async function createStreamPlaybackUrl(videoUid: string) {
  const { result, customerCode } = await streamRequest<{ token: string }>(`/${encodeURIComponent(videoUid)}/token`, {
    method: "POST",
    body: JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 60 * 60, downloadable: false }),
  });
  if (!result.token) throw new Error("Stream did not return a playback token.");
  return `https://customer-${encodeURIComponent(customerCode)}.cloudflarestream.com/${result.token}/iframe`;
}
