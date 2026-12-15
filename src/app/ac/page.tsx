import { redirect } from "next/navigation";

// The AC-water story is now part of "Free water at the mosque".
export default function AcPage() {
  redirect("/mosque");
}
