"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Lock, Key, Database } from "lucide-react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { VaultDashboard } from "@/components/vault/vault-dashboard"
import { useAuth } from "@/hooks/use-auth"

export default function HomePage() {
  const [view, setView] = useState<"landing" | "login" | "register" | "vault">("landing")
  const { user, isAuthenticated, isLoading } = useAuth()

  // Redirect to vault if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setView("vault")
    }
  }, [isAuthenticated, user])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (view === "vault" && isAuthenticated) {
    return <VaultDashboard />
  }

  if (view === "login") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <LoginForm onSuccess={() => setView("vault")} />
          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => setView("register")} className="text-sm">
              Don't have an account? Register
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (view === "register") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <RegisterForm onSuccess={() => setView("vault")} />
          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => setView("login")} className="text-sm">
              Already have an account? Login
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">ZK Vault</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setView("login")}>
              Login
            </Button>
            <Button onClick={() => setView("register")}>Get Started</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Zero-Knowledge
            <span className="text-primary block">Password Vault</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Your passwords, encrypted client-side. Even we can't see them. Military-grade security with the convenience
            you deserve.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => setView("register")}>
              Start Securing Your Passwords
            </Button>
            <Button size="lg" variant="outline" onClick={() => setView("login")}>
              Access Your Vault
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <Lock className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Zero-Knowledge Security</CardTitle>
              <CardDescription>
                Your master password never leaves your device. We can't see your data even if we wanted to.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• AES-256-GCM encryption</li>
                <li>• Argon2id key derivation</li>
                <li>• Client-side crypto only</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Key className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Advanced Key Management</CardTitle>
              <CardDescription>
                Sophisticated key wrapping ensures your data stays secure even with password changes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Separate data keys</li>
                <li>• Master key wrapping</li>
                <li>• Secure key rotation</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Database className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Encrypted Storage</CardTitle>
              <CardDescription>
                All data is encrypted before it reaches our servers. We only store encrypted blobs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Encrypted at rest</li>
                <li>• Secure transmission</li>
                <li>• No plaintext storage</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Security Notice */}
        <Card className="bg-muted/50 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security Notice
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              <strong>Important:</strong> If you forget your master password, your data cannot be recovered. This is by
              design - true zero-knowledge security means even we cannot help you recover lost passwords. Please store
              your master password securely.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2025 ZK Vault. Built with zero-knowledge architecture.</p>
            <p className="mt-2">Your security is our priority. Your data is yours alone.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
