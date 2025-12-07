import { motion } from "framer-motion";
import { Heart, Calendar, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface VolunteerWork {
  id: string;
  organization: string;
  role: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  impact: string | null;
}

export const Volunteer = () => {
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('volunteer_work')
        .select('*')
        .order('created_at', { ascending: false });
      setVolunteerWork(data || []);
    };
    fetchData();
  }, []);

  if (volunteerWork.length === 0) return null;

  return (
    <section id="volunteer" className="py-20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title">
            <span className="gradient-text">Volunteer Work</span>
          </h2>
          <p className="section-subtitle">
            Giving back to the community and making a difference
          </p>
          <div className="neon-line max-w-xs mx-auto" />
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {volunteerWork.map((work, index) => (
            <motion.div
              key={work.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 card-hover"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-orange/20 to-neon-red/20 flex items-center justify-center flex-shrink-0">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-semibold text-foreground mb-1">
                    {work.organization}
                  </h3>
                  {work.role && (
                    <p className="text-primary font-medium mb-2">{work.role}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {work.start_date} - {work.end_date || 'Present'}
                    </span>
                  </div>
                  {work.description && (
                    <p className="text-muted-foreground mb-3">{work.description}</p>
                  )}
                  {work.impact && (
                    <div className="bg-primary/10 rounded-lg p-3 border border-primary/20">
                      <p className="text-sm text-foreground">
                        <span className="font-semibold text-primary">Impact:</span> {work.impact}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
