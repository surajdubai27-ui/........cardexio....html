import type { Metadata } from "next";
import { CourseBrowser } from "@/components/CourseBrowser";
import { PageHeaderServer } from "@/components/PageHeaderServer";

export const metadata: Metadata = { title: "Search courses" };

export default function SearchPage() {
  return (
    <>
      <PageHeaderServer title="Search" subtitle="Find a course by title, description or category." />
      <CourseBrowser autoFocus />
    </>
  );
}
