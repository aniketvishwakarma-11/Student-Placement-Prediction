# Implementation Plan: Session-Based Visitor Password Protection

Add a session-based password protection gate to the application. When a visitor comes to the website, they must enter a simple password. This verification will last for the duration of their browser session.

## User Review Required

> [!IMPORTANT]
> - **Session Scope**: The verification status will be stored in a cookie without an expiration date. Browsers typically clear session-only cookies when the browser is closed.
> - **Environment Variable**: We will define `SESSION_PASSWORD` in `.env.local` with a fallback value `vppcoe2026` in the API route. You can change this environment variable anytime to update the password.
> - **Accessibility**: Public static assets, `_next` internal paths, and API routes will bypass the password check to ensure the page renders properly.

## Proposed Changes

### Frontend Application

---

#### [MODIFY] [middleware.ts](file:///c:/Users/HP/OneDrive/Desktop/smart-student-predictor/frontend/middleware.ts)

Update the middleware to intercept all matched incoming routes and verify the presence of the `visitorSessionPasswordVerified` cookie.
- If the cookie is not present and the request is not for `/visitor-password`, redirect to `/visitor-password`.
- If the cookie is present and the request is for `/visitor-password`, redirect to `/` (home page).

#### [NEW] [route.ts (verify-visitor-password)](file:///c:/Users/HP/OneDrive/Desktop/smart-student-predictor/frontend/app/api/verify-visitor-password/route.ts)

Create a POST API route to verify the password entered by the user.
- Compare input password with `process.env.SESSION_PASSWORD || "vppcoe2026"`.
- If correct, set `visitorSessionPasswordVerified=true` as a session cookie (omitting `maxAge`/`expires`).
- Return JSON success or error response.

#### [NEW] [page.tsx (visitor-password)](file:///c:/Users/HP/OneDrive/Desktop/smart-student-predictor/frontend/app/visitor-password/page.tsx)

Create a beautifully styled React Component for the password gate page.
- Sleek indigo-violet theme matching the overall design system.
- Responsive container with glassmorphic overlay.
- Input validation, show/hide password toggle, and error states.
- Clean loading state during verification.

#### [MODIFY] [.env.local](file:///c:/Users/HP/OneDrive/Desktop/smart-student-predictor/frontend/.env.local)

Add the `SESSION_PASSWORD` variable.

```env
SESSION_PASSWORD=vppcoe2026
```

## Verification Plan

### Automated Tests
- Run Next.js build (`npm run build`) in the frontend directory to ensure there are no compilation or TypeScript errors.

### Manual Verification
1. Open the website in a new tab or incognito window.
2. Verify that you are immediately redirected to `/visitor-password`.
3. Try entering an incorrect password and click "Verify". Confirm that an error message is shown.
4. Enter the correct password (`vppcoe2026` by default) and confirm that you are redirected to the homepage `/`.
5. Verify that navigating between pages works seamlessly once verified.
6. Close the browser session, reopen the website, and check that you are prompted for the password again.
