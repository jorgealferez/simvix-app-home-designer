// Auth delegates to the main Simvix client to avoid duplicating logic.
// Real integration notes (to wire when backend confirms):
//   1. Redirect to `${SIMVIX_AUTH_URL}/login?redirect=<this-app>&provider=google|email`.
//   2. Backend returns to a callback URL with a short-lived code.
//   3. We exchange the code for a JWT via `POST /auth/exchange` on devpulse.
//   4. Store token in localStorage under "simvix.token" and refresh on 401.
//
// Until that is wired, this mock accepts any email and "logs in" the demo user.

import type { User } from "@/lib/api/types";

const TOKEN_KEY = "simvix.token";
const USER_KEY = "simvix.user";

export interface AuthClient {
  getToken(): string | null;
  getCachedUser(): User | null;
  loginWithGoogle(): Promise<void>;
  loginWithEmail(email: string): Promise<{ sent: boolean }>;
  completeLogin(token: string, user: User): void;
  logout(): void;
}

class MockAuthClient implements AuthClient {
  getToken() {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  }

  getCachedUser() {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }

  async loginWithGoogle() {
    // Real: window.location.href = `${SIMVIX_AUTH_URL}/oauth/google?redirect=${origin}`;
    await new Promise((r) => setTimeout(r, 600));
    this.completeLogin("mock-token-google", {
      id: "u_mock_google",
      email: "jane@simvix.app",
      name: "Jane Doe",
      avatarUrl:
        "https://api.dicebear.com/9.x/notionists/svg?seed=jane&backgroundColor=f5f1ea",
      plan: "free",
      createdAt: new Date().toISOString(),
    });
  }

  async loginWithEmail(email: string) {
    // Real: POST /auth/email  (backend sends magic link via SendGrid)
    await new Promise((r) => setTimeout(r, 400));
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email))
      throw new Error("Email no válido");
    // In the mock, we skip the email round trip and sign in directly.
    this.completeLogin("mock-token-email", {
      id: "u_mock_email",
      email,
      name: email.split("@")[0],
      plan: "free",
      createdAt: new Date().toISOString(),
    });
    return { sent: true };
  }

  completeLogin(token: string, user: User) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  logout() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }
}

export const authClient: AuthClient = new MockAuthClient();
