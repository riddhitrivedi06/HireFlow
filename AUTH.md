# Google Authentication Setup

HireFlow uses Google Identity Services (GIS) in JavaScript callback mode. Google returns an ID token to the browser; the frontend posts it to Express at `POST /api/auth/google`. Express verifies the signature, issuer, audience, expiration, and verified email with Google's `google-auth-library`, then issues HireFlow's existing signed bearer session token. Password login and signup remain available.

Users are saved in `backend/data/store.json`. If a verified Google email already belongs to a password account, the backend links the Google `sub` to that account and preserves its password and role. Otherwise, it creates a new account. Do not use Google's ID token as the long-term HireFlow API token.

## 1. Configure Google Cloud

1. Open [Google Cloud Console](https://console.cloud.google.com/) and sign in.
2. Use the project selector to create a project or select an existing project.
3. Open **Google Auth Platform**. Complete **Branding** with the app name and required contact details.
4. Open **Audience**. Choose **External** for general Google account access, or **Internal** only for users in your Workspace organization. While an External app is in testing, add each tester's Google account under **Test users**.
5. Open **Clients**, choose **Create client**, and choose **Web application**.
6. Add each website where the Google button will appear to **Authorized JavaScript origins**. Origins include protocol, hostname, and optional port; they do not include a path.
   - Local development: `http://localhost:5173`
   - Production example: `https://your-domain.com`
   - Add `http://127.0.0.1:5173` only if you use that exact host in your browser.
7. Save the client and copy its **Client ID**. The frontend GIS client and backend verifier must use this same ID.

This code uses a JavaScript callback and sends the ID token to the app API. **No Google authorized redirect URI is used.** A redirect URI is a full callback URL used by a different GIS redirect UX; do not register one for this implementation. See Google's [client ID setup guide](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).

## 2. Configure local environment files

The project has two environment files:

- Root `.env.local`: Vite frontend settings. Copy from `.env.example`.
- `backend/.env`: Express backend settings. Copy from `backend/.env.example`, then run the backend with `backend` as the working directory.

Add the same Google Web Client ID in both places:

```dotenv
# Root .env.local — public frontend configuration
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_TIMEOUT_MS=10000
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_WEB_CLIENT_ID
```

```dotenv
# backend/.env — server configuration
NODE_ENV=development
PORT=5000
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET_GENERATED_ON_YOUR_MACHINE
GOOGLE_CLIENT_ID=YOUR_GOOGLE_WEB_CLIENT_ID
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

Replace each placeholder with your own values. Generate `JWT_SECRET` locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Use one `NAME=value` assignment per line, no spaces around `=`, and normally no quotes. The client ID is public and is not a secret. Never put `JWT_SECRET` or a Google client secret in a `VITE_` variable. This GIS flow does not use `GOOGLE_CLIENT_SECRET`.

`.gitignore` excludes `.env` and `.env.*` while allowing the example templates. Keep `.env.local` and `backend/.env` out of commits. Restart both Vite and Express after changing environment values. For production, use the hosting provider's environment settings, HTTPS, a separate OAuth Web client, the real production frontend origin, and the matching backend/frontend client ID values.

## 3. Origins and URL examples

An **authorized JavaScript origin** is where the Google button runs. An **authorized redirect URI** is where Google posts a response in a redirect-based implementation. They are different settings: the frontend origin is not the Express API URL, and the Express API URL is not a Google callback in this GIS callback flow.

| Environment | Frontend origin to authorize | Express API example |
|---|---|---|
| Development | `http://localhost:5173` | `http://localhost:5000/api` |
| Production | `https://your-domain.com` | `https://api.your-domain.com/api` |

These are examples only; use your actual URLs. Localhost may use HTTP for development. Production must use HTTPS. Configure the API's `CORS_ORIGIN` to allow the exact frontend origin. The Google button requires `VITE_GOOGLE_CLIENT_ID`; the backend endpoint requires `GOOGLE_CLIENT_ID`.

## 4. Test Google login

1. Complete the Google Cloud setup and add your Google account as a test user if the app is in testing mode.
2. Set both client ID variables and `VITE_ENABLE_SEED_DATA=false`.
3. Start the Express backend and Vite frontend using the commands in [README.md](README.md).
4. Open `/login` or `/signup` at `http://localhost:5173` and choose **Continue with Google**.
5. After Google sign-in, HireFlow should redirect to the dashboard. The browser uses the HireFlow bearer token for subsequent API requests.
6. Check that the API is running at `http://localhost:5000/api/health`. Do not log or share Google ID tokens or HireFlow tokens.

The signup page's selected account type is used for a newly created Google account. Existing accounts keep their original role.

## 5. Troubleshooting

- **`redirect_uri_mismatch`:** This implementation does not use a Google redirect URI. Check that GIS is configured for the JavaScript callback mode. If the code is intentionally changed to redirect mode, register the exact callback URL implemented by that code.
- **`origin_mismatch`:** Add the exact frontend origin from the browser address bar, including `http`/`https`, host, and port. Do not include a path. `localhost` and `127.0.0.1` are distinct origins.
- **Invalid Google Client ID:** Make sure the frontend `VITE_GOOGLE_CLIENT_ID` and backend `GOOGLE_CLIENT_ID` are identical and belong to a Web application client.
- **`access_denied` / testing mode:** Check Audience and sign in with an account listed in **Test users**. Internal apps can only be used by accounts in their Workspace organization.
- **Consent screen incomplete:** Finish Google Auth Platform Branding and Audience setup and provide the required contact information.
- **Invalid/expired ID token:** Sign in again. Check server time and confirm the backend is configured with the client ID that issued the token. The server must verify the token; never trust profile data sent separately by the browser.
- **CORS error:** Set `CORS_ORIGIN` to the exact frontend origin and `VITE_API_BASE_URL` to the actual backend API base.
- **Google button says it is not configured:** Add `VITE_GOOGLE_CLIENT_ID` to root `.env.local` and restart Vite.
- **Backend says Google sign-in is not configured:** Add `GOOGLE_CLIENT_ID` to `backend/.env` and restart Express.
- **API/session failure:** Use the returned HireFlow token as `Authorization: Bearer <token>`. Check the backend is running and `JWT_SECRET` stays the same between restarts. The existing session token lasts seven days and logout revokes it.

For token verification details, see Google's [backend authentication guide](https://developers.google.com/identity/sign-in/web/backend-auth) and [ID token verification guide](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## 6. Credentials to configure manually

| Variable | Where to obtain or generate it | Required? |
|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Copy the Web application Client ID from Google Cloud into root `.env.local`. This ID is visible in the browser. | **Yes** for the GIS button. |
| `GOOGLE_CLIENT_ID` | The same Web application Client ID, set in `backend/.env`. | **Yes** for backend token verification. |
| `JWT_SECRET` | Generate a random secret locally or in your deployment secret manager. | **Yes in production** for the existing HireFlow session tokens. |
| `GOOGLE_CLIENT_SECRET` | Google Cloud may show one for the OAuth client. | **No** for this GIS ID-token flow. Keep private if used by a different server-side OAuth flow in the future. |

No Django or MySQL credentials are used by this Express application.
