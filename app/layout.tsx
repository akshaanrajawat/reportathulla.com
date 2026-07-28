import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "reportathulla.com";
  const protocol = host.includes("localhost") || host.startsWith("127.") ? "http" : "https";
  const origin = `${protocol}://${host}`;

  return {
    title: "Report A Thulla — Drop the pin. Drop the receipts.",
    description:
      "A citizen-powered map for time-limited, publicly observable police activity reports.",
    applicationName: "Report A Thulla",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/icon-192.png",
    },
    openGraph: {
      title: "Report A Thulla",
      description: "Live police activity, mapped by the public.",
      type: "website",
      url: origin,
      images: [
        {
          url: `${origin}/og.png`,
          width: 1774,
          height: 887,
          alt: "Report A Thulla live community map",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Report A Thulla",
      description: "Drop the pin. Drop the receipts.",
      images: [`${origin}/og.png`],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#e83118",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
