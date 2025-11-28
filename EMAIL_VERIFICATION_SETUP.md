# Email Verification Setup Guide

## Overview
This Finance Manager SaaS app uses Supabase for authentication with email verification. This guide helps you set up and test email confirmation.

## Email Verification Flow

### Production Setup (Required for Email Confirmations)

For production, you need to configure Supabase email provider:

1. **Go to Supabase Dashboard**
   - Navigate to your project > Authentication > Email Templates
   - Supabase provides built-in email templates

2. **Configure SMTP Provider** (Optional but Recommended)
   - Go to Authentication > Email Settings
   - Choose your email provider (SendGrid, AWS SES, or others)
   - Add your credentials

3. **Email Redirect URL**
   - Set `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` environment variable
   - Or use default: `{your_app_url}/auth/callback`

### Testing Email Verification (Development)

#### Option 1: Quick Test Account (Recommended)
Go to `/test-account` - This instantly creates a verified test account with random credentials.

\`\`\`
URL: http://localhost:3000/test-account
- Click "Create Test Account"
- Credentials will be displayed automatically
- Copy and use them to login
\`\`\`

#### Option 2: Sign Up with Email Verification
1. Sign up at `/auth/sign-up`
2. You'll be redirected to `/auth/sign-up-success`
3. Click "Verify Email Now (Dev)" link
4. Enter your email and password to verify
5. You'll be logged in automatically

#### Option 3: Manual Email Link
If you set up SMTP, click the link in the confirmation email to verify.

## Testing Workflow

### Best Practice for Development:
\`\`\`
1. Use /test-account to instantly create verified test accounts
2. Test all features with verified accounts
3. Use /auth/sign-up for testing the real flow
4. Use /auth/verify-email for manual verification
\`\`\`

## Callback Handling

The `/auth/callback` route handles Supabase email confirmation links:
- Triggered when user clicks email verification link
- Automatically exchanges auth code for user session
- Redirects to dashboard on success

## Database Setup

Default categories are automatically created when a user signs up:

**Income Categories:**
- Salary
- Freelance
- Investment
- Other Income

**Expense Categories:**
- Food & Dining
- Transportation
- Shopping
- Entertainment
- Utilities
- Healthcare
- Education
- Other Expense

## Environment Variables

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback (for development)
\`\`\`

## Troubleshooting

### "Email not verified" on login
- Use `/test-account` to create a verified account
- Or use `/auth/verify-email` to verify your account

### Not receiving confirmation emails
1. Check spam/junk folder
2. Verify SMTP is configured in Supabase
3. Check email templates in Supabase dashboard

### User session not persisting
- Ensure middleware.ts is set up correctly
- Check that cookies are enabled in browser
- Verify Supabase environment variables

## Files Structure

\`\`\`
app/
├── auth/
│   ├── callback/route.ts           # Email verification callback
│   ├── login/page.tsx              # Login page
│   ├── sign-up/page.tsx            # Signup page
│   ├── sign-up-success/page.tsx    # Post-signup page with test link
│   └── verify-email/page.tsx       # Manual verification page (dev)
├── test-account/page.tsx           # Quick test account creation
└── page.tsx                        # Home page with test account link

lib/
├── supabase/
│   ├── client.ts                   # Client-side Supabase client
│   ├── server.ts                   # Server-side Supabase client
│   └── middleware.ts               # Auth middleware for session refresh
└── i18n.ts                         # Internationalization setup

middleware.ts                        # Next.js middleware for auth
scripts/
└── 001_create_schema.sql           # Database schema with RLS policies
\`\`\`

## Security Notes

- Row Level Security (RLS) is enabled on all tables
- Users can only access their own data
- Email verification prevents unauthorized account access
- Sensitive operations use server-side Supabase client

## Next Steps

1. Create a test account at `/test-account`
2. Test the dashboard and all features
3. For production, configure SMTP in Supabase
4. Deploy to Vercel for production use
