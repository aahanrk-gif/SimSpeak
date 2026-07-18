"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";

export default function Dashboard() {
  const models = useQuery(api.models.listModels);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] font-mono">
      <div className="border-b border-[#2a2a2a] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[#4a9eff]" />
          <span className="text-sm tracking-wider uppercase">SimSpeak</span>
        </div>
        <span className="text-xs text-[#666]">{models?.length ?? 0} parts</span>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-sm uppercase tracking-wider text-[#666]">Your Parts</h1>
          <Link
            href="/create"
            className="px-5 py-2 text-sm uppercase tracking-wider border border-[#4a9eff] text-[#4a9eff] hover:bg-[#4a9eff]/10 transition-colors"
          >
            + New Part
          </Link>
        </div>

        {models === undefined && (
          <div className="text-xs text-[#555]">loading...</div>
        )}

        {models && models.length === 0 && (
          <div className="border border-[#2a2a2a] border-dashed p-10 text-center text-xs text-[#555]">
            No parts yet. Speak one into existence.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {models?.map((m) => (
            <Link
              key={m._id}
              href={`/part/${m._id}`}
              className="block border border-[#2a2a2a] p-4 hover:border-[#4a9eff]/50 transition-colors cursor-pointer"
            >
              <div className="text-sm text-[#e5e5e5] mb-1 capitalize">
                {m.name?.replace(/_/g, " ")}
              </div>
              <div className="text-xs text-[#666] mb-2">
                {m.spec?.primitives?.length || 0} components
              </div>
              {m.spec?.loadContext && (
                <span className="text-[10px] px-2 py-0.5 bg-[#ffb84a]/10 text-[#ffb84a] uppercase tracking-wider">
                  {m.spec.loadContext.loadType}
                </span>
              )}
              <div className="text-[10px] text-[#444] mt-3">
                {new Date(m.createdAt).toLocaleTimeString()}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}