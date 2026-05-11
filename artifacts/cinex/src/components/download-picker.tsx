import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, HardDrive, Wifi, AlertTriangle, CheckCircle } from "lucide-react";

export type Quality = "360p" | "480p" | "720p" | "1080p";

interface QualityOption {
  quality: Quality;
  label: string;
  sizeMB: number;
  description: string;
  recommended?: boolean;
}

const QUALITIES: QualityOption[] = [
  { quality: "360p", label: "Low",    sizeMB: 180,  description: "Very slow internet, max data saving" },
  { quality: "480p", label: "Standard", sizeMB: 350, description: "Balanced — recommended for Rwanda 4G", recommended: true },
  { quality: "720p", label: "HD",     sizeMB: 600,  description: "Good WiFi, quality matters" },
  { quality: "1080p",label: "Full HD", sizeMB: 1200, description: "Fast WiFi, best quality" },
];

function formatSize(mb: number) {
  return mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : `${mb} MB`;
}

function etaOnFourG(mb: number) {
  const mbps = 4;
  const secs = (mb * 8) / (mbps * 1024 / 1024);
  if (secs < 60) return `~${Math.ceil(secs)}s`;
  return `~${Math.ceil(secs / 60)} min`;
}

interface DownloadPickerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onConfirm: (quality: Quality) => void;
}

export function DownloadPicker({ open, title, onClose, onConfirm }: DownloadPickerProps) {
  const [selected, setSelected] = useState<Quality>("480p");
  const [freeGB, setFreeGB] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    navigator.storage?.estimate?.().then((est) => {
      if (est.quota && est.usage) {
        setFreeGB((est.quota - est.usage) / (1024 ** 3));
      }
    }).catch(() => {});
  }, [open]);

  const selectedOption = QUALITIES.find(q => q.quality === selected)!;
  const selectedGB = selectedOption.sizeMB / 1024;
  const storageWarn = freeGB !== null && selectedGB > freeGB * 0.8;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-zinc-900 border border-white/10 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <Download className="w-5 h-5 text-primary" />
            Download Quality
          </DialogTitle>
          <p className="text-white/50 text-sm line-clamp-1 mt-0.5">{title}</p>
        </DialogHeader>

        <div className="space-y-2 mt-2">
          {QUALITIES.map((opt) => {
            const isSelected = selected === opt.quality;
            const pct = (opt.sizeMB / QUALITIES[QUALITIES.length - 1].sizeMB) * 100;
            return (
              <button
                key={opt.quality}
                onClick={() => setSelected(opt.quality)}
                className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-white/10 hover:border-white/20 bg-white/5"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? "border-primary" : "border-white/30"
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-primary" />}
                    </div>
                    <span className="font-semibold text-sm">{opt.label} ({opt.quality})</span>
                    {opt.recommended && (
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded font-bold">
                        BEST VALUE
                      </span>
                    )}
                  </div>
                  <span className="text-white/60 text-sm font-mono">{formatSize(opt.sizeMB)}</span>
                </div>
                <p className="text-white/40 text-xs pl-6 mb-2">{opt.description}</p>
                <div className="pl-6 space-y-1">
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${isSelected ? "bg-primary" : "bg-white/20"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/30">
                    <span className="flex items-center gap-1">
                      <Wifi className="w-2.5 h-2.5" />
                      {etaOnFourG(opt.sizeMB)} on 4G
                    </span>
                    <span>{formatSize(opt.sizeMB)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {freeGB !== null && (
          <div className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
            storageWarn ? "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400" : "bg-white/5 border border-white/10 text-white/50"
          }`}>
            {storageWarn
              ? <AlertTriangle className="w-4 h-4 shrink-0" />
              : <HardDrive className="w-4 h-4 shrink-0" />
            }
            <span>
              {storageWarn
                ? `This download uses most of your free space (${freeGB.toFixed(1)} GB available)`
                : `${freeGB.toFixed(1)} GB free on device`
              }
            </span>
          </div>
        )}

        <div className="flex gap-3 mt-2">
          <Button variant="ghost" onClick={onClose} className="flex-1 border border-white/10 text-white/60 hover:text-white hover:bg-white/5">
            Cancel
          </Button>
          <Button
            onClick={() => { onConfirm(selected); onClose(); }}
            className="flex-1 bg-primary hover:bg-primary/90 text-white rounded-full"
          >
            <Download className="w-4 h-4 mr-2" />
            Download {selected}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
