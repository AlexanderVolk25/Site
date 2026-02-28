import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import axios from 'axios';

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
          const res = await axios.post(`${apiUrl}/api/auth/login`, {
            email: credentials?.email,
            password: credentials?.password,
          });
          if (res.data.token) {
            return { id: res.data.user.id, name: res.data.user.username, email: res.data.user.email, token: res.data.token };
          }
        } catch (err) {}
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.accessToken = (user as any).token;
      return token;
    },
    async session({ session, token }) {
      (session as any).accessToken = token.accessToken;
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'insecure-default-change-in-production',
});

export { handler as GET, handler as POST };
