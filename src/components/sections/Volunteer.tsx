import { motion } from "framer-motion";
import { Heart, Calendar, Play, Image as ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface VolunteerWork {
  id: string;
  organization: string;
  role: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  impact: string | null;
  media_urls: string[] | null;
}

export const Volunteer = () => {
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('volunteer_work')
        .select('*')
        .order('sort_order', { ascending: true });
      setVolunteerWork(data || []);
    };
    fetchData();
  }, []);

  if (volunteerWork.length === 0) return null;

  const isVideo = (url: string) => url.match(/\.(mp4|webm|mov)$/i);

  return (
    <section id="volunteer" className="py-24 relative" aria-label="Volunteer work">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            <span className="gradient-text">Volunteer Work</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">
            Giving back to the community and making a difference
          </p>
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
                    <div className="bg-primary/10 rounded-lg p-3 border border-primary/20 mb-4">
                      <p className="text-sm text-foreground">
                        <span className="font-semibold text-primary">Impact:</span> {work.impact}
                      </p>
                    </div>
                  )}
                  
                  {/* Media Gallery */}
                  {work.media_urls && work.media_urls.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
                      {work.media_urls.slice(0, 4).map((url, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedMedia(url)}
                          className="relative aspect-video rounded-lg overflow-hidden group"
                        >
                          {isVideo(url) ? (
                            <>
                              <video src={url} className="w-full h-full object-cover" muted />
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                <Play className="h-6 w-6 text-white" />
                              </div>
                            </>
                          ) : (
                            <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          )}
                          {i === 3 && work.media_urls && work.media_urls.length > 4 && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <span className="text-white font-semibold">+{work.media_urls.length - 4}</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Media Lightbox */}
      <Dialog open={!!selectedMedia} onOpenChange={() => setSelectedMedia(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          {selectedMedia && (
            isVideo(selectedMedia) ? (
              <video src={selectedMedia} controls autoPlay className="w-full max-h-[80vh]" />
            ) : (
              <img src={selectedMedia} alt="" className="w-full max-h-[80vh] object-contain" />
            )
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
