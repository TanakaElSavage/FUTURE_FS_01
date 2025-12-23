import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Trophy, Award, Medal, Star, Target, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Achievement {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  icon: string | null;
  image_url: string | null;
  image_urls: string[] | null;
}

interface AchievementDetailModalProps {
  achievement: Achievement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  trophy: Trophy,
  award: Award,
  medal: Medal,
  star: Star,
  target: Target,
  zap: Zap,
};

export const AchievementDetailModal = ({ achievement, open, onOpenChange }: AchievementDetailModalProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!achievement) return null;

  const IconComponent = iconMap[(achievement.icon || 'trophy').toLowerCase()] || Trophy;
  
  // Combine image_url and image_urls for display
  const allImages = [
    ...(achievement.image_urls || []),
  ].filter(Boolean);

  // Reset image index when modal opens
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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <IconComponent className="h-6 w-6 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl font-display">{achievement.title}</DialogTitle>
              {achievement.date && (
                <Badge variant="secondary" className="mt-1">{achievement.date}</Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Image Gallery */}
          {allImages.length > 0 && (
            <div className="relative">
              <div className="aspect-video rounded-lg overflow-hidden bg-secondary">
                <img
                  src={allImages[currentImageIndex]}
                  alt={`${achievement.title} - Image ${currentImageIndex + 1}`}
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
                  
                  {/* Image indicators */}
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

          {/* Description */}
          {achievement.description && (
            <div>
              <h4 className="font-semibold mb-2 text-foreground">Description</h4>
              <p className="text-muted-foreground whitespace-pre-wrap">{achievement.description}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
