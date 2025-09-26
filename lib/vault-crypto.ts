/**
 * Client-side cryptography for Zero-Knowledge Password Vault
 * Handles all encryption/decryption operations in the browser
 *
 * SECURITY: All crypto operations happen client-side
 * Server never sees master passwords or plaintext data
 */

export class VaultCrypto {
  private textEncoder = new TextEncoder()
  private textDecoder = new TextDecoder()

  /**
   * Generate a cryptographically secure random salt
   * Used for Argon2id key derivation
   */
  generateSalt(): ArrayBuffer {
    return crypto.getRandomValues(new Uint8Array(32)).buffer
  }

  /**
   * Generate a cryptographically secure random IV
   * Used for AES-GCM encryption
   */
  generateIV(): ArrayBuffer {
    return crypto.getRandomValues(new Uint8Array(12)).buffer
  }

  /**
   * Generate a random 256-bit data key
   * This key encrypts/decrypts vault entries
   */
  async generateDataKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true, // extractable
      ["encrypt", "decrypt"],
    )
  }

  /**
   * Derive master key from master password using Argon2id
   *
   * NOTE: WebCrypto doesn't support Argon2id natively
   * This is a PBKDF2 fallback - in production, use a WASM Argon2 library
   */
  async deriveMasterKey(
    masterPassword: string,
    salt: ArrayBuffer,
    params: { memory: number; iterations: number; parallelism: number },
  ): Promise<CryptoKey> {
    // Import password as key material
    const keyMaterial = await crypto.subtle.importKey("raw", this.textEncoder.encode(masterPassword), "PBKDF2", false, [
      "deriveKey",
    ])

    // Derive key using PBKDF2 (fallback for Argon2id)
    // TODO: Replace with Argon2id WASM implementation for production
    return await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: params.iterations * 10000, // Scale up for PBKDF2
        hash: "SHA-256",
      },
      keyMaterial,
      {
        name: "AES-GCM",
        length: 256,
      },
      false, // not extractable
      ["encrypt", "decrypt"],
    )
  }

  /**
   * Wrap (encrypt) data key with master key
   * This allows secure storage of the data key
   */
  async wrapDataKey(dataKey: CryptoKey, masterKey: CryptoKey): Promise<{ wrappedKey: ArrayBuffer; iv: ArrayBuffer }> {
    const iv = this.generateIV()

    // Export data key as raw bytes
    const dataKeyBytes = await crypto.subtle.exportKey("raw", dataKey)

    // Encrypt data key with master key
    const wrappedKey = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      masterKey,
      dataKeyBytes,
    )

    return { wrappedKey, iv }
  }

  /**
   * Unwrap (decrypt) data key with master key
   * Recovers the data key for vault operations
   */
  async unwrapDataKey(wrappedKey: ArrayBuffer, masterKey: CryptoKey, iv: ArrayBuffer): Promise<CryptoKey> {
    // Decrypt the wrapped key
    const dataKeyBytes = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      masterKey,
      wrappedKey,
    )

    // Import as CryptoKey
    return await crypto.subtle.importKey(
      "raw",
      dataKeyBytes,
      {
        name: "AES-GCM",
        length: 256,
      },
      true,
      ["encrypt", "decrypt"],
    )
  }

  /**
   * Encrypt a vault entry with the data key
   * Returns ciphertext and authentication tag
   */
  async encryptEntry(
    plaintext: string,
    dataKey: CryptoKey,
    iv: ArrayBuffer,
  ): Promise<{ ciphertext: ArrayBuffer; authTag: ArrayBuffer }> {
    const plaintextBytes = this.textEncoder.encode(plaintext)

    const encrypted = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      dataKey,
      plaintextBytes,
    )

    // AES-GCM returns ciphertext + auth tag concatenated
    // Split them for separate storage
    const ciphertext = encrypted.slice(0, -16)
    const authTag = encrypted.slice(-16)

    return { ciphertext, authTag }
  }

  /**
   * Decrypt a vault entry with the data key
   * Verifies authentication tag and returns plaintext
   */
  async decryptEntry(
    encrypted: { ciphertext: ArrayBuffer; authTag: ArrayBuffer },
    dataKey: CryptoKey,
    iv: ArrayBuffer,
  ): Promise<string> {
    // Concatenate ciphertext and auth tag for WebCrypto
    const combined = new Uint8Array(encrypted.ciphertext.byteLength + encrypted.authTag.byteLength)
    combined.set(new Uint8Array(encrypted.ciphertext), 0)
    combined.set(new Uint8Array(encrypted.authTag), encrypted.ciphertext.byteLength)

    const decrypted = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: iv,
      },
      dataKey,
      combined.buffer,
    )

    return this.textDecoder.decode(decrypted)
  }

  /**
   * Convert ArrayBuffer to base64 string for JSON transport
   */
  arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    let binary = ""
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
  }

  /**
   * Convert base64 string to ArrayBuffer
   */
  base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes.buffer
  }

  /**
   * Generate a secure random password
   * Used for password generation feature
   */
  generatePassword(length = 16, includeSymbols = true): string {
    const lowercase = "abcdefghijklmnopqrstuvwxyz"
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const numbers = "0123456789"
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?"

    let charset = lowercase + uppercase + numbers
    if (includeSymbols) {
      charset += symbols
    }

    const array = new Uint8Array(length)
    crypto.getRandomValues(array)

    let password = ""
    for (let i = 0; i < length; i++) {
      password += charset[array[i] % charset.length]
    }

    return password
  }
}

// Production recommendations for Argon2id:
// 1. Use @noble/hashes or argon2-browser WASM library
// 2. Parameters: memory=64MB, iterations=3, parallelism=4
// 3. Adjust based on target device performance (100-500ms)
// 4. Consider progressive enhancement for older browsers
