import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Trophy, Award, Medal, Star, Target, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  icon: string | null;
  image_url: string | null;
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

  useEffect(() => {
    const fetchAchievements = async () => {
      const { data } = await supabase
        .from('achievements')
        .select('*')
        .order('created_at', { ascending: false });
      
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

  return (
    <section id="achievements" className="py-24 relative" ref={ref}>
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
              
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="glass-card p-6 rounded-2xl card-hover group relative overflow-hidden"
                >
                  {/* Background Glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                  
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="h-8 w-8 text-white" />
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
                      <p className="text-muted-foreground text-sm">
                        {achievement.description}
                      </p>
                    )}
                  </div>

                  {/* Decorative Corner */}
                  <div className="absolute top-0 right-0 w-20 h-20 overflow-hidden">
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
  );
};