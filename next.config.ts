import type { NextConfig } from "next";

// ─── v2.27 — Modo app (Cordova/Electron) ─────────────────────────
// NEXT_PUBLIC_APP_BUNDLE=1 → build de exportação estática: a UI completa
// viaja dentro do APK/executável (sem shell a carregar a URL do site).
// As chamadas /api/* vão para NEXT_PUBLIC_API_BASE (produção) com sessão
// Bearer — ver src/lib/app-shell.ts e src/proxy.ts (CORS no deploy web).
const isAppBundle = process.env.NEXT_PUBLIC_APP_BUNDLE === "1";

const appBundleConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: false,
  typescript: { ignoreBuildErrors: true },
};

const webConfig: NextConfig = {
  output: "standalone",
  // v2.136 (AF — roadmap): cabeçalhos de segurança em TODAS as rotas web.
  // Deliberadamente SEM Content-Security-Policy com script-src: a injecção de
  // anúncios (Monetag/AdSense) e integrações (HTML/JS/Unity) do admin precisa
  // de scripts externos — um CSP restrito quebrava toda a área de monetização.
  // O microfone fica (self): o STT do CarsaiBot usa-o na própria origem.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
  // v2.26: o schema.sql viaja com o bundle serverless — necessário para as acções
  // 'apply_schema' do gestor de BD (/api/admin-db) e do instalador (/api/installer)
  outputFileTracingIncludes: {
    "/api/admin-db": ["./supabase/schema.sql"],
    "/api/installer": ["./supabase/schema.sql"],
    // v2.130: o CHANGELOG viaja com o bundle serverless — /api/app-version e
    // /download-app mostram as «novidades» de cada versão dentro do app
    "/api/app-version": ["./CHANGELOG.md"],
    "/download-app": ["./CHANGELOG.md"],
    // v2.164 (EG): o provedor «local» do chatbot corre o GGUF no backend — APENAS
    // o binário CPU linux-x64 viaja com as funções (os variantes CUDA/Vulkan/ARM
    // ficam fora: sem GPU no serverless, o runtime cai no binário simples)
    "/api/chat": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
    "/api/chat-test": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
    "/api/qa-suggest": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
    "/api/quiz-gen": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
    "/api/syllabus-import": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
    "/api/discord/interactions": ["node_modules/node-llama-cpp/dist/**", "node_modules/@node-llama-cpp/linux-x64/**"],
  },
  // v2.164 (EG): o node-llama-cpp é ESM + binários nativos — tem de ficar fora
  // do bundle para carregar os binários pré-compilados em runtime
  serverExternalPackages: ["node-llama-cpp"],
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default isAppBundle ? appBundleConfig : webConfig;
