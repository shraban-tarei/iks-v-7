# RUIKS Gmail Email OTP Setup

This update adds Gmail email OTP verification to account registration and student password recovery. It does not use SMS, SMSLocal, Twilio or DLT.

## 1. Create a Gmail App Password

1. Sign in to the Gmail account that will send RUIKS verification emails. A separate account dedicated to RUIKS is recommended.
2. Enable 2-Step Verification on that Google account.
3. Open https://myaccount.google.com/apppasswords and create an App Password.
4. Copy the 16-character App Password. Do not use your normal Gmail password.

## 2. Configure the server

Copy `.env.example` to `.env` if you do not already have a private `.env` file. Keep all your existing database, JWT, Cloudinary and other settings unchanged. Add/update only these two values:

```env
EMAIL_USER=your-ruiks-otp@gmail.com
EMAIL_PASS=your16characterapppassword
```

Paste the App Password without spaces. Never share the `.env` file or commit it to GitHub. In Render or another host, set the same two values in the service's private Environment settings instead of uploading `.env`.

## 3. Install and start

```bash
npm install
npm start
```

At startup, the server safely adds the `email` and `email_verified` columns to the existing `users` table and creates the `email_otp_verifications` table. No manual database migration is normally needed.

## 4. What the feature does

- Registration asks for an email address and sends a six-digit OTP.
- The account is created only after the correct OTP is entered.
- OTP expires after five minutes.
- Maximum five incorrect OTP attempts per code.
- A new code can be requested after a 30-second cooldown; normal rate limits also apply.
- Student password recovery checks registered email, mobile number and roll number, then sends an OTP to the registered email.
- OTPs are stored as HMAC hashes, not as readable codes.
- Passwords continue to be stored using bcrypt.

## Important existing-account note

Accounts created before this update have no email address recorded (the new email field is initially blank). They can continue to sign in normally, but email-based password recovery will work only after an email address has been securely linked to that account. This update does not silently assign or guess email addresses for existing users.

## Gmail sending limits

A personal Gmail account has daily sending limits and is not designed for high-volume transactional email. Test with a small number of messages first. If RUIKS grows substantially, move to a dedicated transactional email provider while keeping the same OTP workflow.


## Registration department field
The original department dropdown is preserved and is shown during registration for Student and Faculty accounts. It is required for both roles and saved to the user's department field in TiDB. Guest registration does not require a department. The existing department list and dropdown population are unchanged.
