"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface AudioLine {
  speaker: "Narrator" | "Woman (US)" | "Woman (UK)" | "Man (AU)" | "Man (CA)";
  text: string;
}

interface ToeicAudioPlayerProps {
  groupKey: string;
  lines: AudioLine[];
  label?: string;
}

const SPEEDS = [0.85, 1.0, 1.15] as const;

function pickVoiceForSpeaker(
  speaker: AudioLine["speaker"],
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  if (!enVoices.length) return voices[0];

  const byLang = (prefix: string) =>
    enVoices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const byHint = (list: SpeechSynthesisVoice[], hints: string[]) =>
    list.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));

  if (speaker === "Woman (US)") {
    const us = byLang("en-us");
    return (
      byHint(us, ["zira", "aria", "jenny", "samantha", "female", "google us english"]) ||
      us[0] ||
      enVoices[0]
    );
  }
  if (speaker === "Woman (UK)") {
    const gb = byLang("en-gb");
    return (
      byHint(gb, ["hazel", "sonia", "libby", "female", "serena", "google uk english female"]) ||
      gb[0] ||
      enVoices[0]
    );
  }
  if (speaker === "Man (AU)") {
    const au = byLang("en-au");
    return (
      byHint(au, ["william", "james", "male"]) ||
      au[0] ||
      byHint(enVoices, ["david", "guy", "daniel", "male"]) ||
      enVoices[Math.min(1, enVoices.length - 1)]
    );
  }
  if (speaker === "Man (CA)") {
    const ca = byLang("en-ca");
    return (
      byHint(ca, ["liam", "richard", "david", "male"]) ||
      ca[0] ||
      byHint(enVoices, ["david", "mark", "daniel", "male"]) ||
      enVoices[Math.min(2, enVoices.length - 1)]
    );
  }
  // Narrator
  return byHint(enVoices, ["google us english", "david", "zira"]) || enVoices[0];
}

export function ToeicAudioPlayer({ groupKey, lines, label }: ToeicAudioPlayerProps) {
  const [supported, setSupported] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState<number>(-1);
  const [rate, setRate] = useState<(typeof SPEEDS)[number]>(1.0);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const activeRunIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      activeRunIdRef.current += 1;
      window.speechSynthesis.cancel();
    };
  }, []);

  // Stop audio when switching to another question group
  useEffect(() => {
    activeRunIdRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setCurrentLineIdx(-1);
  }, [groupKey]);

  const stopPlayback = () => {
    activeRunIdRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setCurrentLineIdx(-1);
  };

  const playFrom = (startIndex: number, playbackRate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const runId = ++activeRunIdRef.current;
    setIsPlaying(true);

    const speakNext = (i: number) => {
      if (runId !== activeRunIdRef.current) return;
      if (i >= lines.length) {
        setIsPlaying(false);
        setCurrentLineIdx(-1);
        return;
      }

      setCurrentLineIdx(i);
      const line = lines[i];
      const utterance = new SpeechSynthesisUtterance(line.text);
      const voice = pickVoiceForSpeaker(line.speaker, voicesRef.current);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || "en-US";
      utterance.rate = playbackRate;
      utterance.pitch = line.speaker.startsWith("Woman")
        ? 1.06
        : line.speaker.startsWith("Man")
          ? 0.94
          : 1.0;

      utterance.onend = () => {
        if (runId !== activeRunIdRef.current) return;
        setTimeout(() => speakNext(i + 1), 280);
      };
      utterance.onerror = () => {
        if (runId !== activeRunIdRef.current) return;
        setIsPlaying(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakNext(startIndex);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      playFrom(currentLineIdx >= 0 ? currentLineIdx : 0, rate);
    }
  };

  const handleRateChange = (nextRate: (typeof SPEEDS)[number]) => {
    setRate(nextRate);
    if (isPlaying) {
      playFrom(Math.max(0, currentLineIdx), nextRate);
    }
  };

  const progressPct =
    currentLineIdx < 0
      ? 0
      : Math.min(100, Math.round(((currentLineIdx + 1) / lines.length) * 100));

  const activeSpeaker =
    currentLineIdx >= 0 && lines[currentLineIdx] ? lines[currentLineIdx].speaker : null;

  if (!supported) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-canvas px-4 py-3 text-xs text-slate-500">
        <VolumeX className="h-4 w-4 text-slate-400" />
        <span>Trình duyệt hiện tại không hỗ trợ phát giọng nói Web Speech API.</span>
      </div>
    );
  }

  return (
    <div className="rounded-[10px] border border-border bg-canvas/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={isPlaying ? "ai" : "default"}
            onClick={handleTogglePlay}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? "Dừng phát" : "Nghe Audio"}</span>
          </Button>

          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => playFrom(0, rate)}
            title="Phát lại từ đầu"
            aria-label="Phát lại từ đầu"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>

          <div className="ml-1 hidden items-center gap-1.5 text-xs text-slate-600 sm:flex">
            <Volume2 className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium">{label || "ETS Official Audio Track"}</span>
          </div>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleRateChange(s)}
              className={cn(
                "tabular-nums cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold transition-colors",
                rate === s
                  ? "bg-primary-soft text-primary"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              {s.toFixed(2).replace(/\.00$/, ".0")}x
            </button>
          ))}
        </div>
      </div>

      {/* Progress & Active Speaker */}
      <div className="mt-3 space-y-1.5">
        <Progress value={progressPct} indicatorClassName={isPlaying ? "bg-ai" : "bg-primary"} />
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>
            {activeSpeaker ? (
              <Badge variant="ai" className="px-2 py-0 text-[10px]">
                Đang nói: {activeSpeaker}
              </Badge>
            ) : (
              "Bấm Nghe Audio để phát giọng đọc đa nhân vật (US / UK / AU / CA)"
            )}
          </span>
          <span className="tabular-nums">
            {currentLineIdx >= 0 ? currentLineIdx + 1 : 0} / {lines.length} câu thoại
          </span>
        </div>
      </div>
    </div>
  );
}

