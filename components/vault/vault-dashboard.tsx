"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Plus, Lock, LogOut, Settings } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { AddEntryDialog } from "./add-entry-dialog"
import { ChangePasswordDialog } from "./change-password-dialog"
import { EntryCard } from "./entry-card"
import { EditEntryDialog } from "./edit-entry-dialog"
import { VaultSearch } from "./vault-search"
import type { VaultEntry } from "@/lib/vault-crypto"

export function VaultDashboard() {
  const { user, decryptedEntries, lockVault, logout, deleteEntry, updateEntry } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false)
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null)

  const vaultEntries: VaultEntry[] = useMemo(
    () =>
      decryptedEntries.map((entry) => ({
        id: entry.id.toString(),
        title: entry.title,
        username: entry.username,
        password: entry.password,
        url: entry.url,
        notes: entry.notes,
        tags: [], // Add tags support later if needed
        createdAt: entry.created_at,
        updatedAt: entry.updated_at,
      })),
    [decryptedEntries],
  )

  const availableTags = useMemo(() => {
    const tags = new Set<string>()
    vaultEntries.forEach((entry) => {
      entry.tags?.forEach((tag) => tags.add(tag))
    })
    return Array.from(tags).sort()
  }, [vaultEntries])

  const filteredEntries = useMemo(() => {
    return vaultEntries.filter((entry) => {
      const matchesSearch =
        !searchQuery ||
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.url?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.notes?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => entry.tags?.includes(tag))

      return matchesSearch && matchesTags
    })
  }, [vaultEntries, searchQuery, selectedTags])

  const handleSearch = (query: string, tags: string[]) => {
    setSearchQuery(query)
    setSelectedTags(tags)
  }

  const handleDeleteEntry = async (entryId: string) => {
    if (confirm("Are you sure you want to delete this entry? This action cannot be undone.")) {
      try {
        await deleteEntry(Number.parseInt(entryId))
      } catch (err) {
        console.error("Failed to delete entry:", err)
      }
    }
  }

  const handleEditEntry = (entry: VaultEntry) => {
    setEditingEntry(entry)
  }

  const handleSaveEntry = async (entry: VaultEntry) => {
    try {
      // Convert back to the format expected by useAuth
      const updateData = {
        id: Number.parseInt(entry.id),
        title: entry.title,
        username: entry.username || "",
        password: entry.password || "",
        url: entry.url,
        notes: entry.notes,
        created_at: entry.createdAt,
        updated_at: entry.updatedAt,
      }

      if (updateEntry) {
        await updateEntry(updateData)
      }
    } catch (err) {
      console.error("Failed to update entry:", err)
      throw err
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">ZK Vault</h1>
              </div>
              <Badge variant="secondary" className="text-xs">
                {vaultEntries.length} entries
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:inline">{user?.email}</span>
              <Button variant="ghost" size="sm" onClick={() => setShowChangePasswordDialog(true)}>
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={lockVault}>
                <Lock className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Search and Add */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <VaultSearch onSearch={handleSearch} availableTags={availableTags} />
            </div>
            <Button onClick={() => setShowAddDialog(true)} className="sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Entry
            </Button>
          </div>
        </div>

        {/* Entries Grid */}
        {filteredEntries.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {vaultEntries.length === 0 ? "Your vault is empty" : "No matching entries"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {vaultEntries.length === 0
                  ? "Add your first password to get started"
                  : "Try adjusting your search terms or filters"}
              </p>
              {vaultEntries.length === 0 && (
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Entry
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} onEdit={handleEditEntry} onDelete={handleDeleteEntry} />
            ))}
          </div>
        )}

        {/* Security Notice */}
        <Alert className="mt-8 bg-muted/50 border-primary/20">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Your vault is unlocked.</strong> All data is decrypted locally in your browser. Lock your vault when
            you're done to ensure maximum security.
          </AlertDescription>
        </Alert>
      </main>

      {/* Dialogs */}
      <AddEntryDialog open={showAddDialog} onOpenChange={setShowAddDialog} />

      <ChangePasswordDialog open={showChangePasswordDialog} onOpenChange={setShowChangePasswordDialog} />

      <EditEntryDialog
        entry={editingEntry}
        open={!!editingEntry}
        onOpenChange={(open) => !open && setEditingEntry(null)}
        onSave={handleSaveEntry}
      />
    </div>
  )
}
