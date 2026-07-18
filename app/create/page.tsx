"use client";

import { useState, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Scene from "@/components/Scene";
import Link from "next/link";

export default function CreatePage() {
  const [transcript, setTranscript] = useState("");
  const [spec, setSpec] = useState<any>(null);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef<any>(null);
  const saveModel = useMutation(api.models.saveModel);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported — use Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      setLoading(true);
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text }),
      });
      const data = await res.json();
      setSpec(data.spec);
      setLoading(false);

      if (data.spec) {
        await saveModel({ name: data.spec.name || "untitled", spec: data.spec });
      }
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] font-mono">
      <div className="border-b border-[#2a2a2a] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-[#666] hover:text-[#4a9eff]">← back</Link>
          <div className="w-2 h-2 bg-[#4a9eff]" />
          <span className="text-sm tracking-wider uppercase">SimSpeak</span>
        </div>
        <span className="text-xs text-[#666]">new part</span>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
        <div className="space-y-4">
          <div className="border border-[#2a2a2a] p-4">
            <div className="text-xs text-[#666] uppercase tracking-wider mb-3">Input</div>
            <button
              onClick={startListening}
              disabled={loading}
              className={`w-full py-3 text-sm uppercase tracking-wider border transition-colors ${
                listening
                  ? "border-[#ff4a4a] text-[#ff4a4a] bg-[#ff4a4a]/5"
                  : "border-[#4a9eff] text-[#4a9eff] hover:bg-[#4a9eff]/10"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {listening ? "● Listening" : "▶ Speak"}
            </button>

            {transcript && (
              <div className="mt-3 text-xs text-[#888] border-l-2 border-[#2a2a2a] pl-2 leading-relaxed">
                {transcript}
              </div>
            )}

            {loading && <div className="mt-3 text-xs text-[#4a9eff]">processing...</div>}
          </div>

          {spec && (
            <div className="border border-[#2a2a2a] p-4">
              <div className="text-xs text-[#666] uppercase tracking-wider mb-3">Part</div>
              <div className="text-sm text-[#e5e5e5] mb-1">{spec.name?.replace(/_/g, " ")}</div>
              <div className="text-xs text-[#666]">{spec.primitives?.length || 0} components</div>
              <div className="text-xs text-[#4a9eff] mt-2">✓ saved</div>
            </div>
          )}

          {spec?.loadContext && (
            <div className="border border-[#2a2a2a] p-4">
              <div className="text-xs text-[#666] uppercase tracking-wider mb-3">Load Analysis</div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2 py-0.5 bg-[#ffb84a]/10 text-[#ffb84a] uppercase tracking-wider">
                  {spec.loadContext.loadType}
                </span>
                {spec.loadContext.magnitudeHint && (
                  <span className="text-xs text-[#666] uppercase">{spec.loadContext.magnitudeHint}</span>
                )}
              </div>
              <div className="text-xs text-[#888] leading-relaxed">{spec.loadContext.description}</div>
            </div>
          )}

          {!spec && !loading && (
            <div className="border border-[#2a2a2a] border-dashed p-4 text-xs text-[#555] leading-relaxed">
              try: "a gear with teeth"
              <br />"a bracket with mounting holes"
              <br />"a beam with people walking on it"
            </div>
          )}
        </div>

        <div className="border border-[#2a2a2a] relative">
          <div className="absolute top-0 left-0 text-[10px] text-[#444] px-2 py-1 uppercase tracking-wider border-b border-r border-[#2a2a2a] z-10">
            Viewport
          </div>
          {spec ? (
            <Scene spec={spec} />
          ) : (
            <div className="h-[500px] flex items-center justify-center text-[#333] text-xs">
              no part generated
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
