import { motion } from "framer-motion";
import { GraduationCap, Calendar, FileText, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Education {
  id: string;
  school_name: string;
  degree: string | null;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  certificates: string[] | null;
  transcripts: string[] | null;
}

export const Education = () => {
  const [education, setEducation] = useState<Education[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('education')
        .select('*')
        .order('sort_order', { ascending: true });
      setEducation(data || []);
    };
    fetchData();
  }, []);

  if (education.length === 0) return null;

  return (
    <section id="education" className="py-20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title">
            <span className="gradient-text">Education</span>
          </h2>
          <p className="section-subtitle">
            Academic journey and qualifications
          </p>
          <div className="neon-line max-w-xs mx-auto" />
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {education.map((edu, index) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 card-hover"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-semibold text-foreground mb-1">
                    {edu.school_name}
                  </h3>
                  {edu.degree && (
                    <p className="text-primary font-medium mb-1">
                      {edu.degree}
                      {edu.field_of_study && ` in ${edu.field_of_study}`}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {edu.start_date} - {edu.end_date || 'Present'}
                    </span>
                  </div>
                  {edu.description && (
                    <p className="text-muted-foreground mb-4">{edu.description}</p>
                  )}
                  
                  {/* Certificates */}
                  {edu.certificates && edu.certificates.length > 0 && (
                    <div className="mb-3">
                      <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Certificates
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {edu.certificates.map((cert, i) => (
                          <a
                            key={i}
                            href={cert}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors text-sm"
                          >
                            {cert.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                              <img src={cert} alt="Certificate" className="w-8 h-8 object-cover rounded" />
                            ) : (
                              <FileText className="h-4 w-4 text-primary" />
                            )}
                            <span className="truncate">Certificate {i + 1}</span>
                            <ExternalLink className="h-3 w-3 ml-auto flex-shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Transcripts */}
                  {edu.transcripts && edu.transcripts.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Transcripts
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {edu.transcripts.map((trans, i) => (
                          <a
                            key={i}
                            href={trans}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors text-sm"
                          >
                            <FileText className="h-4 w-4 text-primary" />
                            Transcript {i + 1}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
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
