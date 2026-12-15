import { redirect } from "next/navigation";

// The AC-water story is now part of "Every wudu waters a tree" (/mosque).
export default function AcPage() {
  redirect("/mosque");
}
