import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ExternalLink, Github, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const categories = ["All", "Hardware", "Software", "Research", "Startups"];

const projects = [
  {
    title: "Smart Agriculture IoT System",
    description: "Automated irrigation and monitoring system using Arduino and sensors for precision farming.",
    category: "Hardware",
    tech: ["Arduino", "Python", "React", "MQTT"],
    image: "🌱",
    github: "#",
    demo: "#",
  },
  {
    title: "AI Health Diagnostics",
    description: "Machine learning model for early disease detection using medical imaging analysis.",
    category: "Research",
    tech: ["Python", "TensorFlow", "OpenCV", "Flask"],
    image: "🏥",
    github: "#",
    demo: "#",
  },
  {
    title: "EduTech Platform",
    description: "Interactive learning platform connecting students with mentors across Africa.",
    category: "Startups",
    tech: ["React", "Node.js", "MongoDB", "WebRTC"],
    image: "📚",
    github: "#",
    demo: "#",
  },
  {
    title: "Robotic Arm Controller",
    description: "Precision robotic arm with gesture control for manufacturing applications.",
    category: "Hardware",
    tech: ["Arduino", "C++", "ROS", "Python"],
    image: "🤖",
    github: "#",
    demo: "#",
  },
  {
    title: "Climate Data Analyzer",
    description: "Research tool for analyzing climate patterns and predicting weather anomalies.",
    category: "Research",
    tech: ["R", "Python", "D3.js", "PostgreSQL"],
    image: "🌍",
    github: "#",
    demo: "#",
  },
  {
    title: "Inventory Management SaaS",
    description: "Cloud-based inventory system for small businesses with real-time tracking.",
    category: "Software",
    tech: ["TypeScript", "Next.js", "Prisma", "AWS"],
    image: "📦",
    github: "#",
    demo: "#",
  },
];

export const Projects = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProjects = projects.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  return (
    <section id="projects" className="py-24 relative" ref={ref}>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            My <span className="gradient-text">Projects</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">Explore my work and innovations</p>
        </motion.div>

        {/* Filter Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-wrap justify-center gap-3 mb-12"
        >
          {categories.map((category) => (
            <Button
              key={category}
              variant={activeCategory === category ? "glow" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category)}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </motion.div>

        {/* Projects Grid */}
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.title}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="glass-card rounded-2xl overflow-hidden card-hover group"
            >
              {/* Project Image/Icon */}
              <div className="h-48 bg-gradient-to-br from-secondary to-background flex items-center justify-center text-6xl relative overflow-hidden">
                <div className="absolute inset-0 tech-grid opacity-30" />
                <span className="relative z-10 group-hover:scale-110 transition-transform duration-300">
                  {project.image}
                </span>
                <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {project.category}
                  </span>
                  <Folder className="h-5 w-5 text-muted-foreground" />
                </div>

                <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                  {project.title}
                </h3>

                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {project.description}
                </p>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Links */}
                <div className="flex gap-3">
                  <Button variant="ghost" size="sm" asChild className="flex-1">
                    <a href={project.github} target="_blank" rel="noopener noreferrer">
                      <Github className="h-4 w-4 mr-2" />
                      Code
                    </a>
                  </Button>
                  <Button variant="glow" size="sm" asChild className="flex-1">
                    <a href={project.demo} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Demo
                    </a>
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
