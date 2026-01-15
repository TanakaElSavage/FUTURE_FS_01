import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Palette, ExternalLink, User, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface GraphicDesign {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  image_urls: string[] | null;
  tools_used: string[] | null;
  client: string | null;
  project_url: string | null;
  featured: boolean | null;
}

export const GraphicDesign = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [designs, setDesigns] = useState<GraphicDesign[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDesign, setSelectedDesign] = useState<GraphicDesign | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const fetchDesigns = async () => {
      const { data } = await supabase
        .from("graphic_designs")
        .select("*")
        .order("sort_order", { ascending: true });

      if (data) {
        setDesigns(data);
        const uniqueCategories = [
          "All",
          ...new Set(data.map((d) => d.category).filter(Boolean) as string[]),
        ];
        setCategories(uniqueCategories);
      }
    };

    fetchDesigns();
  }, []);

  const filteredDesigns = designs.filter(
    (d) => activeCategory === "All" || d.category === activeCategory
  );

  const handleDesignClick = (design: GraphicDesign) => {
    setSelectedDesign(design);
    setCurrentImageIndex(0);
    setModalOpen(true);
  };

  const nextImage = () => {
    if (selectedDesign?.image_urls) {
      setCurrentImageIndex((prev) => (prev + 1) % selectedDesign.image_urls!.length);
    }
  };

  const prevImage = () => {
    if (selectedDesign?.image_urls) {
      setCurrentImageIndex((prev) => (prev - 1 + selectedDesign.image_urls!.length) % selectedDesign.image_urls!.length);
    }
  };

  if (designs.length === 0) {
    return null;
  }

  return (
    <>
      <section id="graphic-design" className="py-24 relative" ref={ref} aria-label="Graphic Design Portfolio">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/20 to-transparent" aria-hidden="true" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="section-title font-display">
              Graphic <span className="gradient-text">Design</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A showcase of my creative work including logos, branding, illustrations, and digital art.
            </p>
          </motion.div>

          {/* Category Filter */}
          {categories.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap justify-center gap-3 mb-12"
            >
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={activeCategory === category ? "default" : "outline"}
                  onClick={() => setActiveCategory(category)}
                  className={
                    activeCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/50 hover:bg-secondary"
                  }
                >
                  {category}
                </Button>
              ))}
            </motion.div>
          )}

          {/* Design Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDesigns.map((design, index) => (
              <motion.div
                key={design.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card overflow-hidden group cursor-pointer"
                onClick={() => handleDesignClick(design)}
              >
                {/* Image Preview */}
                <div className="aspect-[4/3] overflow-hidden bg-secondary relative">
                  {design.image_urls && design.image_urls.length > 0 ? (
                    <img
                      src={design.image_urls[0]}
                      alt={design.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Palette className="w-16 h-16 text-muted-foreground/30" />
                    </div>
                  )}
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                    <span className="text-sm text-primary-foreground/80">Click to view details</span>
                  </div>
                  {/* Image count badge */}
                  {design.image_urls && design.image_urls.length > 1 && (
                    <div className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-foreground">
                      {design.image_urls.length} images
                    </div>
                  )}
                  {design.featured && (
                    <div className="absolute top-3 left-3 bg-primary/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-primary-foreground">
                      Featured
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                      {design.title}
                    </h3>
                    {design.category && (
                      <Badge variant="secondary" className="ml-2 shrink-0">
                        {design.category}
                      </Badge>
                    )}
                  </div>

                  {design.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {design.description}
                    </p>
                  )}

                  {/* Tools Used */}
                  {design.tools_used && design.tools_used.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {design.tools_used.slice(0, 4).map((tool) => (
                        <span
                          key={tool}
                          className="px-2 py-0.5 text-xs rounded-full bg-accent/50 text-accent-foreground"
                        >
                          {tool}
                        </span>
                      ))}
                      {design.tools_used.length > 4 && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-accent/50 text-accent-foreground">
                          +{design.tools_used.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {filteredDesigns.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No designs found in this category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Detail Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedDesign && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                    <Palette className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-display">{selectedDesign.title}</DialogTitle>
                    {selectedDesign.category && (
                      <Badge variant="secondary" className="mt-1">{selectedDesign.category}</Badge>
                    )}
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Image Gallery */}
                {selectedDesign.image_urls && selectedDesign.image_urls.length > 0 && (
                  <div className="relative">
                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-secondary">
                      <img
                        src={selectedDesign.image_urls[currentImageIndex]}
                        alt={`${selectedDesign.title} - Image ${currentImageIndex + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {selectedDesign.image_urls.length > 1 && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                          onClick={prevImage}
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                          onClick={nextImage}
                        >
                          <ChevronRight className="h-5 w-5" />
                        </Button>

                        {/* Image indicators */}
                        <div className="flex justify-center gap-2 mt-3">
                          {selectedDesign.image_urls.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                index === currentImageIndex ? 'bg-primary' : 'bg-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Description */}
                {selectedDesign.description && (
                  <div>
                    <h4 className="font-semibold mb-2">About this design</h4>
                    <p className="text-muted-foreground">{selectedDesign.description}</p>
                  </div>
                )}

                {/* Tools Used */}
                {selectedDesign.tools_used && selectedDesign.tools_used.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Tools Used</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedDesign.tools_used.map((tool) => (
                        <Badge key={tool} variant="outline">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Client */}
                {selectedDesign.client && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Client: {selectedDesign.client}</span>
                  </div>
                )}

                {/* Project URL */}
                {selectedDesign.project_url && (
                  <Button asChild variant="outline" className="w-full">
                    <a href={selectedDesign.project_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Full Project
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
