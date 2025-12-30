import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Upload, X, Loader2, Image as ImageIcon, Video, Plus, FileText } from 'lucide-react';

interface MediaUploadProps {
  currentMediaUrls?: string[];
  onMediaUpdated: (urls: string[]) => void;
  folder?: string;
  allowVideo?: boolean;
  allowDocuments?: boolean;
  maxFiles?: number;
}

const MediaUpload = ({ 
  currentMediaUrls = [], 
  onMediaUpdated, 
  folder = 'media',
  allowVideo = true,
  allowDocuments = false,
  maxFiles = 10
}: MediaUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>(currentMediaUrls);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getAcceptTypes = () => {
    let types = 'image/jpeg,image/png,image/webp,image/gif';
    if (allowVideo) {
      types += ',video/mp4,video/webm,video/quicktime';
    }
    if (allowDocuments) {
      types += ',application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }
    return types;
  };

  const acceptTypes = getAcceptTypes();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (mediaUrls.length + files.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    setUploading(true);

    try {
      const newUrls: string[] = [];

      for (const file of Array.from(files)) {
        // Validate file type
        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');
        const isDocument = file.type === 'application/pdf' || 
                          file.type === 'application/msword' || 
                          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        
        if (!isImage && (!allowVideo || !isVideo) && (!allowDocuments || !isDocument)) {
          toast.error(`Invalid file type: ${file.name}`);
          continue;
        }

        // Validate file size (20MB for video/documents, 5MB for images)
        const maxSize = (isVideo || isDocument) ? 20 * 1024 * 1024 : 5 * 1024 * 1024;
        if (file.size > maxSize) {
          toast.error(`${file.name} is too large. Max: ${(isVideo || isDocument) ? '20MB' : '5MB'}`);
          continue;
        }

        // Create unique filename
        const fileExt = file.name.split('.').pop();
        const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('portfolio-images')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          continue;
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('portfolio-images')
          .getPublicUrl(fileName);

        newUrls.push(publicUrl);
      }

      const updated = [...mediaUrls, ...newUrls];
      setMediaUrls(updated);
      onMediaUpdated(updated);
      toast.success(`${newUrls.length} file(s) uploaded successfully!`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload files');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (index: number) => {
    const updated = mediaUrls.filter((_, i) => i !== index);
    setMediaUrls(updated);
    onMediaUpdated(updated);
  };

  const isVideo = (url: string) => {
    return url.match(/\.(mp4|webm|mov)$/i);
  };

  const isDocument = (url: string) => {
    return url.match(/\.(pdf|doc|docx)$/i);
  };

  const getFileName = (url: string) => {
    const parts = url.split('/');
    const fullName = parts[parts.length - 1];
    // Remove the timestamp prefix for cleaner display
    const nameParts = fullName.split('-');
    if (nameParts.length > 2) {
      return nameParts.slice(2).join('-');
    }
    return fullName;
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        onChange={handleFileSelect}
        multiple
        className="hidden"
      />

      {/* Media Grid */}
      {mediaUrls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {mediaUrls.map((url, index) => (
            <div key={index} className="relative group aspect-video rounded-lg overflow-hidden border border-border">
              {isVideo(url) ? (
                <video
                  src={url}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                />
              ) : isDocument(url) ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-muted/50 p-2">
                  <FileText className="h-8 w-8 text-primary mb-2" />
                  <span className="text-xs text-muted-foreground text-center truncate max-w-full">
                    {getFileName(url)}
                  </span>
                </div>
              ) : (
                <img
                  src={url}
                  alt={`Media ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemove(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {isVideo(url) && (
                <div className="absolute top-2 left-2 bg-black/60 rounded px-2 py-1">
                  <Video className="h-3 w-3 text-white" />
                </div>
              )}
              {isDocument(url) && (
                <div className="absolute top-2 left-2 bg-black/60 rounded px-2 py-1">
                  <FileText className="h-3 w-3 text-white" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add More Button */}
      {mediaUrls.length < maxFiles && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full h-32 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
              <span className="text-sm text-muted-foreground">Uploading...</span>
            </>
          ) : (
            <>
              <Plus className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Add {allowDocuments ? 'Files' : allowVideo ? 'Photos & Videos' : 'Photos'}
              </span>
              <span className="text-xs text-muted-foreground">
                {allowDocuments 
                  ? 'Images (5MB) • PDF/DOC (20MB)' 
                  : allowVideo 
                    ? 'Images (5MB) • Videos (20MB)' 
                    : 'Max 5MB per image'}
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default MediaUpload;
