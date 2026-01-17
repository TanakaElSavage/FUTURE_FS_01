import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface SEOData {
  name: string;
  title: string;
  description: string;
  image: string;
  url: string;
  email: string;
  location: string;
  jobTitle: string;
  skills: string[];
}

export const SEOHead = () => {
  const [seoData, setSeoData] = useState<SEOData>({
    name: "Tanaka Petros Dongo",
    title: "Tanaka Petros Dongo | Innovator • Tech-Builder • Researcher",
    description: "Personal portfolio of Tanaka Petros Dongo - Innovator, Tech-Builder, Researcher, and Contributor. Explore my projects, achievements, and journey in technology.",
    image: "https://tanakadongo.lovable.app/og-image.png",
    url: "https://tanakadongo.lovable.app",
    email: "contact@example.com",
    location: "Available Globally",
    jobTitle: "Software Developer",
    skills: ["React", "TypeScript", "Node.js", "Python"]
  });

  useEffect(() => {
    const fetchSEOData = async () => {
      try {
        // Fetch about info for personal details
        const { data: aboutData } = await supabase.rpc('get_public_about_info');
        
        // Fetch contact info
        const { data: contactData } = await supabase.rpc('get_public_contact_info');
        
        // Fetch skills for structured data
        const { data: skillsData } = await supabase
          .from('skills')
          .select('name')
          .limit(10);

        if (aboutData || contactData || skillsData) {
          setSeoData(prev => ({
            ...prev,
            ...(aboutData && typeof aboutData === 'object' ? {
              name: (aboutData as any).name || prev.name,
              jobTitle: (aboutData as any).title || prev.jobTitle,
            } : {}),
            ...(contactData && typeof contactData === 'object' ? {
              email: (contactData as any).email || prev.email,
              location: (contactData as any).location || prev.location,
            } : {}),
            skills: skillsData?.map(s => s.name) || prev.skills,
          }));
        }
      } catch (error) {
        console.error("Error fetching SEO data:", error);
      }
    };

    fetchSEOData();
  }, []);

  useEffect(() => {
    // Create JSON-LD structured data
    const personSchema = {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": seoData.name,
      "url": seoData.url,
      "email": seoData.email,
      "jobTitle": seoData.jobTitle,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": seoData.location
      },
      "knowsAbout": seoData.skills,
      "sameAs": []
    };

    const websiteSchema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": seoData.name + " Portfolio",
      "url": seoData.url,
      "description": seoData.description,
      "author": {
        "@type": "Person",
        "name": seoData.name
      }
    };

    const portfolioSchema = {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "mainEntity": {
        "@type": "Person",
        "name": seoData.name,
        "jobTitle": seoData.jobTitle,
        "description": seoData.description,
        "knowsAbout": seoData.skills
      }
    };

    // Remove existing JSON-LD scripts
    const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
    existingScripts.forEach(script => script.remove());

    // Add new JSON-LD scripts
    const schemas = [personSchema, websiteSchema, portfolioSchema];
    schemas.forEach(schema => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    // Update meta tags dynamically
    const updateMetaTag = (selector: string, content: string) => {
      const element = document.querySelector(selector);
      if (element) {
        element.setAttribute('content', content);
      }
    };

    updateMetaTag('meta[name="description"]', seoData.description);
    updateMetaTag('meta[property="og:description"]', seoData.description);
    updateMetaTag('meta[property="og:image"]', seoData.image);
    updateMetaTag('meta[name="twitter:description"]', seoData.description);
    updateMetaTag('meta[name="twitter:image"]', seoData.image);

    return () => {
      // Cleanup on unmount
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      scripts.forEach(script => script.remove());
    };
  }, [seoData]);

  return null; // This component only manages side effects
};
