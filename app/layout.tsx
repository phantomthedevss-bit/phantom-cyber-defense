import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorkerRegister from "./ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "PHANTOM CYBER DEFENSE | Defensive Security Workstation",
  description: "A practical defensive cybersecurity workstation by Phantom.",
  applicationName: "PHANTOM CYBER DEFENSE",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Phantom Defense" },
};
export const viewport: Viewport = { themeColor: "#080b10", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ServiceWorkerRegister/>{children}</body></html>;
}
