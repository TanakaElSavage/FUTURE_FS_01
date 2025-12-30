import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Trophy, Award, Medal, Star, Target, Zap, Images } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AchievementDetailModal } from "./AchievementDetailModal";

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  icon: string | null;
  image_url: string | null;
  image_urls: string[] | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  trophy: Trophy,
  award: Award,
  medal: Medal,
  star: Star,
  target: Target,
  zap: Zap,
};

const colorMap: Record<string, string> = {
  trophy: "from-yellow-400 to-orange-500",
  award: "from-neon-cyan to-neon-blue",
  medal: "from-green-400 to-emerald-500",
  star: "from-neon-purple to-pink-500",
  target: "from-blue-400 to-indigo-500",
  zap: "from-amber-400 to-red-500",
};

export const Achievements = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const fetchAchievements = async () => {
      const { data } = await supabase
        .from('achievements')
        .select('*')
        .order('sort_order', { ascending: true });
      
      if (data) {
        setAchievements(data);
      }
    };
    fetchAchievements();
  }, []);

  const getIcon = (iconName: string | null) => {
    const name = (iconName || 'trophy').toLowerCase();
    return iconMap[name] || Trophy;
  };

  const getColor = (iconName: string | null) => {
    const name = (iconName || 'trophy').toLowerCase();
    return colorMap[name] || colorMap.trophy;
  };

  const handleAchievementClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setModalOpen(true);
  };

  const getImageCount = (achievement: Achievement) => {
    return (achievement.image_urls || []).length;
  };

  return (
    <>
      <section id="achievements" className="py-24 relative" ref={ref} aria-label="Achievements and awards">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="section-title font-display">
              <span className="gradient-text">Achievements</span> & Awards
            </h2>
            <div className="neon-line max-w-xs mx-auto mb-4" />
            <p className="section-subtitle">Milestones and recognition along my journey</p>
          </motion.div>

          {achievements.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement, index) => {
                const IconComponent = getIcon(achievement.icon);
                const color = getColor(achievement.icon);
                const imageCount = getImageCount(achievement);
                const previewImage = achievement.image_urls?.[0];
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    onClick={() => handleAchievementClick(achievement)}
                    className="glass-card rounded-2xl card-hover group relative overflow-hidden cursor-pointer"
                  >
                    {/* Preview Image - Full fit */}
                    {previewImage && (
                      <div className="aspect-video bg-secondary/50 overflow-hidden">
                        <img
                          src={previewImage}
                          alt={achievement.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    {/* Background Glow */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none`} />
                    
                    <div className="p-6">
                      {/* Icon & Image count badge */}
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className="h-7 w-7 text-white" />
                        </div>
                        {imageCount > 1 && (
                          <div className="flex items-center gap-1 text-muted-foreground text-sm bg-secondary/80 px-2 py-1 rounded-lg">
                            <Images className="h-4 w-4" />
                            <span>{imageCount}</span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="relative z-10">
                        {achievement.date && (
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded">
                              {achievement.date}
                            </span>
                          </div>
                        )}
                        <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                          {achievement.title}
                        </h3>
                        {achievement.description && (
                          <p className="text-muted-foreground text-sm line-clamp-2">
                            {achievement.description}
                          </p>
                        )}
                      </div>

                      {/* Click hint */}
                      <div className="mt-4 text-xs text-primary/70 group-hover:text-primary transition-colors">
                        Click to view details →
                      </div>
                    </div>

                    {/* Decorative Corner */}
                    <div className="absolute top-0 right-0 w-20 h-20 overflow-hidden pointer-events-none">
                      <div className={`absolute -top-10 -right-10 w-20 h-20 bg-gradient-to-br ${color} opacity-20 rotate-45`} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="text-center py-12"
            >
              <Trophy className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No achievements added yet.</p>
            </motion.div>
          )}
        </div>
      </section>

      <AchievementDetailModal
        achievement={selectedAchievement}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </>
  );
};
