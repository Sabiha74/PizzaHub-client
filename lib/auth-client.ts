import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// NEXT_PUBLIC_API_URL points at the Express/Better Auth server
// (e.g. http://localhost:5000). Google credentials stay server-side;
// this client only initiates the OAuth flow via signIn.social().
const baseURL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL,
  plugins: [jwtClient()],
});
