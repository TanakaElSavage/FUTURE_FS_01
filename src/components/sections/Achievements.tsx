import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Trophy, Award, Medal, Star, Target, Zap } from "lucide-react";

const achievements = [
  {
    icon: Trophy,
    title: "Hackathon Champion",
    description: "1st Place at National Innovation Challenge 2023",
    year: "2023",
    color: "from-yellow-400 to-orange-500",
  },
  {
    icon: Award,
    title: "Research Excellence Award",
    description: "Published paper on AI applications in healthcare",
    year: "2023",
    color: "from-neon-cyan to-neon-blue",
  },
  {
    icon: Medal,
    title: "STEM Ambassador",
    description: "Recognized for outstanding contribution to STEM education",
    year: "2022",
    color: "from-green-400 to-emerald-500",
  },
  {
    icon: Star,
    title: "Dean's List",
    description: "Academic excellence recognition for multiple semesters",
    year: "2022",
    color: "from-neon-purple to-pink-500",
  },
  {
    icon: Target,
    title: "Community Impact Award",
    description: "For leading tech education initiatives in local schools",
    year: "2021",
    color: "from-blue-400 to-indigo-500",
  },
  {
    icon: Zap,
    title: "Innovation Grant Recipient",
    description: "Secured funding for IoT agricultural solution",
    year: "2021",
    color: "from-amber-400 to-red-500",
  },
];

export const Achievements = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-card p-6 rounded-2xl card-hover group relative overflow-hidden"
            >
              {/* Background Glow */}
              <div className={`absolute inset-0 bg-gradient-to-br ${achievement.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              
              {/* Icon */}
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${achievement.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <achievement.icon className="h-8 w-8 text-background" />
              </div>

              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded">
                    {achievement.year}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                  {achievement.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {achievement.description}
                </p>
              </div>

              {/* Decorative Corner */}
              <div className="absolute top-0 right-0 w-20 h-20 overflow-hidden">
                <div className={`absolute -top-10 -right-10 w-20 h-20 bg-gradient-to-br ${achievement.color} opacity-20 rotate-45`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-16 glass-card p-8 rounded-2xl"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "15+", label: "Projects Completed" },
              { value: "6+", label: "Awards Won" },
              { value: "3+", label: "Research Papers" },
              { value: "100+", label: "Students Mentored" },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                className="text-center"
              >
                <div className="font-display text-3xl md:text-4xl font-bold gradient-text glow-text mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
