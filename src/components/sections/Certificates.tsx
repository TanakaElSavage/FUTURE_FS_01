import { motion } from "framer-motion";
import { Award, Calendar, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Certificate {
  id: string;
  title: string;
  issuing_organization: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
}

export const Certificates = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true });
      setCertificates(data || []);
    };
    fetchData();
  }, []);

  if (certificates.length === 0) return null;

  return (
    <section id="certificates" className="py-20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="section-title">
            <span className="gradient-text">Certifications</span>
          </h2>
          <p className="section-subtitle">
            Professional certifications and online courses
          </p>
          <div className="neon-line max-w-xs mx-auto" />
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {certificates.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card overflow-hidden card-hover group"
            >
              {/* Certificate Image */}
              {cert.image_url ? (
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                </div>
              ) : (
                <div className="h-24 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <Award className="h-12 w-12 text-primary/50" />
                </div>
              )}
              
              <div className="p-5">
                <h3 className="font-display text-lg font-semibold text-foreground mb-1 line-clamp-2">
                  {cert.title}
                </h3>
                <p className="text-primary font-medium text-sm mb-2">
                  {cert.issuing_organization}
                </p>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  <Calendar className="h-3 w-3" />
                  <span>
                    Issued {cert.issue_date}
                    {cert.expiry_date && ` • Expires ${cert.expiry_date}`}
                  </span>
                </div>

                {cert.credential_id && (
                  <p className="text-xs text-muted-foreground mb-3">
                    ID: {cert.credential_id}
                  </p>
                )}

                {cert.credential_url && (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                  >
                    View Credential
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
