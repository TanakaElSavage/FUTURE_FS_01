import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { ExternalLink, Github, Folder, Users, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ProjectDetailModal } from "./ProjectDetailModal";

interface Collaborator {
  name: string;
  role?: string;
  link?: string;
}

interface Project {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  tech_stack: string[] | null;
  image_url: string | null;
  image_urls: string[] | null;
  github_url: string | null;
  live_url: string | null;
  collaborators: Collaborator[] | null;
}

export const Projects = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeCategory, setActiveCategory] = useState("All");
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true });

      if (data) {
        const mappedData = data.map((p) => ({
          ...p,
          collaborators: (p.collaborators as unknown as Collaborator[]) || [],
        }));
        setProjects(mappedData);

        const uniqueCategories = [
          "All",
          ...new Set(data.map((p) => p.category).filter(Boolean) as string[]),
        ];
        setCategories(uniqueCategories);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setModalOpen(true);
  };

  const getImageCount = (project: Project) => {
    return (project.image_urls || []).length;
  };

  const showEmptyState = projects.length === 0;

  return (
    <>
      <section id="projects" className="py-24 relative" ref={ref} aria-label="Projects">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent" aria-hidden="true" />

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

          {!showEmptyState && (
            <>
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
            {filteredProjects.map((project, index) => {
              const imageCount = getImageCount(project);
              const previewImage = project.image_urls?.[0] || project.image_url;
              
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  onClick={() => handleProjectClick(project)}
                  className="glass-card rounded-2xl overflow-hidden group hover:shadow-2xl hover:shadow-primary/20 transition-all duration-500 hover:border-primary/50 cursor-pointer"
                >
                  {/* Project Image */}
                  <div className="h-48 bg-gradient-to-br from-secondary to-background flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 tech-grid opacity-30 group-hover:opacity-50 transition-opacity duration-500" />
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt={project.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Folder className="h-16 w-16 text-muted-foreground relative z-10 transition-all duration-500 group-hover:scale-125 group-hover:text-primary" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-500" />
                    
                    {/* Image count badge */}
                    {imageCount > 1 && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 text-white text-xs bg-black/60 px-2 py-1 rounded-lg">
                        <Images className="h-3 w-3" />
                        <span>{imageCount}</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                        {project.category || "Project"}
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
                    {project.tech_stack && project.tech_stack.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.tech_stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.tech_stack.length > 3 && (
                          <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                            +{project.tech_stack.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Collaborators indicator */}
                    {project.collaborators && project.collaborators.length > 0 && (
                      <div className="flex items-center gap-2 mb-4 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span className="text-xs">{project.collaborators.length} collaborator(s)</span>
                      </div>
                    )}

                    {/* Links */}
                    <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                      {project.github_url && (
                        <Button variant="ghost" size="sm" asChild className="flex-1">
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Github className="h-4 w-4 mr-2" />
                            Code
                          </a>
                        </Button>
                      )}
                      {project.live_url && (
                        <Button variant="glow" size="sm" asChild className="flex-1">
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Demo
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

              {filteredProjects.length === 0 && (
                <div className="text-center text-muted-foreground py-12">
                  No projects found in this category.
                </div>
              )}
            </>
          )}

          {showEmptyState && (
            <div className="text-center text-muted-foreground py-12">
              No projects available yet.
            </div>
          )}
        </div>
      </section>

      <ProjectDetailModal
        project={selectedProject}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  );
};
