# simvix-app-home-designer

Frontend independiente (Next.js 15 + TypeScript + Tailwind) del módulo **Home Designer** de la vertical "personal" de Simvix. Una sola página con todo el flujo: subir foto → pedir rediseño → ver propuesta IA con estimación de coste → guardar en tablero.

Consume las APIs de `simvix_devpulse` (en Railway). Mientras el backend no esté conectado, arranca en modo **mock** con datos realistas y streaming simulado, así podemos iterar el UX sin bloquearnos.

## Dirección visual

Fuera del chat oscuro estándar de productos de IA:

- Tablero tipo *mood board* con tarjetas polaroid ligeramente rotadas.
- Chat como franja inferior colapsable — no protagonista.
- Paleta editorial (bone / terracota / salvia) y tipografía serif para titulares (Instrument Serif).
- Antes/después con slider horizontal sobre la foto original.
- Micro-interacciones suaves (framer-motion) con sensación de revista.

## Stack

- Next.js 15 (App Router, standalone output) + React 19
- Tailwind CSS 3 con tokens propios (`tailwind.config.ts`)
- Zustand (estado UI) + TanStack Query (fetch/caché)
- Dexie (IndexedDB) para caché local de diseños y conversación
- framer-motion, lucide-react

## Estructura

```
src/
├── app/
│   ├── layout.tsx          · fuentes, providers
│   ├── providers.tsx       · QueryClient
│   ├── page.tsx            · pantalla única: topbar + mood board + chat strip
│   ├── login/page.tsx      · Google + email (magic link)
│   └── globals.css
├── components/
│   ├── Topbar.tsx
│   ├── UsageWidget.tsx
│   ├── MoodBoard.tsx       · grid con filtros y orden
│   ├── DesignCard.tsx      · tarjeta polaroid
│   ├── DesignDetail.tsx    · modal con slider antes/después + desglose
│   ├── BeforeAfterSlider.tsx
│   ├── ChatStrip.tsx       · franja inferior colapsable
│   └── PromptComposer.tsx  · foto + estilo + prompt
├── hooks/
│   └── useDesignStream.ts  · consume SSE del backend (o mock)
├── lib/
│   ├── api/
│   │   ├── types.ts        · DTOs compartidos con simvix_devpulse
│   │   ├── client.ts       · fetch + JWT + SSE parser
│   │   └── mock.ts         · backend falso
│   ├── auth/
│   │   └── client.ts       · integración con el SSO principal de Simvix
│   ├── db/dexie.ts
│   └── utils.ts
└── stores/
    ├── auth.ts
    ├── designs.ts
    └── chat.ts
```

## Conexión con el backend

Todos los endpoints esperados viven declarados en `src/lib/api/client.ts`. El contrato (DTOs y eventos SSE) está en `src/lib/api/types.ts`. Cuando el backend confirme el shape real, ajustamos esos dos ficheros y el resto de la app queda intacta.

| Método | Path                            | Uso                             |
|--------|---------------------------------|---------------------------------|
| GET    | `/users/me`                     | Perfil del usuario autenticado  |
| POST   | `/users`                        | Alta automática plan=free       |
| GET    | `/users/me/usage`               | Widget de consumo               |
| POST   | `/uploads`                      | Foto original (multipart)       |
| POST   | `/ai/home-designer/generate`    | Generación IA vía **SSE**       |
| GET    | `/designs`                      | Listado persistente             |
| PATCH  | `/designs/:id`                  | Favorito / notas                |
| DELETE | `/designs/:id`                  | Borrar diseño                   |

Eventos SSE: `status`, `token`, `image_preview`, `price_partial`, `design`, `error`, `done` (ver `types.ts#StreamEvent`).

## Auth

Delegamos en el cliente principal de Simvix (sin duplicar login). El mock actual simula el flujo; la integración real redirige a `NEXT_PUBLIC_SIMVIX_AUTH_URL` y guarda el JWT devuelto en `localStorage` bajo `simvix.token`. Los magic links los envía `simvix_devpulse` con SendGrid — aquí no gestionamos email.

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev       # http://localhost:3000
```

Con `NEXT_PUBLIC_USE_MOCKS=true` (default) la app funciona sin backend.

## Despliegue en Railway

El `Dockerfile` hace build standalone. `railway.toml` apunta al Dockerfile y expone el puerto `$PORT`. Tras el primer push:

1. Crear servicio en Railway apuntando a este repo.
2. Añadir variables:
   - `NEXT_PUBLIC_DEVPULSE_API_URL` → URL pública de `simvix_devpulse`.
   - `NEXT_PUBLIC_USE_MOCKS=false`.
   - `NEXT_PUBLIC_SIMVIX_AUTH_URL` → URL del SSO principal.
3. Deploy.

## Pendiente para cerrar la integración

- [ ] Confirmar OpenAPI del módulo home-designer en `simvix_devpulse` y ajustar `types.ts` si cambia.
- [ ] Implementar el exchange de código OAuth (Google) → JWT contra `simvix_devpulse`.
- [ ] Reemplazar `authClient` mock por el SDK del cliente principal de Simvix.
- [ ] Variables de entorno en Railway.
