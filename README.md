# Ravenshaw University – Indian Knowledge System (RUIKS)

A responsive, database-backed university knowledge and community portal. The project is an independent student-built platform and is not an official Ravenshaw University service unless formally approved by the institution.

## Product areas

- **Public IKS homepage:** university heritage, IKS editorial content, homepage search, campus imagery and cultural learning resources.
- **Student portal:** account profile, posts, search, examinations, results, direct messages and feedback.
- **Faculty workspace:** publish learning media, create examinations and communicate with students.
- **Administration:** manage portal accounts and roles, publish notices/media, moderate posts, manage feedback and curate video playlists.
- **HabitUp:** a separate community learning and wellbeing workspace with categories, activities, search and profile views.
- **Media library:** public video playlists and media browsing.

## Technology

- Node.js 20+
- Express 4
- MySQL-compatible database / TiDB Cloud
- `mysql2` promise pool
- JWT authentication and bcrypt password hashing
- Cloudinary media storage
- Plain HTML, CSS and JavaScript frontend

## Local setup

1. Install Node.js 20 or later.
2. Create a TiDB Cloud or compatible MySQL database.
3. Run `database/schema.sql` in the database.
4. Run `database/habitup.sql` in the same database.
5. Copy `.env.example` to `.env` and enter your own database, JWT, Cloudinary, Gmail OTP and optional super-admin configuration.
6. Install dependencies with `npm ci`.
7. Run checks with `npm test`.
8. Start the application with `npm start`.
9. Open `http://localhost:3000`.

The server applies selected additive schema migrations at startup. The base schema and HabitUp schema must still be installed before the first run.

## Gmail email OTP configuration

RUIKS sends 6-digit email OTPs for new-account verification and student password recovery using Gmail SMTP through Nodemailer. No SMS or DLT registration is used.

1. Enable 2-Step Verification on the dedicated Gmail account used by the portal.
2. Create a Google App Password for the mailer.
3. Set `EMAIL_USER` to that Gmail address and `EMAIL_PASS` to the 16-character App Password in the private `.env` file or hosting environment variables. Do not use your normal Gmail password.
4. Install dependencies with `npm install`, then start the server. The server automatically adds the `email` and `email_verified` user columns and creates `email_otp_verifications` on startup.

Registration requires a working email address. The OTP expires after 5 minutes, allows at most 5 incorrect attempts, and can be resent after 30 seconds. Student password recovery requires the registered email, mobile number and roll number. Existing accounts created before email verification have no registered email until an email-address migration/linking workflow is provided; new registrations are verified before an account is created.

Gmail personal accounts have sending limits and are not a high-volume transactional mail service. For production at scale, use a transactional email provider. Keep Gmail credentials private and never commit `.env`.

## Environment configuration

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port (defaults to 3000) |
| `NODE_ENV` | Runtime environment |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL/TiDB connection |
| `JWT_SECRET` | Unique signing secret; at least 32 characters |
| `ALLOWED_ORIGIN` | Optional comma-separated list of exact cross-origin frontend origins |
| `TRUST_PROXY` | Set to `true` only when running behind a trusted reverse proxy |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media storage credentials |
| `SUPER_ADMIN_PHONES` | Optional comma-separated bootstrap phone numbers |
| `SUPER_ADMIN_HASH_1`, `SUPER_ADMIN_HASH_2` | Bcrypt hashes for the configured bootstrap accounts |

Do not commit `.env` or put secrets in frontend files. Use the hosting provider's secret/environment-variable manager in production.

## Account roles

- Student and guest accounts can self-register.
- Faculty, HOD and administrator permissions must be assigned through authorized administration workflows.
- The backend enforces role checks; hiding a frontend control is not considered authorization.

## Security and operational notes

The current code includes request rate limits, stricter cross-origin policy, server-side role checks, password hashing, parameterized SQL, bounded request bodies, upload type/size limits, and generic client-facing server errors.

Before a public production launch, complete these operational tasks:

- Rotate any credentials that have ever been included in a shared or uploaded `.env` file.
- Configure HTTPS and the exact production origin.
- Use a managed database with backups, least-privilege credentials, connection monitoring and tested restore procedures.
- Configure Cloudinary upload quotas and review media moderation/retention.
- Add account recovery with verified phone/email ownership and an abuse-resistant OTP provider.
- Add centralized logs, uptime monitoring, alerting and an incident response process.
- Run dependency vulnerability checks and independent security testing.
- Load-test the deployment and database with realistic concurrent users.
- Review privacy notice, consent, data retention and institutional approval requirements.

## Scaling considerations

The Express service is stateless apart from the configured database and media service, so it can be deployed behind a load balancer when the hosting and database layers are sized accordingly. The in-memory rate limiter is per application instance; use a shared Redis-backed limiter before running multiple instances. The default database pool is intentionally conservative and must be tuned against the database connection budget and measured workload. A successful local syntax check does not establish capacity for a target number of concurrent users.

## Verification

`npm test` performs local structural checks and JavaScript syntax validation. It does not connect to a live TiDB database, Cloudinary account, SMS provider or production hosting environment. Those integrations must be verified using real deployment credentials.

## Notes

- The application uses campus and faculty assets supplied with this project.
- Messaging and upload behavior depend on database and Cloudinary configuration.
- Do not describe this independent portal as an official university platform without authorization.


## Built-in Ravenshaw AI chat setup

The IKS Portal includes an in-site **Ravenshaw AI Assistant** page. It uses the Gemini API from the server; users do not leave the portal or open the public Gemini website.

1. Create a Gemini API key in Google AI Studio.
2. Add `GEMINI_API_KEY=your_actual_key` to the server's private `.env` file (never put the key in `public/` or commit it to GitHub).
3. Optionally set `GEMINI_MODEL=gemini-2.5-flash`.
4. Restart the Node.js server. Signed-in users can then open **AI Chat** from the navigation or their profile shortcuts.

The chat endpoint requires authentication and applies a per-minute request limit. The chat history is kept in the browser session only and is not saved to the database by this feature.


## Account roles and password recovery

- New self-registration supports **Student**, **Faculty**, and **Guest**. The role selector appears before the name field.
- Student, Faculty and Guest accounts can be created. Students provide a roll number; Faculty provide a department; Guests provide only their name, phone number and password.
- Admin and HOD accounts are not self-registerable. Admin access must be granted by an existing administrator or configured super-admin credentials; this prevents users from granting themselves privileged access. Existing HOD accounts remain available at sign-in.
- Student password recovery matches the registered phone number and roll number, then sends a time-limited SMS OTP. Configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` in the server environment. The code expires after 5 minutes and is limited to 5 verification attempts. Password recovery remains unavailable until SMS credentials are configured.
