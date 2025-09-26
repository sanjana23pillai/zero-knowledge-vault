"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, EyeOff, Copy, Edit, Trash2, ExternalLink } from "lucide-react"
import type { VaultEntry } from "@/lib/vault-crypto"
import { toast } from "@/hooks/use-toast"

interface EntryCardProps {
  entry: VaultEntry
  onEdit: (entry: VaultEntry) => void
  onDelete: (entryId: string) => void
}

export function EntryCard({ entry, onEdit, onDelete }: EntryCardProps) {
  const [showPassword, setShowPassword] = useState(false)

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      })
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const openUrl = (url: string) => {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url
    }
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-semibold">{entry.title}</CardTitle>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(entry)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(entry.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {entry.username && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Username:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{entry.username}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(entry.username!, "Username")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {entry.password && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Password:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm">{showPassword ? entry.password : "••••••••"}</span>
              <Button variant="ghost" size="sm" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(entry.password!, "Password")}>
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {entry.url && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">URL:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm truncate max-w-48">{entry.url}</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(entry.url!, "URL")}>
                <Copy className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => openUrl(entry.url!)}>
                <ExternalLink className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {entry.notes && (
          <div className="space-y-1">
            <span className="text-sm text-muted-foreground">Notes:</span>
            <p className="text-sm bg-muted p-2 rounded">{entry.notes}</p>
          </div>
        )}

        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {entry.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          Created: {new Date(entry.createdAt).toLocaleDateString()}
          {entry.updatedAt !== entry.createdAt && (
            <span> • Updated: {new Date(entry.updatedAt).toLocaleDateString()}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
