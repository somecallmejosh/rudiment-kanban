import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const description = "Kanban task management built with Rudiment UI";

export const metadata: Metadata = {
  // Netlify sets URL at build time; social cards need absolute image URLs.
  metadataBase: new URL(process.env.URL ?? "http://localhost:3000"),
  title: "Kanban",
  description,
  openGraph: { title: "Kanban", description, siteName: "Kanban", type: "website" },
  // X reads og:image when there's no twitter:image; this asks for the large card.
  twitter: { card: "summary_large_image", title: "Kanban", description },
};

/**
 * Applies the saved theme before first paint so dark-mode users never see a light flash.
 * Rudiment's default theme is light (no attribute); dark is data-theme="dark".
 */
const themeScript = `(function(){try{var t=localStorage.getItem('kb-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}if(t==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
