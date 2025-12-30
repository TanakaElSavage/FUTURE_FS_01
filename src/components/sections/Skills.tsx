import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Code, Cpu, Users, Microscope, MoreHorizontal } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Skill {
  id: string;
  name: string;
  level: number | null;
  category: string | null;
}

interface SkillCategory {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  skills: Skill[];
}

const SKILL_CATEGORIES = [
  { name: "Programming & Tech", icon: Code, order: 1 },
  { name: "Hardware & Prototyping", icon: Cpu, order: 2 },
  { name: "Research & Analysis", icon: Microscope, order: 3 },
  { name: "Leadership & Soft Skills", icon: Users, order: 4 },
  { name: "Others", icon: MoreHorizontal, order: 5 },
];

const categoryConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; order: number }> = 
  Object.fromEntries(SKILL_CATEGORIES.map(c => [c.name, { icon: c.icon, order: c.order }]));

const SkillBar = ({ name, level, delay }: { name: string; level: number; delay: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="mb-4">
      <div className="flex justify-between mb-2">
        <span className="text-sm font-medium">{name}</span>
        <span className="text-sm text-primary">{level}%</span>
      </div>
      <div className="skill-bar">
        <motion.div
          className="skill-bar-fill"
          initial={{ width: 0 }}
          animate={isInView ? { width: `${level}%` } : { width: 0 }}
          transition={{ duration: 1, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

export const Skills = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);

  useEffect(() => {
    const fetchSkills = async () => {
      const { data } = await supabase
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true });

      if (data && data.length > 0) {
        // Group skills by category
        const grouped = data.reduce<Record<string, Skill[]>>((acc, skill) => {
          // Normalize category name
          let category = skill.category || "Others";
          
          // Map common variations to standard names
          const categoryLower = category.toLowerCase();
          if (categoryLower.includes('programming') || categoryLower.includes('tech')) {
            category = "Programming & Tech";
          } else if (categoryLower.includes('hardware') || categoryLower.includes('prototyping')) {
            category = "Hardware & Prototyping";
          } else if (categoryLower.includes('research') || categoryLower.includes('analysis')) {
            category = "Research & Analysis";
          } else if (categoryLower.includes('leadership') || categoryLower.includes('soft')) {
            category = "Leadership & Soft Skills";
          } else if (!categoryConfig[category]) {
            category = "Others";
          }
          
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(skill);
          return acc;
        }, {});

        // Convert to array and sort by predefined order
        const categories: SkillCategory[] = Object.entries(grouped)
          .map(([title, skills]) => ({
            title,
            icon: categoryConfig[title]?.icon || MoreHorizontal,
            skills,
          }))
          .sort((a, b) => {
            const orderA = categoryConfig[a.title]?.order || 999;
            const orderB = categoryConfig[b.title]?.order || 999;
            return orderA - orderB;
          });

        setSkillCategories(categories);
      }
    };
    fetchSkills();
  }, []);

  return (
    <section id="skills" className="py-24 relative" ref={ref} aria-label="Skills">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            My <span className="gradient-text">Skills</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">Technologies and abilities I've mastered</p>
        </motion.div>

        {skillCategories.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-8">
            {skillCategories.map((category, categoryIndex) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: categoryIndex * 0.15 }}
                className="glass-card p-6 rounded-2xl card-hover"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                    <category.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {category.title}
                  </h3>
                </div>

                {category.skills.map((skill, skillIndex) => (
                  <SkillBar
                    key={skill.id}
                    name={skill.name}
                    level={skill.level || 0}
                    delay={categoryIndex * 0.1 + skillIndex * 0.1}
                  />
                ))}
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center py-12"
          >
            <Code className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">No skills added yet.</p>
          </motion.div>
        )}
      </div>
    </section>
  );
};