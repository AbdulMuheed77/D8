const base = process.env.AUDIT_BASE_URL ?? "http://localhost:3000";
const paths = ["/", "/contact", "/dev/ui", "/sign-in", "/sign-in/code?email=demo%40example.test", "/staff/sign-in", "/staff/sign-in/code?email=demo%40example.test", "/onboarding", "/waiting", "/device-reset", "/session-moved", "/paused", "/no-permission", "/app/announcements", "/app/feedback", "/app/profile", "/admin/leads", "/admin/announcements", "/admin/feedback"];
let failures = 0;
const checkedLinks = new Set();

for (const path of paths) {
  try {
    const response = await fetch(new URL(path, base));
    const html = await response.text();
    const checks = [
      [response.ok, `HTTP ${response.status}`],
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
      const ok = linkResponse.ok;
      console.log(`${ok ? "PASS" : "FAIL"} internal link ${targetPath}: HTTP ${linkResponse.status}`);
      if (!ok) failures++;
    }
  } catch (error) {
    console.error(`FAIL ${path}: could not fetch ${base} (${error.message})`);
    failures++;
  }
}

if (failures) process.exitCode = 1;
else console.log(`UI route smoke audit passed for ${paths.length} implemented routes and ${checkedLinks.size} internal destinations. Role-specific interaction testing still requires a configured Supabase project.`);
