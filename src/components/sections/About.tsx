import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { MapPin, Globe, Heart, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface AboutSettings {
  name: string;
  title: string;
  bio1: string;
  bio2: string;
  profileLocation: string;
  profilePhoto: string;
}

interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string | null;
  sort_order: number | null;
}

interface Language {
  id: string;
  name: string;
  fluency_level: string;
  sort_order: number | null;
}

interface Interest {
  id: string;
  name: string;
  sort_order: number | null;
}

const defaultSettings: AboutSettings = {
  name: "Tanaka Petros Dongo",
  title: "Technologist & Innovator",
  bio1: "I'm Tanaka Petros Dongo, a passionate technologist and innovator dedicated to pushing the boundaries of what's possible. My journey spans across hardware prototyping, software development, and cutting-edge research.",
  bio2: "With a strong foundation in engineering and a creative mindset, I build solutions that bridge the gap between complex technology and real-world applications. I believe in the power of community, collaboration, and continuous learning.",
  profileLocation: "Global Citizen",
  profilePhoto: "",
};

const defaultTimeline: TimelineEvent[] = [
  { id: '1', year: "2018", title: "Started Programming Journey", description: "Began learning Python and web development", sort_order: 0 },
  { id: '2', year: "2019", title: "First Hardware Project", description: "Built my first Arduino-based automation system", sort_order: 1 },
  { id: '3', year: "2020", title: "Research Initiation", description: "Started contributing to academic research projects", sort_order: 2 },
  { id: '4', year: "2021", title: "Leadership Roles", description: "Led multiple tech teams and community initiatives", sort_order: 3 },
  { id: '5', year: "2022", title: "Major Project Launch", description: "Launched first startup prototype and won hackathons", sort_order: 4 },
  { id: '6', year: "2023", title: "Expanding Impact", description: "Mentoring others and expanding research collaborations", sort_order: 5 },
];

const fluencyColors: Record<string, string> = {
  'Native': 'bg-primary/20 text-primary',
  'Fluent': 'bg-green-500/20 text-green-400',
  'Intermediate': 'bg-yellow-500/20 text-yellow-400',
  'Basic': 'bg-muted text-muted-foreground',
};

export const About = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [settings, setSettings] = useState<AboutSettings>(defaultSettings);
  const [timeline, setTimeline] = useState<TimelineEvent[]>(defaultTimeline);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch about settings
      const { data: aboutData } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'about_info')
        .maybeSingle();
      
      if (aboutData?.value && typeof aboutData.value === 'object' && !Array.isArray(aboutData.value)) {
        setSettings({ ...defaultSettings, ...(aboutData.value as unknown as AboutSettings) });
      }

      // Fetch timeline events
      const { data: timelineData } = await supabase
        .from('timeline_events')
        .select('*')
        .order('sort_order', { ascending: true });
      
      if (timelineData && timelineData.length > 0) {
        setTimeline(timelineData);
      }

      // Fetch languages
      const { data: languagesData } = await supabase
        .from('languages')
        .select('*')
        .order('sort_order', { ascending: true });
      
      if (languagesData) {
        setLanguages(languagesData);
      }

      // Fetch interests
      const { data: interestsData } = await supabase
        .from('interests')
        .select('*')
        .order('sort_order', { ascending: true });
      
      if (interestsData) {
        setInterests(interestsData);
      }
    };
    fetchData();
  }, []);

  return (
    <section id="about" className="py-24 relative" ref={ref}>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            About <span className="gradient-text">Me</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">Get to know the person behind the code</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Bio Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="glass-card p-8 rounded-2xl">
              <h3 className="font-display text-2xl font-semibold mb-4 gradient-text">
                Who I Am
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                {settings.bio1}
              </p>
              <p className="text-muted-foreground leading-relaxed mb-8">
                {settings.bio2}
              </p>

              {/* Profile Info */}
              <div className="grid gap-4 mb-8">
                {/* Location */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.3 }}
                  className="flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{settings.profileLocation}</p>
                  </div>
                </motion.div>

                {/* Languages with Fluency */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.4 }}
                  className="flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-2">Languages</p>
                    {languages.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {languages.map((lang) => (
                          <span
                            key={lang.id}
                            className={`px-3 py-1 rounded-full text-sm font-medium ${fluencyColors[lang.fluency_level] || fluencyColors['Basic']}`}
                          >
                            {lang.name}
                            <span className="ml-1 opacity-70 text-xs">({lang.fluency_level})</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="font-medium">English, Shona, French</p>
                    )}
                  </div>
                </motion.div>

                {/* Interests */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.5 }}
                  className="flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-2">Interests</p>
                    {interests.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {interests.map((interest) => (
                          <span
                            key={interest.id}
                            className="px-3 py-1 rounded-full text-sm font-medium bg-secondary text-foreground"
                          >
                            {interest.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="font-medium">AI, IoT, Robotics, Research</p>
                    )}
                  </div>
                </motion.div>
              </div>

              <Button variant="glow" className="w-full sm:w-auto">
                <Download className="h-4 w-4 mr-2" />
                Download CV
              </Button>
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h3 className="font-display text-2xl font-semibold mb-8 gradient-text">
              My Journey
            </h3>
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-neon-cyan via-neon-purple to-neon-blue" />

              {timeline.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="relative pl-12 pb-8 last:pb-0"
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-0 w-8 h-8 rounded-full gradient-border flex items-center justify-center bg-background">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                  </div>

                  <div className="glass-card p-4 rounded-xl card-hover">
                    <span className="text-primary font-display font-semibold">
                      {item.year}
                    </span>
                    <h4 className="font-semibold mt-1">{item.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
