import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: { default: "CARDEXIO — Shadow Hunter", template: "%s · CARDEXIO" },
  description: "CARDEXIO learning platform — premium courses, video lessons, quizzes and certificates. Same account as the CARDEXIO Android app.",
  applicationName: "CARDEXIO",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "CARDEXIO", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#7628F5",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
