import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Carsai LMS — Aprende hoje, lidera amanhã",
  description:
    "Plataforma de formação online da Carsai Mozambique. Cursos em programação, marketing, negócios e mais, com certificado e pagamentos locais (M-Pesa, e-Mola, M-Kesh).",
  keywords: ["Carsai", "LMS", "cursos online", "Moçambique", "formação", "carsaimz"],
  authors: [{ name: "Carsai Mozambique" }],
  manifest: "/manifest.json",
  openGraph: {
    title: "Carsai LMS",
    description: "Aprende hoje, lidera amanhã — plataforma de formação online da Carsai Mozambique",
    siteName: "Carsai LMS",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground min-h-screen">
        {children}
        <Toaster />
        <Sonner position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
