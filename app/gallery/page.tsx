import type { Metadata } from "next";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import GalleryPage from "@/components/GalleryPage";
import { Footer } from "@/components/Sections";

export const metadata: Metadata = {
  title: "Gallery | Scotty Tattoo Studio",
  description: "Custom tattoos by Scotty in Benin City: black & grey realism, fine line, lettering & script and cover-ups. Every piece drawn by hand.",
  alternates: { canonical: "/gallery/" },
};

export default function Gallery() {
  return (
    <>
      <Header />
      <main>
        <GalleryPage />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
