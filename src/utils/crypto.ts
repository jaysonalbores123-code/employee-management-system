const PREFIX = 'enc:v1:'
const PASSPHRASE = (import.meta.env.VITE_PHONE_SECRET as string | undefined) || 'ems-demo-phone-secret'

async function getKey() {
  const enc = new TextEncoder()
  const hash = await crypto.subtle.digest('SHA-256', enc.encode(PASSPHRASE))
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

function toBase64(bytes: Uint8Array) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

function fromBase64(b64: string) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function encryptPhone(plain: string): Promise<string> {
  if (!plain) return plain
  if (plain.startsWith(PREFIX)) return plain
  const key = await getKey()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = new TextEncoder().encode(plain)
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)
  const packed = new Uint8Array(iv.length + new Uint8Array(cipher).length)
  packed.set(iv, 0)
  packed.set(new Uint8Array(cipher), iv.length)
  return PREFIX + toBase64(packed)
}

export async function decryptPhone(value: string): Promise<string> {
  if (!value || !value.startsWith(PREFIX)) return value
  try {
    const key = await getKey()
    const packed = fromBase64(value.slice(PREFIX.length))
    const iv = packed.slice(0, 12)
    const data = packed.slice(12)
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
    return new TextDecoder().decode(plain)
  } catch {
    return value
  }
}
