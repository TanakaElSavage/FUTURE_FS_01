import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, Calendar, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

interface Certificate {
  id: string;
  title: string;
  issuing_organization: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  image_urls: string[] | null;
}

interface CertificateDetailModalProps {
  certificate: Certificate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CertificateDetailModal = ({ certificate, open, onOpenChange }: CertificateDetailModalProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!certificate) return null;

  const allImages = (certificate.image_urls || []).filter(Boolean);

  const handleOpenChange = (open: boolean) => {
    if (open) setCurrentImageIndex(0);
    onOpenChange(open);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl font-display">{certificate.title}</DialogTitle>
              <p className="text-primary font-medium text-sm">{certificate.issuing_organization}</p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Image Gallery */}
          {allImages.length > 0 && (
            <div className="relative">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-secondary">
                <img
                  src={allImages[currentImageIndex]}
                  alt={`${certificate.title} - Image ${currentImageIndex + 1}`}
                  className="w-full h-full object-contain"
                />
              </div>
              
              {allImages.length > 1 && (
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
                  
                  <div className="flex justify-center gap-2 mt-3">
                    {allImages.map((_, index) => (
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

          {/* Details */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                Issued {certificate.issue_date}
                {certificate.expiry_date && ` • Expires ${certificate.expiry_date}`}
              </span>
            </div>

            {certificate.credential_id && (
              <div className="text-sm">
                <span className="text-muted-foreground">Credential ID: </span>
                <span className="font-mono">{certificate.credential_id}</span>
              </div>
            )}
          </div>

          {/* View Credential Link */}
          {certificate.credential_url && (
            <Button asChild className="w-full">
              <a href={certificate.credential_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Credential
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
