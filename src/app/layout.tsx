import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ConectaFé",
  description:
    "Plataforma social para cristãos descobrirem eventos, seguirem igrejas e se conectarem.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-white text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
