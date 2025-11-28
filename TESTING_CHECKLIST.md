# Testing Checklist - Email Verification

## Quick Start
- [ ] Visit http://localhost:3000/test-account
- [ ] Click "Create Test Account"
- [ ] Copy displayed email and password
- [ ] Go to Login page and test credentials
- [ ] Should successfully login to dashboard

## Authentication Flow
- [ ] Signup creates new user
- [ ] Default categories created automatically
- [ ] Profile created with signup data
- [ ] Session persists across page refreshes
- [ ] Logout works correctly

## Email Verification (Dev Mode)
- [ ] Sign up at /auth/sign-up
- [ ] Redirected to /auth/sign-up-success
- [ ] "Verify Email Now (Dev)" button visible
- [ ] Click button opens /auth/verify-email
- [ ] Enter email/password to verify
- [ ] Successfully logged in after verification
- [ ] Can access dashboard

## Email Verification (Production)
- [ ] Confirmation email sent after signup
- [ ] Email contains verification link
- [ ] Clicking link redirects to /auth/callback
- [ ] User session created and persists
- [ ] Redirected to dashboard

## Dashboard Access
- [ ] Only authenticated users can access /dashboard
- [ ] Unauthenticated users redirected to /auth/login
- [ ] User data displayed correctly
- [ ] Can navigate all dashboard sections

## Multi-language (i18n)
- [ ] Language preference saves in profile
- [ ] Currency preference saves in profile
- [ ] Timezone preference saves in profile
- [ ] Settings page updates preferences
- [ ] Dashboard respects currency formatting
