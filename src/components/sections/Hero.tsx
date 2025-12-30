import { motion } from "framer-motion";
import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { smoothScrollTo } from "@/lib/smoothScroll";

interface HeroSettings {
  name: string;
  profilePhoto: string;
  github: string;
  linkedin: string;
  email: string;
}

const defaultSettings: HeroSettings = {
  name: "Tanaka Petros Dongo",
  profilePhoto: "",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
  email: "tanaka@example.com",
};

export const Hero = () => {
  const [settings, setSettings] = useState<HeroSettings>(defaultSettings);

  useEffect(() => {
    const fetchSettings = async () => {
      // Fetch about info for name and profile photo
      const { data: aboutData } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'about_info')
        .maybeSingle();
      
      // Fetch contact info for social links
      const { data: contactData } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'contact_info')
        .maybeSingle();

      const newSettings = { ...defaultSettings };
      
      if (aboutData?.value && typeof aboutData.value === 'object' && !Array.isArray(aboutData.value)) {
        const about = aboutData.value as Record<string, string>;
        if (about.name) newSettings.name = about.name;
        if (about.profilePhoto) newSettings.profilePhoto = about.profilePhoto;
      }

      if (contactData?.value && typeof contactData.value === 'object' && !Array.isArray(contactData.value)) {
        const contact = contactData.value as Record<string, string>;
        if (contact.github) newSettings.github = contact.github;
        if (contact.linkedin) newSettings.linkedin = contact.linkedin;
        if (contact.email) newSettings.email = contact.email;
      }

      setSettings(newSettings);
    };
    fetchSettings();
  }, []);

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="min-h-screen relative flex items-center justify-center overflow-hidden"
    >
      {/* Animated Background Grid */}
      <div className="absolute inset-0 tech-grid opacity-30" aria-hidden="true" />
      
      {/* Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-orange/20 rounded-full blur-3xl animate-pulse-glow" aria-hidden="true" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-red/20 rounded-full blur-3xl animate-pulse-glow" aria-hidden="true" style={{ animationDelay: "1s" }} />
      
      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Profile Image */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="w-40 h-40 mx-auto rounded-full gradient-border p-1 glow-box">
              {settings.profilePhoto ? (
                <img 
                  src={settings.profilePhoto} 
                  alt={settings.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-neon-orange/20 to-neon-red/20 flex items-center justify-center overflow-hidden">
                  <span className="font-display text-5xl font-bold gradient-text">
                    {settings.name.split(' ').map(n => n[0]).join('').slice(0, 3)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Name */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-display text-4xl sm:text-5xl md:text-7xl font-bold mb-4"
          >
            <span className="gradient-text">{settings.name}</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-display text-lg sm:text-xl md:text-2xl text-muted-foreground mb-6"
          >
            <span className="text-primary">Innovator</span> •{" "}
            <span className="text-neon-orange">Tech-Builder</span> •{" "}
            <span className="text-neon-yellow">Researcher</span> •{" "}
            <span className="text-neon-red">Contributor</span>
          </motion.p>

          {/* Bio */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto mb-10"
          >
            Passionate about building innovative solutions at the intersection of 
            hardware and software. Dedicated to research, mentorship, and creating 
            technology that makes a difference.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4 justify-center mb-12"
          >
            <Button 
              variant="hero" 
              size="xl" 
              onClick={() => smoothScrollTo('#projects')}
            >
              View Portfolio
            </Button>
            <Button 
              variant="glass" 
              size="xl" 
              onClick={() => smoothScrollTo('#achievements')}
            >
              Explore Achievements
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              onClick={() => smoothScrollTo('#contact')}
            >
              Contact Me
            </Button>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex gap-4 justify-center"
          >
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/20 hover:text-primary" asChild>
              <a href={settings.github} target="_blank" rel="noopener noreferrer">
                <Github className="h-5 w-5" />
              </a>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/20 hover:text-primary" asChild>
              <a href={settings.linkedin} target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-5 w-5" />
              </a>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/20 hover:text-primary" asChild>
              <a href={`mailto:${settings.email}`}>
                <Mail className="h-5 w-5" />
              </a>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.button
        onClick={() => smoothScrollTo('#about')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
      >
        <span className="text-sm">Scroll Down</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ArrowDown className="h-5 w-5" />
        </motion.div>
      </motion.button>
    </section>
  );
};
