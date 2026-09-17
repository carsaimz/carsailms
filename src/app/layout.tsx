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
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Carsai LMS",
    description: "Aprende hoje, lidera amanhã — plataforma de formação online da Carsai Mozambique",
    siteName: "Carsai LMS",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Carsai LMS" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Carsai LMS",
    description: "Aprende hoje, lidera amanhã — plataforma de formação online da Carsai Mozambique",
    images: ["/og.png"],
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
