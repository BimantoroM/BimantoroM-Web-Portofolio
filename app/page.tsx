import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import HousePriceDemo from "@/components/HousePriceDemo";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <section className="mx-auto max-w-5xl px-4 py-12">
          <HousePriceDemo />
        </section>
        <About />
        <Skills />
        <Contact />
      </main>
    </>
  );
}