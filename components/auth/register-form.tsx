"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Shield, Eye, EyeOff, Loader2, Check, X } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface RegisterFormProps {
  onSuccess: () => void
}

interface PasswordStrength {
  score: number
  feedback: string[]
  isStrong: boolean
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [email, setEmail] = useState("")
  const [accountPassword, setAccountPassword] = useState("")
  const [masterPassword, setMasterPassword] = useState("")
  const [confirmMasterPassword, setConfirmMasterPassword] = useState("")
  const [showAccountPassword, setShowAccountPassword] = useState(false)
  const [showMasterPassword, setShowMasterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const { register } = useAuth()

  // Password strength checker
  const checkPasswordStrength = (password: string): PasswordStrength => {
    const feedback: string[] = []
    let score = 0

    if (password.length >= 12) score += 25
    else feedback.push("Use at least 12 characters")

    if (/[a-z]/.test(password)) score += 15
    else feedback.push("Include lowercase letters")

    if (/[A-Z]/.test(password)) score += 15
    else feedback.push("Include uppercase letters")

    if (/\d/.test(password)) score += 15
    else feedback.push("Include numbers")

    if (/[^a-zA-Z0-9]/.test(password)) score += 15
    else feedback.push("Include special characters")

    if (password.length >= 16) score += 15

    return {
      score: Math.min(score, 100),
      feedback,
      isStrong: score >= 80,
    }
  }

  const passwordStrength = checkPasswordStrength(masterPassword)
  const passwordsMatch = masterPassword === confirmMasterPassword && confirmMasterPassword.length > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!agreedToTerms) {
      setError("You must agree to the terms and conditions")
      return
    }

    if (!passwordStrength.isStrong) {
      setError("Master password is not strong enough")
      return
    }

    if (!passwordsMatch) {
      setError("Master passwords do not match")
      return
    }

    setIsLoading(true)

    try {
      await register(email, accountPassword, masterPassword)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>Create Your Vault</CardTitle>
        <CardDescription>Set up your zero-knowledge password vault</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="account-password">Account Password</Label>
            <div className="relative">
              <Input
                id="account-password"
                type={showAccountPassword ? "text" : "password"}
                value={accountPassword}
                onChange={(e) => setAccountPassword(e.target.value)}
                placeholder="Password for account login"
                required
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowAccountPassword(!showAccountPassword)}
              >
                {showAccountPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This password is for logging into your account (stored on our servers)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="master-password">Master Password</Label>
            <div className="relative">
              <Input
                id="master-password"
                type={showMasterPassword ? "text" : "password"}
                value={masterPassword}
                onChange={(e) => setMasterPassword(e.target.value)}
                placeholder="Password for encrypting your vault"
                required
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowMasterPassword(!showMasterPassword)}
              >
                {showMasterPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>

            {masterPassword && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Progress value={passwordStrength.score} className="flex-1" />
                  <span className="text-xs text-muted-foreground">{passwordStrength.score}%</span>
                </div>
                {passwordStrength.feedback.length > 0 && (
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {passwordStrength.feedback.map((item, index) => (
                      <li key={index} className="flex items-center gap-1">
                        <X className="h-3 w-3 text-destructive" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {passwordStrength.isStrong && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <Check className="h-3 w-3" />
                    Strong password
                  </div>
                )}
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              This password encrypts your vault and never leaves your device
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-master-password">Confirm Master Password</Label>
            <div className="relative">
              <Input
                id="confirm-master-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmMasterPassword}
                onChange={(e) => setConfirmMasterPassword(e.target.value)}
                placeholder="Confirm your master password"
                required
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {confirmMasterPassword && (
              <div className="flex items-center gap-1 text-xs">
                {passwordsMatch ? (
                  <>
                    <Check className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">Passwords match</span>
                  </>
                ) : (
                  <>
                    <X className="h-3 w-3 text-destructive" />
                    <span className="text-destructive">Passwords don't match</span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start space-x-2">
            <input
              type="checkbox"
              id="terms"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1"
            />
            <Label htmlFor="terms" className="text-xs leading-relaxed">
              I understand that if I forget my master password, my data cannot be recovered. I agree to store my master
              password securely and accept full responsibility for its safekeeping.
            </Label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !passwordStrength.isStrong || !passwordsMatch || !agreedToTerms}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Vault...
              </>
            ) : (
              "Create Vault"
            )}
          </Button>
        </form>

        <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <p className="text-xs text-destructive font-medium mb-1">⚠️ Critical Security Warning</p>
          <p className="text-xs text-muted-foreground">
            Your master password cannot be recovered if lost. We recommend writing it down and storing it in a secure
            location.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
