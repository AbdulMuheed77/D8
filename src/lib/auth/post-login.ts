export type PostLoginProfile = {
  role: string;
  status: string;
  is_onboarded: boolean;
};

export function getPostLoginPath(profile: PostLoginProfile) {
  if (profile.role === "student") {
    if (profile.status !== "pending" && profile.status !== "active") return "/paused";
    if (!profile.is_onboarded) return "/onboarding";
    return profile.status === "active" ? "/app" : "/waiting";
  }

  if (profile.role === "teacher") {
    if (profile.status === "active") return "/teacher";
    return profile.status === "pending" ? "/waiting" : "/paused";
  }

  if (profile.role === "admin" || profile.role === "owner") {
    if (profile.status === "active") return "/admin";
    return profile.status === "pending" ? "/waiting" : "/paused";
  }

  return "/no-permission";
}
