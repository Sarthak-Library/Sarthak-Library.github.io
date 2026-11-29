# Sarthak Library v8 upgrade

## Included changes
- Redesigned admin dashboard landing area with a welcoming hero, quick-action cards and restrained motion.
- Admin form now supports additional student details (father name, alternate mobile, address, PIN, exam/course and referral source).
- QR attendance scanner in admin: camera-based scanning of existing student-pass QR codes, check-in/check-out selection and auto mode.
- Attendance table supports displaying check-out timestamps.
- Admin can upload a PDF document for an existing student (2 MB limit client-side), view/remove existing documents. This is not a recommendation to collect Aadhaar; consider alternatives and minimize retention.
- SQL migration adds checkout field and removes unsafe broad attendance policies and anonymous grants. It introduces an email allowlist policy for attendance and expenses.

## Before deploying
1. Back up the Supabase project and current site.
2. Edit `supabase-attendance-v8.sql`: replace `REPLACE_WITH_ADMIN_EMAIL` with the actual admin Auth email, twice.
3. Run the migration in Supabase SQL Editor. Review your project policies and grants first. It does not audit/replace all booking/student portal policies.
4. Confirm the `aadhaar` bucket is private and its Storage policies restrict access. The migration does not change Storage policy rules.
5. Review the Edge Function and server-side PDF validation. Client-side checks are not sufficient.
6. Verify attendance insert/update policies permit the allowlisted admin only; test with a non-admin account and anonymous session.
7. Deploy the updated files to GitHub Pages.
8. QR scanner uses browser `BarcodeDetector` and camera access, typically available on recent Chrome browsers over HTTPS. If unsupported, scanning will not work in that browser; the existing pass QR remains usable.
9. Test check-in, check-out, repeated scans, unrecognized QR, expired/non-approved member and permissions-denied cases.
10. Review the privacy policy, document necessity and retention before collecting identity documents.

## Security caveat
This upgrade is source code and a proposed migration. It has not been deployed or run against your Supabase instance. The migration is not a complete database security audit; inspect all policies, RPCs, functions, Storage policies, booking/student portal permissions and backups.
