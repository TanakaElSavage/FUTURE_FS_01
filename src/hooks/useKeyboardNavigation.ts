import { useEffect, useCallback } from "react";
import { smoothScrollTo } from "@/lib/smoothScroll";

const sectionIds = [
  "home",
  "about",
  "skills",
  "education",
  "experience",
  "projects",
  "volunteer",
  "certificates",
  "achievements",
  "goals",
  "blog",
  "contact",
];

export const useKeyboardNavigation = () => {
  const getCurrentSectionIndex = useCallback(() => {
    const scrollPosition = window.scrollY + window.innerHeight / 3;
    
    for (let i = sectionIds.length - 1; i >= 0; i--) {
      const section = document.getElementById(sectionIds[i]);
      if (section && section.offsetTop <= scrollPosition) {
        return i;
      }
    }
    return 0;
  }, []);

  const navigateToSection = useCallback((direction: "up" | "down") => {
    const currentIndex = getCurrentSectionIndex();
    let targetIndex: number;

    if (direction === "down") {
      targetIndex = Math.min(currentIndex + 1, sectionIds.length - 1);
    } else {
      targetIndex = Math.max(currentIndex - 1, 0);
    }

    const targetId = `#${sectionIds[targetIndex]}`;
    smoothScrollTo(targetId);
  }, [getCurrentSectionIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't navigate if user is typing in an input or textarea
      const activeElement = document.activeElement;
      const isInputActive = 
        activeElement?.tagName === "INPUT" || 
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.getAttribute("contenteditable") === "true";

      if (isInputActive) return;

      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          e.preventDefault();
          navigateToSection("down");
          break;
        case "ArrowUp":
        case "PageUp":
          e.preventDefault();
          navigateToSection("up");
          break;
        case "Home":
          e.preventDefault();
          smoothScrollTo("#home");
          break;
        case "End":
          e.preventDefault();
          smoothScrollTo("#contact");
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigateToSection]);
};
