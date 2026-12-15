import { redirect } from "next/navigation";

// The mosque story now lives on the one-page home, under its tabs.
export default function MosquePage() {
  redirect("/#numbers");
}
