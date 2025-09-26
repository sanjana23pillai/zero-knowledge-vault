import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/hooks/use-auth"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "ZK Vault - Zero-Knowledge Password Manager",
  description:
    "Secure password vault with zero-knowledge architecture. Your passwords, encrypted client-side. Even we can't see them.",
  keywords: ["password manager", "zero-knowledge", "encryption", "security", "privacy"],
  authors: [{ name: "ZK Vault Team" }],
  creator: "ZK Vault",
  publisher: "ZK Vault",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://your-domain.com",
    title: "ZK Vault - Zero-Knowledge Password Manager",
    description: "Secure password vault with zero-knowledge architecture",
    siteName: "ZK Vault",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZK Vault - Zero-Knowledge Password Manager",
    description: "Secure password vault with zero-knowledge architecture",
  },
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body className="font-sans">
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          }
        >
          <AuthProvider>{children}</AuthProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
