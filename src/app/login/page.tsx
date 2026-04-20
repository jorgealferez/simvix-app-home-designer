"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { useAuth } from "@/stores/auth";
import { Loader2, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const hydrate = useAuth((s) => s.hydrate);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState<"google" | "email" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function doGoogle() {
    setError(null);
    setLoading("google");
    try {
      await authClient.loginWithGoogle();
      hydrate();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  async function doEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading("email");
    try {
      await authClient.loginWithEmail(email);
      setMessage(
        "Te hemos enviado un enlace a tu correo. (En el mock entras directo).",
      );
      hydrate();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-br from-clay-700/70 via-ink/30 to-sage-600/50" />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-ink">
              <span className="editorial-title text-lg">S</span>
            </div>
          </div>
          <div className="max-w-md">
            <h2 className="editorial-title text-5xl leading-[1.05]">
              Rediseña cualquier rincón de tu casa.
            </h2>
            <p className="mt-4 text-sm text-cream/80">
              Sube una foto, describe tu estilo y recibe una propuesta visual
              con estimación de coste. Sin bucear por menús: todo en una única
              pantalla.
            </p>
          </div>
          <p className="text-xs text-cream/60">
            Simvix · Home Designer · hecho con ♡ en el Mediterráneo
          </p>
        </div>
      </aside>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h1 className="editorial-title text-4xl leading-tight text-ink">
            Entra en tu estudio
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Tu cuenta arranca siempre en plan <strong>Free</strong>. Sin
            tarjetas, sin elegir licencia.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <button
              onClick={doGoogle}
              disabled={loading !== null}
              className="btn-primary h-11"
            >
              {loading === "google" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleMark />
              )}
              Continuar con Google
            </button>

            <div className="flex items-center gap-3 py-1 text-xs uppercase tracking-wider text-ink-muted">
              <div className="h-px flex-1 bg-ink/10" />
              <span>o</span>
              <div className="h-px flex-1 bg-ink/10" />
            </div>

            <form onSubmit={doEmail} className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-wider text-ink-muted">
                Correo electrónico
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-cream px-3 focus-within:border-clay-500">
                <Mail className="h-4 w-4 text-ink-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tú@ejemplo.com"
                  className="h-11 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading !== null || !email}
                className="btn-ghost h-11 border border-ink/10"
              >
                {loading === "email" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                Enviarme un enlace
              </button>
            </form>

            {message && (
              <p className="rounded-lg bg-sage-50 px-3 py-2 text-xs text-sage-600">
                {message}
              </p>
            )}
            {error && (
              <p className="rounded-lg bg-clay-50 px-3 py-2 text-xs text-clay-700">
                {error}
              </p>
            )}
          </div>

          <p className="mt-10 text-xs text-ink-muted">
            Al continuar aceptas los términos de Simvix. Los magic links los
            envía el backend vía SendGrid.
          </p>
        </div>
      </section>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.3-1.6 3.7-5.5 3.7-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.6C16.8 3 14.6 2 12 2 6.9 2 2.8 6.1 2.8 11.2s4.1 9.2 9.2 9.2c5.3 0 8.8-3.7 8.8-8.9 0-.6-.1-1-.2-1.5H12z"
      />
    </svg>
  );
}
