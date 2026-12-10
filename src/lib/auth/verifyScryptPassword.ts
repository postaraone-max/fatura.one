import { scryptSync, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

export function verifyScryptPassword(plainPassword: string, storedHash: string): boolean {
  if (!plainPassword || !storedHash) {
    return false;
  }

  // Handle bcrypt hashes ($2a$, $2b$, $2y$)
  if (storedHash.startsWith("$2")) {
    try {
      return bcrypt.compareSync(plainPassword, storedHash);
    } catch (err) {
      console.error("[auth] bcrypt compare error:", err);
      return false;
    }
  }

  // Handle scrypt hashes formatted as salt:keyHex
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }

  const [salt, keyHex] = parts;
  if (!salt || !keyHex) {
    return false;
  }

  try {
    const expectedKey = Buffer.from(keyHex, "hex");
    const derivedKey = scryptSync(plainPassword, salt, expectedKey.length);
    if (expectedKey.length !== derivedKey.length) {
      return false;
    }
    return timingSafeEqual(expectedKey, derivedKey);
  } catch (err) {
    console.error("[auth] scrypt verify error:", err);
    return false;
  }
}