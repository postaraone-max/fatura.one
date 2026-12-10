import NextAuth, { type NextAuthOptions } from "next-auth";
import { credentialsProvider } from "../../../../src/lib/auth/credentialsProvider";

export const authOptions: NextAuthOptions = {
  providers: [credentialsProvider],
  session: {
    strategy: "jwt",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };