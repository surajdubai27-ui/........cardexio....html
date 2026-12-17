import type { Metadata } from "next";
import { CourseBrowser } from "@/components/CourseBrowser";
import { PageHeaderServer } from "@/components/PageHeaderServer";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <>
      <PageHeaderServer title="Courses" subtitle="Everything published in CARDEXIO — live from the shared database." />
      <CourseBrowser />
    </>
  );
}
