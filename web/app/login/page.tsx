// Sign-in lives on the first screen. This catches people who type /login.
import { redirect } from "next/navigation";

export default function Login() {
  redirect("/");
}
