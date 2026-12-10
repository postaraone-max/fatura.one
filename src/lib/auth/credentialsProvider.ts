import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyScryptPassword } from "./verifyScryptPassword";

export const credentialsProvider = CredentialsProvider({
  name: "Credentials",
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(credentials) {
    const email = credentials?.email?.trim().toLowerCase();
    const password = credentials?.password ?? "";

    if (!email || !password) {
      console.warn("[auth] missing email or password");
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.warn("[auth] user not found:", email);
      return null;
    }

    const storedHash = user.password;
    if (!storedHash) {
      console.warn("[auth] user has empty password column:", email);
      return null;
    }

    const ok = verifyScryptPassword(password, storedHash);
    if (!ok) {
      console.warn("[auth] password mismatch for:", email, "hashPrefix:", storedHash.slice(0, 12));
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name ?? user.email,
    };
  },
});