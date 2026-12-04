// Google sign-in. Only emails on the INVITED list (comma-separated) get in, the same rule as the Streamlit app.
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const invited = () =>
  (process.env.INVITED ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

/** Also invited if the owner added the email on the Invites page (kept in the database by the API). */
async function invitedInApp(email: string) {
  if (!email) return false;
  const res = await fetch(`${process.env.API_URL ?? "http://127.0.0.1:8000"}/api/invites/${encodeURIComponent(email)}`, {
    cache: "no-store", headers: { "X-Tallyable-Key": process.env.TALLYABLE_API_KEY ?? "" },
  }).catch(() => null);
  return !!res?.ok && (await res.json()).invited === true;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/", error: "/" },
  callbacks: {
    signIn: async ({ user }) => {
      const email = (user.email ?? "").toLowerCase();
      return invited().includes(email) || await invitedInApp(email);
    },
  },
});
