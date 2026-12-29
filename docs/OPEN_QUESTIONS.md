# Open questions for owner confirmation

These values were blank in the supplied brief. Build settings as editable values and do not publish invented operational details.

| Setting | Current handling | Owner input needed |
|---|---|---|
| Domain | No public domain configured | Confirm domain and DNS owner |
| First admin email | Owner account is active in the D8 Institute production project | Confirm whether the owner wants any additional admin accounts |
| Student end-to-end test | One authorized temporary student profile is pending and not onboarded | Complete the OTP sign-in and onboarding before testing student-only flows, then remove the temporary account |
| D8 Institute Supabase project | Project `befpqvnocgwhioiknemk` is in West EU (Ireland); dashboard labels `main` as Production; nineteen migrations are recorded remotely. The unrelated `kpBook` project remains untouched. | Keep production keys private and rotate them if they are exposed |
| Owner bootstrap | The user-confirmed first owner account is active; the bootstrap event is in `audit_log` | No further input required for the initial owner |
| Logo | Use text wordmark until supplied | Provide approved logo and usage variants |
| Phone / WhatsApp | No contact destination configured | Provide business number and WhatsApp preference |
| Campus address | One editable setting, not published until confirmed | Confirm exact address (brief notes competing 42-B/24-B values) |
| Desk hours | Default proposed as Mon–Sat, 8 AM–8 PM Pakistan time | Confirm operating hours |
| Bank transfer details | Not configured | Bank name, title, IBAN |
| JazzCash | Not configured | Merchant/account details |
| Easypaisa | Not configured | Merchant/account details |
| Payment gateway | Hosted payment method hidden until configured | Choose an available Pakistan merchant gateway and provide approved credentials |
| Video provider | Course, chapter, lesson, enrolment, protected playback, and Cloudflare Stream adapter are implemented. No provider account or lesson video is configured, so production upload/playback stays disabled. | Confirm the provider and provide account ID, server API token, and customer code through Vercel's encrypted environment-variable form. The app supports Cloudflare Stream as an optional adapter, not an assumed purchase. |
| Real lesson content | No course, chapter, lesson, or video asset has been added to production | Create/publish approved course records in `/admin/courses`, add chapters/lessons, and upload the approved video after provider setup |
| AI provider and model | Disabled without secrets | Choose provider/model; set credentials in deployment environment |
| Legal pages | Draft text required | Have privacy, terms, and refund policy reviewed by qualified counsel |

Settled values from the brief: Full-Stack Web fee PKR 12,000; teacher Hamza Qureshi; principal Tariq Mahmood; pass mark 60% by default per exam; live public statistics hidden until real; exam window and attempt clocks separate; student/receipt/slip/certificate number formats use the specified `QG-...-2026-00001` sequence patterns.
