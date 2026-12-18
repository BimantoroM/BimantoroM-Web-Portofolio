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
        <HousePriceDemo />
        <About />
        <Skills />
        <Contact />
      </main>
    </>
  );
}