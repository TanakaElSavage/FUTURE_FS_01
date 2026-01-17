import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { GraphicDesign } from "@/components/sections/GraphicDesign";
import { Resume } from "@/components/sections/Resume";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Certificates } from "@/components/sections/Certificates";
import { Volunteer } from "@/components/sections/Volunteer";
import { Achievements } from "@/components/sections/Achievements";
import { Goals } from "@/components/sections/Goals";
import { Blog } from "@/components/sections/Blog";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/layout/BackToTop";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SkipToContent } from "@/components/layout/SkipToContent";
import { SEOHead } from "@/components/seo/SEOHead";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";

const Index = () => {
  useKeyboardNavigation();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Check localStorage for theme preference
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setIsDark(savedTheme === "dark");
    }
  }, []);

  useEffect(() => {
    // Apply theme to document
    if (isDark) {
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead />
      <SkipToContent />
      <ScrollProgress aria-hidden="true" />
      <Navbar isDark={isDark} toggleTheme={toggleTheme} />
      <main id="main-content" role="main" aria-label="Main content">
        <Hero />
        <About />
        <Resume />
        <Skills />
        <Education />
        <Experience />
        <Projects />
        <GraphicDesign />
        <Volunteer />
        <Certificates />
        <Achievements />
        <Goals />
        <Blog />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
};

export default Index;
