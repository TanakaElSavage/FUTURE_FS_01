import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Code, Cpu, Users, Microscope } from "lucide-react";

const skillCategories = [
  {
    title: "Programming & Tech",
    icon: Code,
    skills: [
      { name: "Python", level: 90 },
      { name: "JavaScript/TypeScript", level: 85 },
      { name: "R Programming", level: 75 },
      { name: "C/C++", level: 70 },
      { name: "SQL", level: 80 },
    ],
  },
  {
    title: "Hardware & Prototyping",
    icon: Cpu,
    skills: [
      { name: "Arduino", level: 88 },
      { name: "Raspberry Pi", level: 85 },
      { name: "Circuit Design", level: 75 },
      { name: "3D Printing", level: 70 },
      { name: "IoT Systems", level: 82 },
    ],
  },
  {
    title: "Research & Analysis",
    icon: Microscope,
    skills: [
      { name: "Data Analysis", level: 85 },
      { name: "Machine Learning", level: 78 },
      { name: "Technical Writing", level: 90 },
      { name: "Statistical Analysis", level: 80 },
      { name: "Research Methods", level: 88 },
    ],
  },
  {
    title: "Leadership & Soft Skills",
    icon: Users,
    skills: [
      { name: "Team Leadership", level: 92 },
      { name: "Public Speaking", level: 88 },
      { name: "Project Management", level: 85 },
      { name: "Mentorship", level: 90 },
      { name: "Problem Solving", level: 95 },
    ],
  },
];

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

  return (
    <section id="skills" className="py-24 relative" ref={ref}>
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

        <div className="grid md:grid-cols-2 gap-8">
          {skillCategories.map((category, categoryIndex) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: categoryIndex * 0.15 }}
              className="glass-card p-6 rounded-2xl card-hover"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center">
                  <category.icon className="h-6 w-6 text-background" />
                </div>
                <h3 className="font-display text-xl font-semibold">
                  {category.title}
                </h3>
              </div>

              {category.skills.map((skill, skillIndex) => (
                <SkillBar
                  key={skill.name}
                  name={skill.name}
                  level={skill.level}
                  delay={categoryIndex * 0.1 + skillIndex * 0.1}
                />
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
