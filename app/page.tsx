import Header from "@/components/Header";
import Gallery from "@/components/Gallery";
import Motion from "@/components/Motion";
import { About, Booking, Faq, Footer, Hero, Pricing, Process, Pull, Reviews, Strip, Styles } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Strip />
        <Gallery />
        <Styles />
        <Pull />
        <Process />
        <About />
        <Pricing />
        <Faq />
        <Reviews />
        <Booking />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
