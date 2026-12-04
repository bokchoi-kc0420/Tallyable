// Google sign-in. Only emails on the INVITED list (comma-separated) get in, the same rule as the Streamlit app.
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const invited = () =>
  (process.env.INVITED ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/", error: "/" },
  callbacks: {
    signIn: ({ user }) => invited().includes((user.email ?? "").toLowerCase()),
  },
});
