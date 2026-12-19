import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Process from '@/components/Process';
import Work from '@/components/Work';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import PenLayer from '@/components/PenLayer';
import InkEngine from '@/components/InkEngine';

export default function HomePage() {
  return (
    <>
      <Nav fade />
      <main>
        <Hero />
        <About />
        <Process />
        <Work />
        <Contact />
      </main>
      <Footer />
      <PenLayer />
      <InkEngine />
    </>
  );
}
