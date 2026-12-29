const base = process.env.AUDIT_BASE_URL ?? "http://localhost:3000";
const questionTestExamId = "00000000-0000-4000-8000-000000000001";
const paths = ["/", "/courses", "/courses/full-stack-web-foundations", "/about", "/teachers", "/teachers/hamza-qureshi", "/results", "/verify", "/contact", "/faqs", "/privacy", "/terms", "/refund-policy", "/dev/ui", "/sign-in", "/sign-in/code?email=demo%40example.test", "/staff/sign-in", "/staff/sign-in/code?email=demo%40example.test", "/onboarding", "/waiting", "/device-reset", "/session-moved", "/paused", "/no-permission", "/app", "/app/announcements", "/app/courses", "/app/feedback", "/app/profile", "/app/exams", "/app/exams/sample-exam", "/app/exams/sample-exam/attempt", "/app/exams/sample-exam/result", "/app/certificates", "/app/payments", "/app/assistant", "/admin", "/admin/students", "/admin/courses", "/admin/payments", "/admin/receipts", "/admin/exams", `/admin/exams/${questionTestExamId}`, `/admin/exams/${questionTestExamId}/import`, `/admin/exams/${questionTestExamId}/results`, "/admin/announcements", "/admin/leads", "/admin/feedback", "/admin/reports", "/admin/activity", "/admin/settings", "/admin/assistant", "/admin/website", "/teacher", "/teacher/courses"];
let failures = 0;
const checkedLinks = new Set();

function isProtectedPath(pathname) {
  return /^\/(app|admin|teacher)(\/|$)/.test(pathname)
    || ["/onboarding", "/waiting", "/device-reset", "/paused"].includes(pathname)
    || /^\/preview\/(learning|night|payments|popups)\//.test(pathname)
    || pathname.startsWith("/payments/");
}

function streamedRedirect(html) {
  const match = html.match(/NEXT_REDIRECT;(?:replace|push);([^;]+);(\d+);/);
  return match ? { destination: decodeURIComponent(match[1]), status: Number(match[2]) } : null;
}

function checkResponse(path, response, html) {
  if (!response.ok) {
    console.log(`FAIL ${path}: HTTP ${response.status}`);
    failures++;
    return false;
  }

  const redirect = streamedRedirect(html);
  if (redirect) {
    if (isProtectedPath(new URL(path, base).pathname) && redirect.destination === "/sign-in") {
      console.log(`PASS ${path}: unauthenticated access redirects to /sign-in`);
    } else {
      console.log(`FAIL ${path}: unexpected redirect to ${redirect.destination}`);
      failures++;
    }
    return false;
  }

  if (isProtectedPath(new URL(path, base).pathname)) {
    console.log(`FAIL ${path}: expected an unauthenticated sign-in redirect`);
    failures++;
    return false;
  }

  return true;
}

for (const path of paths) {
  try {
    const response = await fetch(new URL(path, base));
    const html = await response.text();
    if (!checkResponse(path, response, html)) continue;
    const checks = [
      [!/<a\b[^>]*\bhref\s*=\s*["']#(?:["'])/i.test(html), "no href=\"#\" links"],
      [!/(lorem|coming soon|TODO)/i.test(html), "no placeholder copy"],
      [/<html\b[^>]*\blang=/i.test(html), "document language is set"],
      [/<meta\b[^>]*name=["']description["']/i.test(html), "page description is present"],
    ];
    for (const [ok, label] of checks) {
      console.log(`${ok ? "PASS" : "FAIL"} ${path}: ${label}`);
      if (!ok) failures++;
    }
    for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      const href = match[1];
      if (!href.startsWith("/")) continue;
      const target = new URL(href, base);
      const targetPath = `${target.pathname}${target.search}`;
      if (checkedLinks.has(targetPath)) continue;
      checkedLinks.add(targetPath);
      const linkResponse = await fetch(target);
      const linkHtml = await linkResponse.text();
      if (checkResponse(targetPath, linkResponse, linkHtml)) {
        console.log(`PASS internal link ${targetPath}: HTTP ${linkResponse.status}`);
      }
    }
  } catch (error) {
    console.error(`FAIL ${path}: could not fetch ${base} (${error.message})`);
    failures++;
  }
}

if (failures) process.exitCode = 1;
else console.log(`UI route smoke audit passed for ${paths.length} implemented routes and ${checkedLinks.size} internal destinations. Role-specific interaction testing still requires a configured Supabase project.`);
