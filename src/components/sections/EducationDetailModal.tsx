import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GraduationCap, Calendar, FileText, ExternalLink, ChevronLeft, ChevronRight, Award, ScrollText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

interface EducationDetailModalProps {
  education: Education | null;
  isOpen: boolean;
  onClose: () => void;
}

const isImageUrl = (url: string) => {
  return /\.(jpg|jpeg|png|webp|gif)$/i.test(url);
};

const ImageGallery = ({ images, title }: { images: string[]; title: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const imageUrls = images.filter(isImageUrl);
  const fileUrls = images.filter(url => !isImageUrl(url));

  if (imageUrls.length === 0 && fileUrls.length === 0) return null;

  return (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
        {title === 'Certificates' ? <Award className="h-4 w-4 text-primary" /> : <ScrollText className="h-4 w-4 text-primary" />}
        {title}
      </h4>
      
      {imageUrls.length > 0 && (
        <div className="space-y-3">
          <div className="relative aspect-[4/3] bg-secondary/20 rounded-lg overflow-hidden">
            <img
              src={imageUrls[currentIndex]}
              alt={`${title} ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />
            {imageUrls.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                  onClick={() => setCurrentIndex((prev) => (prev - 1 + imageUrls.length) % imageUrls.length)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                  onClick={() => setCurrentIndex((prev) => (prev + 1) % imageUrls.length)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-background/80 px-2 py-1 rounded text-xs">
                  {currentIndex + 1} / {imageUrls.length}
                </div>
              </>
            )}
          </div>
          
          {imageUrls.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {imageUrls.map((url, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    index === currentIndex ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      
      {fileUrls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {fileUrls.map((url, i) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors text-sm"
            >
              <FileText className="h-4 w-4 text-primary" />
              {title} {i + 1}
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export const EducationDetailModal = ({ education, isOpen, onClose }: EducationDetailModalProps) => {
  if (!education) return null;

  const hasCertificates = education.certificates && education.certificates.length > 0;
  const hasTranscripts = education.transcripts && education.transcripts.length > 0;
  const hasDocuments = hasCertificates || hasTranscripts;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <span className="block">{education.school_name}</span>
              {education.degree && (
                <span className="text-sm font-normal text-primary">
                  {education.degree}
                  {education.field_of_study && ` in ${education.field_of_study}`}
                </span>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {education.start_date} - {education.end_date || 'Present'}
          </div>

          {education.description && (
            <p className="text-muted-foreground">{education.description}</p>
          )}

          {hasDocuments && (
            <Tabs defaultValue={hasCertificates ? "certificates" : "transcripts"} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="certificates" disabled={!hasCertificates}>
                  Certificates ({education.certificates?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="transcripts" disabled={!hasTranscripts}>
                  Transcripts ({education.transcripts?.length || 0})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="certificates" className="mt-4">
                {hasCertificates && (
                  <ImageGallery images={education.certificates!} title="Certificates" />
                )}
              </TabsContent>
              <TabsContent value="transcripts" className="mt-4">
                {hasTranscripts && (
                  <ImageGallery images={education.transcripts!} title="Transcripts" />
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
