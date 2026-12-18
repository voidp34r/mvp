import * as crypto from 'crypto';

/**
 * Criptografia simetrica para credenciais de integracao em repouso (ADR-005).
 * Usa AES-256-GCM (criptografia autenticada).
 * A chave vem de variavel de ambiente INTEGRATION_ENCRYPTION_KEY (32 bytes base64).
 * Nunca armazena credenciais em texto puro.
 */

export function getEncryptionKey(): Buffer {
  const raw = process.env.INTEGRATION_ENCRYPTION_KEY;
  if (!raw) {
    throw new Error('INTEGRATION_ENCRYPTION_KEY nao definida');
  }
  const key = Buffer.from(raw, 'base64');
  if (key.length !== 32) {
    throw new Error('INTEGRATION_ENCRYPTION_KEY deve ter 32 bytes (base64)');
  }
  return key;
}

export function encryptCredential(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

export function decryptCredential(ciphertextBase64: string): string {
  const key = getEncryptionKey();
  const data = Buffer.from(ciphertextBase64, 'base64');
  const iv = data.subarray(0, 16);
  const authTag = data.subarray(16, 32);
  const encrypted = data.subarray(32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
