import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // v2.26: o schema.sql viaja com o bundle serverless — necessário para as acções
  // 'apply_schema' do gestor de BD (/api/admin-db) e do instalador (/api/installer)
  outputFileTracingIncludes: {
    "/api/admin-db": ["./supabase/schema.sql"],
    "/api/installer": ["./supabase/schema.sql"],
  },
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
