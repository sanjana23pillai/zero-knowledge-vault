"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { VaultCrypto } from "@/lib/vault-crypto"
import { ApiClient } from "@/lib/api-client"

interface User {
  id: number
  email: string
  created_at: string
  last_login: string | null
  status: string
}

interface VaultData {
  metadata: {
    kdf_salt: string
    kdf_params: {
      memory: number
      iterations: number
      parallelism: number
    }
    wrap_iv: string
    wrapped_data_key: string
  }
  entries: VaultEntry[]
}

interface VaultEntry {
  id: number
  iv: string
  ciphertext: string
  auth_tag: string
  metadata: any
  created_at: string
  updated_at: string
}

interface DecryptedEntry {
  id: number
  title: string
  username: string
  password: string
  notes: string
  url?: string
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  vaultData: VaultData | null
  decryptedEntries: DecryptedEntry[]
  dataKey: CryptoKey | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, accountPassword: string, masterPassword: string) => Promise<void>
  unlockVault: (masterPassword: string) => Promise<void>
  lockVault: () => void
  logout: () => void
  addEntry: (entry: Omit<DecryptedEntry, "id" | "created_at" | "updated_at">) => Promise<void>
  updateEntry: (entry: DecryptedEntry) => Promise<void>
  deleteEntry: (id: number) => Promise<void>
  changeMasterPassword: (currentPassword: string, newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [vaultData, setVaultData] = useState<VaultData | null>(null)
  const [decryptedEntries, setDecryptedEntries] = useState<DecryptedEntry[]>([])
  const [dataKey, setDataKey] = useState<CryptoKey | null>(null)

  const apiClient = new ApiClient()
  const vaultCrypto = new VaultCrypto()

  const isAuthenticated = !!user
  const isVaultUnlocked = !!dataKey

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    if (token) {
      apiClient.setToken(token)
      // Verify token and get user info
      apiClient
        .getCurrentUser()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem("auth_token")
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const response = await apiClient.login(email, password)
    localStorage.setItem("auth_token", response.access_token)
    apiClient.setToken(response.access_token)

    const userInfo = await apiClient.getCurrentUser()
    setUser(userInfo)
  }

  const register = async (email: string, accountPassword: string, masterPassword: string) => {
    // Generate cryptographic parameters
    const salt = vaultCrypto.generateSalt()
    const kdfParams = { memory: 65536, iterations: 3, parallelism: 4 }

    // Derive master key from master password
    const masterKey = await vaultCrypto.deriveMasterKey(masterPassword, salt, kdfParams)

    // Generate and wrap data key
    const generatedDataKey = await vaultCrypto.generateDataKey()
    const { wrappedKey, iv } = await vaultCrypto.wrapDataKey(generatedDataKey, masterKey)

    // Register user
    const user = await apiClient.register({
      email,
      auth_password: accountPassword,
      kdf_salt: vaultCrypto.arrayBufferToBase64(salt),
      kdf_params: kdfParams,
      wrap_iv: vaultCrypto.arrayBufferToBase64(iv),
      wrapped_data_key: vaultCrypto.arrayBufferToBase64(wrappedKey),
    })

    // Auto-login after registration
    await login(email, accountPassword)

    // Auto-unlock vault
    await unlockVault(masterPassword)
  }

  const unlockVault = async (masterPassword: string) => {
    if (!user) throw new Error("User not authenticated")

    // Fetch vault data
    const vault = await apiClient.getVault()
    setVaultData(vault)

    // Derive master key
    const salt = vaultCrypto.base64ToArrayBuffer(vault.metadata.kdf_salt)
    const masterKey = await vaultCrypto.deriveMasterKey(masterPassword, salt, vault.metadata.kdf_params)

    // Unwrap data key
    const wrappedKey = vaultCrypto.base64ToArrayBuffer(vault.metadata.wrapped_data_key)
    const wrapIv = vaultCrypto.base64ToArrayBuffer(vault.metadata.wrap_iv)
    const unwrappedDataKey = await vaultCrypto.unwrapDataKey(wrappedKey, masterKey, wrapIv)

    setDataKey(unwrappedDataKey)

    // Decrypt all entries
    const decrypted = await Promise.all(
      vault.entries.map(async (entry) => {
        const iv = vaultCrypto.base64ToArrayBuffer(entry.iv)
        const ciphertext = vaultCrypto.base64ToArrayBuffer(entry.ciphertext)
        const authTag = vaultCrypto.base64ToArrayBuffer(entry.auth_tag)

        const decryptedData = await vaultCrypto.decryptEntry({ ciphertext, authTag }, unwrappedDataKey, iv)

        return {
          id: entry.id,
          ...JSON.parse(decryptedData),
          created_at: entry.created_at,
          updated_at: entry.updated_at,
        }
      }),
    )

    setDecryptedEntries(decrypted)
  }

  const lockVault = () => {
    setDataKey(null)
    setDecryptedEntries([])
    setVaultData(null)
  }

  const logout = () => {
    localStorage.removeItem("auth_token")
    apiClient.setToken(null)
    setUser(null)
    lockVault()
  }

  const addEntry = async (entry: Omit<DecryptedEntry, "id" | "created_at" | "updated_at">) => {
    if (!dataKey) throw new Error("Vault is locked")

    // Encrypt entry
    const entryData = JSON.stringify(entry)
    const iv = vaultCrypto.generateIV()
    const encrypted = await vaultCrypto.encryptEntry(entryData, dataKey, iv)

    // Send to server
    const newEntry = await apiClient.addVaultEntry({
      iv: vaultCrypto.arrayBufferToBase64(iv),
      ciphertext: vaultCrypto.arrayBufferToBase64(encrypted.ciphertext),
      auth_tag: vaultCrypto.arrayBufferToBase64(encrypted.authTag),
      metadata: null,
    })

    // Add to local state
    setDecryptedEntries((prev) => [
      ...prev,
      {
        id: newEntry.id,
        ...entry,
        created_at: newEntry.created_at,
        updated_at: newEntry.updated_at,
      },
    ])
  }

  const updateEntry = async (entry: DecryptedEntry) => {
    if (!dataKey) throw new Error("Vault is locked")

    // Encrypt updated entry
    const entryData = JSON.stringify({
      title: entry.title,
      username: entry.username,
      password: entry.password,
      notes: entry.notes,
      url: entry.url,
    })
    const iv = vaultCrypto.generateIV()
    const encrypted = await vaultCrypto.encryptEntry(entryData, dataKey, iv)

    // Send to server
    const updatedEntry = await apiClient.updateVaultEntry(entry.id, {
      iv: vaultCrypto.arrayBufferToBase64(iv),
      ciphertext: vaultCrypto.arrayBufferToBase64(encrypted.ciphertext),
      auth_tag: vaultCrypto.arrayBufferToBase64(encrypted.authTag),
      metadata: null,
    })

    // Update local state
    setDecryptedEntries((prev) =>
      prev.map((e) =>
        e.id === entry.id
          ? {
              ...entry,
              updated_at: updatedEntry.updated_at,
            }
          : e,
      ),
    )
  }

  const deleteEntry = async (id: number) => {
    await apiClient.deleteVaultEntry(id)
    setDecryptedEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const changeMasterPassword = async (currentPassword: string, newPassword: string) => {
    if (!user || !vaultData || !dataKey) throw new Error("Vault not unlocked")

    // Generate new cryptographic parameters
    const newSalt = vaultCrypto.generateSalt()
    const newKdfParams = { memory: 65536, iterations: 3, parallelism: 4 }

    // Derive new master key
    const newMasterKey = await vaultCrypto.deriveMasterKey(newPassword, newSalt, newKdfParams)

    // Rewrap data key with new master key
    const { wrappedKey: newWrappedKey, iv: newWrapIv } = await vaultCrypto.wrapDataKey(dataKey, newMasterKey)

    // Send to server
    await apiClient.rewrapVault({
      new_kdf_salt: vaultCrypto.arrayBufferToBase64(newSalt),
      new_kdf_params: newKdfParams,
      new_wrap_iv: vaultCrypto.arrayBufferToBase64(newWrapIv),
      new_wrapped_data_key: vaultCrypto.arrayBufferToBase64(newWrappedKey),
    })

    // Update local vault data
    setVaultData((prev) =>
      prev
        ? {
            ...prev,
            metadata: {
              ...prev.metadata,
              kdf_salt: vaultCrypto.arrayBufferToBase64(newSalt),
              kdf_params: newKdfParams,
              wrap_iv: vaultCrypto.arrayBufferToBase64(newWrapIv),
              wrapped_data_key: vaultCrypto.arrayBufferToBase64(newWrappedKey),
            },
          }
        : null,
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        vaultData,
        decryptedEntries,
        dataKey,
        login,
        register,
        unlockVault,
        lockVault,
        logout,
        addEntry,
        updateEntry,
        deleteEntry,
        changeMasterPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
