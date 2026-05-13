// Fake backend. Produces realistic-looking data and simulates SSE streaming
// so the UI can be built end-to-end without simvix_devpulse. Swap by setting
// NEXT_PUBLIC_DEVPULSE_API_URL and NEXT_PUBLIC_USE_MOCKS=false.

import type {
  Design,
  DesignStyle,
  GenerateDesignRequest,
  PriceBreakdown,
  PriceLineItem,
  StreamEvent,
  UploadResponse,
  Usage,
  User,
} from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rand = (min: number, max: number) =>
  Math.round(min + Math.random() * (max - min));
const id = () => Math.random().toString(36).slice(2, 10);

const NOW = () => new Date().toISOString();

// Unsplash source URLs — curated indoor/outdoor shots. Safe for demo.
const SAMPLE_SOURCES = [
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200",
  "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=1200",
  "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=1200",
  "https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=1200",
];

const SAMPLE_RESULTS = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200",
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200",
];

let mockUser: User = {
  id: "u_mock",
  email: "demo@simvix.app",
  name: "Demo User",
  plan: "free",
  createdAt: NOW(),
};

let mockUsage: Usage = {
  plan: "free",
  period: { from: NOW(), to: NOW() },
  designsGenerated: 3,
  designsQuota: 10,
  tokensUsed: 14_230,
  tokensQuota: 100_000,
};

const SEED_DESIGNS: Design[] = [
  makeSeed("interior", "japandi", "Salón amplio con luz natural"),
  makeSeed("interior", "scandi", "Dormitorio principal acogedor"),
  makeSeed("exterior", "mediterranean", "Patio con plantas y pérgola"),
];

let mockDesigns: Design[] = [...SEED_DESIGNS];

function makeSeed(
  space: "interior" | "exterior",
  style: DesignStyle,
  prompt: string,
): Design {
  return {
    id: id(),
    userId: "u_mock",
    createdAt: new Date(Date.now() - rand(1, 30) * 86_400_000).toISOString(),
    space,
    style,
    prompt,
    sourceImageUrl:
      SAMPLE_SOURCES[Math.floor(Math.random() * SAMPLE_SOURCES.length)],
    resultImageUrl:
      SAMPLE_RESULTS[Math.floor(Math.random() * SAMPLE_RESULTS.length)],
    price: makePrice(),
    tags: [style, space],
  };
}

function makePrice(): PriceBreakdown {
  const items: PriceLineItem[] = [
    {
      label: "Sofá modular",
      category: "furniture",
      amount: rand(800, 1800),
      quantity: 1,
    },
    {
      label: "Mesa de centro roble",
      category: "furniture",
      amount: rand(180, 420),
      quantity: 1,
    },
    {
      label: "Pintura paredes (mate)",
      category: "materials",
      amount: rand(140, 320),
      quantity: 28,
      unit: "m²",
    },
    {
      label: "Iluminación LED suspendida",
      category: "lighting",
      amount: rand(120, 380),
    },
    {
      label: "Mano de obra instalación",
      category: "labor",
      amount: rand(300, 900),
    },
    {
      label: "Textiles y decoración",
      category: "decor",
      amount: rand(90, 260),
    },
  ];
  const total = items.reduce((acc, it) => acc + it.amount, 0);
  const confidence: PriceBreakdown["confidence"] =
    total > 3000 ? "medium" : "high";
  return { currency: "EUR", total, confidence, items };
}

export const mockApi = {
  async getMe() {
    await sleep(120);
    return mockUser;
  },
  async ensureUser() {
    await sleep(150);
    return mockUser;
  },
  async getUsage() {
    await sleep(120);
    return mockUsage;
  },
  async listDesigns() {
    await sleep(150);
    return [...mockDesigns].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );
  },
  async deleteDesign(designId: string) {
    await sleep(100);
    mockDesigns = mockDesigns.filter((d) => d.id !== designId);
  },
  async updateDesign(designId: string, patch: Partial<Design>) {
    await sleep(80);
    mockDesigns = mockDesigns.map((d) =>
      d.id === designId ? { ...d, ...patch } : d,
    );
    return mockDesigns.find((d) => d.id === designId)!;
  },
  async uploadImage(file: File): Promise<UploadResponse> {
    await sleep(250);
    const url = URL.createObjectURL(file);
    return { id: id(), url };
  },

  async generateDesign(
    body: GenerateDesignRequest,
    onEvent: (e: StreamEvent) => void,
    signal?: AbortSignal,
  ) {
    const emit = (e: StreamEvent) => {
      if (signal?.aborted) return;
      onEvent(e);
    };

    emit({ type: "status", message: "Analizando tu espacio…" });
    await sleep(550);
    if (signal?.aborted) return;

    emit({ type: "status", message: `Aplicando estilo ${body.style}…` });
    const sentence = buildNarration(body);
    for (const tok of sentence.split(" ")) {
      await sleep(35);
      if (signal?.aborted) return;
      emit({ type: "token", text: tok + " " });
    }

    emit({ type: "status", message: "Componiendo la imagen…" });
    const resultImageUrl =
      SAMPLE_RESULTS[Math.floor(Math.random() * SAMPLE_RESULTS.length)];
    for (let p = 25; p <= 100; p += 25) {
      await sleep(300);
      if (signal?.aborted) return;
      emit({ type: "image_preview", url: resultImageUrl, progress: p });
    }

    emit({ type: "status", message: "Calculando presupuesto…" });
    const price = makePrice();
    for (let i = 2; i <= price.items.length; i += 2) {
      await sleep(220);
      if (signal?.aborted) return;
      emit({ type: "price_partial", items: price.items.slice(0, i) });
    }

    const design: Design = {
      id: id(),
      userId: mockUser.id,
      createdAt: NOW(),
      space: body.space,
      style: body.style,
      prompt: body.prompt,
      sourceImageUrl: body.sourceImageUrl,
      resultImageUrl,
      price,
      tags: [body.style, body.space],
    };
    mockDesigns = [design, ...mockDesigns];
    mockUsage = {
      ...mockUsage,
      designsGenerated: mockUsage.designsGenerated + 1,
      tokensUsed: mockUsage.tokensUsed + rand(800, 2400),
    };

    emit({ type: "design", design });
    emit({ type: "done" });
  },
};

function buildNarration(body: GenerateDesignRequest) {
  const intros = {
    interior:
      "Propongo reorganizar el espacio liberando el paso central y reforzando la luz natural.",
    exterior:
      "Propongo recuperar la continuidad con el jardín usando materiales cálidos y plantas de bajo mantenimiento.",
  } as const;
  const styles: Record<DesignStyle, string> = {
    scandi:
      "Paleta clara con maderas suaves, textiles de lino y mobiliario de líneas limpias.",
    japandi:
      "Mezcla de serenidad japonesa y calidez escandinava: roble natural, ratán y tonos tierra.",
    mediterranean:
      "Cal blanca, terracota, fibras naturales y vegetación aromática.",
    industrial:
      "Metal envejecido, hormigón pulido y detalles en cuero natural.",
    boho:
      "Texturas mezcladas, alfombras vintage y plantas colgantes.",
    classic:
      "Molduras discretas, textiles nobles y simetría equilibrada.",
    minimal:
      "Superficies limpias, paleta reducida y piezas esenciales bien escogidas.",
    rustic:
      "Madera maciza, piedra y textiles artesanales para un tacto honesto.",
  };
  return `${intros[body.space]} ${styles[body.style]} La estimación incluye mobiliario, materiales y mano de obra aproximada.`;
}
