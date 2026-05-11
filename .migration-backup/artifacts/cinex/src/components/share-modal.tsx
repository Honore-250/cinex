import { useState } from "react";
import { useCreateShareLink } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Copy, Check, Share2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ShareInputExpiresInHours, ShareInputMaxViews } from "@workspace/api-client-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  contentId: number;
  mediaType: string;
  title: string;
  posterPath?: string | null;
}

export function ShareModal({ isOpen, onClose, contentId, mediaType, title, posterPath }: ShareModalProps) {
  const [expiresIn, setExpiresIn] = useState<string>("24");
  const [maxViews, setMaxViews] = useState<string>("5");
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const createLink = useCreateShareLink();

  const handleGenerate = () => {
    createLink.mutate({
      data: {
        content_id: contentId,
        media_type: mediaType,
        title,
        poster_path: posterPath,
        expires_in_hours: parseInt(expiresIn) as ShareInputExpiresInHours,
        max_views: parseInt(maxViews) as ShareInputMaxViews
      }
    }, {
      onSuccess: (data) => {
        const url = `${window.location.origin}/s/${data.token}`;
        setGeneratedLink(url);
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to generate share link. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const handleCopy = async () => {
    if (generatedLink) {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      toast({
        title: "Link Copied!",
        description: "The share link has been copied to your clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-card border-white/10 text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Share Private Link
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Generate a secure, expiring link to share this content.
          </DialogDescription>
        </DialogHeader>

        {!generatedLink ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Link Expiry</label>
              <Select value={expiresIn} onValueChange={setExpiresIn}>
                <SelectTrigger className="w-full bg-input/50 border-white/10">
                  <SelectValue placeholder="Select expiry" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-white/10 text-foreground">
                  <SelectItem value="1">1 Hour</SelectItem>
                  <SelectItem value="6">6 Hours</SelectItem>
                  <SelectItem value="24">24 Hours</SelectItem>
                  <SelectItem value="168">7 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Maximum Views</label>
              <Select value={maxViews} onValueChange={setMaxViews}>
                <SelectTrigger className="w-full bg-input/50 border-white/10">
                  <SelectValue placeholder="Select max views" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-white/10 text-foreground">
                  <SelectItem value="1">1 View (Single use)</SelectItem>
                  <SelectItem value="3">3 Views</SelectItem>
                  <SelectItem value="5">5 Views</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full mt-4 bg-primary hover:bg-primary/90 text-white font-medium"
              onClick={handleGenerate}
              disabled={createLink.isPending}
            >
              {createLink.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Secure Link"
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="p-3 bg-muted/50 rounded-lg border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Expires in {expiresIn} hours</span>
                <span>Max {maxViews} views</span>
              </div>
              <div className="flex gap-2">
                <Input 
                  readOnly 
                  value={generatedLink} 
                  className="bg-background/50 border-white/10 font-mono text-xs"
                />
                <Button 
                  size="icon" 
                  onClick={handleCopy}
                  className={copied ? "bg-green-600 hover:bg-green-700" : "bg-secondary hover:bg-secondary/80"}
                >
                  {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
                </Button>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full border-white/10 hover:bg-white/5"
              onClick={() => {
                setGeneratedLink(null);
                onClose();
              }}
            >
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}