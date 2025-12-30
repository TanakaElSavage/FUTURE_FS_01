import { motion } from "framer-motion";
import { GraduationCap, Calendar, FileText, Images } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EducationDetailModal } from "./EducationDetailModal";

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
  const [selectedEducation, setSelectedEducation] = useState<Education | null>(null);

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

  const getDocumentCount = (edu: Education) => {
    return (edu.certificates?.length || 0) + (edu.transcripts?.length || 0);
  };

  const getPreviewImage = (edu: Education) => {
    const allDocs = [...(edu.certificates || []), ...(edu.transcripts || [])];
    return allDocs.find(url => /\.(jpg|jpeg|png|webp|gif)$/i.test(url));
  };

  if (education.length === 0) return null;

  return (
    <section id="education" className="py-24 relative" aria-label="Education">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title font-display">
            <span className="gradient-text">Education</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-4" />
          <p className="section-subtitle">
            Academic journey and qualifications
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {education.map((edu, index) => {
            const docCount = getDocumentCount(edu);
            const previewImage = getPreviewImage(edu);
            
            return (
              <motion.div
                key={edu.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 card-hover cursor-pointer"
                onClick={() => setSelectedEducation(edu)}
              >
                <div className="flex items-start gap-4">
                  {previewImage ? (
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 relative group">
                      <img 
                        src={previewImage} 
                        alt={edu.school_name}
                        className="w-full h-full object-cover"
                      />
                      {docCount > 1 && (
                        <div className="absolute inset-0 bg-background/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-xs font-medium flex items-center gap-1">
                            <Images className="h-3 w-3" />
                            {docCount}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                  )}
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
                      {docCount > 0 && (
                        <span className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          {docCount} document{docCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    {edu.description && (
                      <p className="text-muted-foreground line-clamp-2">{edu.description}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <EducationDetailModal
        education={selectedEducation}
        isOpen={!!selectedEducation}
        onClose={() => setSelectedEducation(null)}
      />
    </section>
  );
};
