import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlogList from "../components/BlogList";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Engineering notes by Naing Aung Zaw on multi-tenant system design, backend architecture, payment flows, and shipping full-stack products.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog — Naing Aung Zaw",
    description:
      "Notes on system design, backend engineering, and full-stack delivery.",
    url: "/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Naing Aung Zaw",
    description:
      "Notes on system design, backend engineering, and full-stack delivery.",
  },
};

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <BlogList />
      </main>
      <Footer />
    </>
  );
}
