import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Upload, X, Loader2, FileText, Plus, ExternalLink } from 'lucide-react';

interface FileUploadProps {
  currentFileUrls?: string[];
  onFilesUpdated: (urls: string[]) => void;
  folder?: string;
  maxFiles?: number;
  label?: string;
}

const FileUpload = ({ 
  currentFileUrls = [], 
  onFilesUpdated, 
  folder = 'documents',
  maxFiles = 10,
  label = 'Documents'
}: FileUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [fileUrls, setFileUrls] = useState<string[]>(currentFileUrls);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (fileUrls.length + files.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    setUploading(true);

    try {
      const newUrls: string[] = [];

      for (const file of Array.from(files)) {
        // Validate file type (images and PDFs)
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
          toast.error(`Invalid file type: ${file.name}. Only images and PDFs allowed.`);
          continue;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Max: 10MB`);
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

      const updated = [...fileUrls, ...newUrls];
      setFileUrls(updated);
      onFilesUpdated(updated);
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
    const updated = fileUrls.filter((_, i) => i !== index);
    setFileUrls(updated);
    onFilesUpdated(updated);
  };

  const getFileName = (url: string) => {
    const parts = url.split('/');
    const fullName = parts[parts.length - 1];
    // Remove timestamp prefix
    return fullName.replace(/^\d+-[a-z0-9]+\./, '');
  };

  const isImage = (url: string) => {
    return url.match(/\.(jpg|jpeg|png|webp|gif)$/i);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onChange={handleFileSelect}
        multiple
        className="hidden"
      />

      {/* File List */}
      {fileUrls.length > 0 && (
        <div className="space-y-2">
          {fileUrls.map((url, index) => (
            <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30 border border-border">
              {isImage(url) ? (
                <img src={url} alt={`File ${index + 1}`} className="w-12 h-12 object-cover rounded" />
              ) : (
                <div className="w-12 h-12 bg-primary/10 rounded flex items-center justify-center">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{getFileName(url)}</p>
                <a 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  View <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(index)}
                className="text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Add More Button */}
      {fileUrls.length < maxFiles && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
              <span className="text-sm text-muted-foreground">Uploading...</span>
            </>
          ) : (
            <>
              <Plus className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Add {label}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default FileUpload;
