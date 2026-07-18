"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Scene from "@/components/Scene";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function PartPage() {
  const params = useParams();
  const id = params.id as Id<"models">;
  const model = useQuery(api.models.getModel, { id });

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] font-mono">
      <div className="border-b border-[#2a2a2a] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-[#666] hover:text-[#4a9eff]">← back</Link>
          <div className="w-2 h-2 bg-[#4a9eff]" />
          <span className="text-sm tracking-wider uppercase">SimSpeak</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
        <div className="space-y-4">
          {model === undefined && (
            <div className="text-xs text-[#555]">loading...</div>
          )}

          {model === null && (
            <div className="text-xs text-[#ff4a4a]">part not found</div>
          )}

          {model && (
            <>
              <div className="border border-[#2a2a2a] p-4">
                <div className="text-xs text-[#666] uppercase tracking-wider mb-3">Part</div>
                <div className="text-sm text-[#e5e5e5] mb-1 capitalize">
                  {model.name?.replace(/_/g, " ")}
                </div>
                <div className="text-xs text-[#666]">
                  {model.spec?.primitives?.length || 0} components
                </div>
                <div className="text-[10px] text-[#444] mt-2">
                  {new Date(model.createdAt).toLocaleString()}
                </div>
              </div>

              {model.spec?.loadContext && (
                <div className="border border-[#2a2a2a] p-4">
                  <div className="text-xs text-[#666] uppercase tracking-wider mb-3">Load Analysis</div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 bg-[#ffb84a]/10 text-[#ffb84a] uppercase tracking-wider">
                      {model.spec.loadContext.loadType}
                    </span>
                    {model.spec.loadContext.magnitudeHint && (
                      <span className="text-xs text-[#666] uppercase">
                        {model.spec.loadContext.magnitudeHint}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#888] leading-relaxed">
                    {model.spec.loadContext.description}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="border border-[#2a2a2a] relative">
          <div className="absolute top-0 left-0 text-[10px] text-[#444] px-2 py-1 uppercase tracking-wider border-b border-r border-[#2a2a2a] z-10">
            Viewport
          </div>
          {model?.spec ? (
            <Scene spec={model.spec} />
          ) : (
            <div className="h-[500px] flex items-center justify-center text-[#333] text-xs" />
          )}
        </div>
      </div>
    </main>
  );
}
