import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const saveModel = mutation({
  args: { name: v.string(), spec: v.any() },
  handler: async (ctx, { name, spec }) => {
    return await ctx.db.insert("models", { name, spec, createdAt: Date.now() });
  },
});

export const listModels = query({
  handler: async (ctx) => {
    return await ctx.db.query("models").order("desc").take(20);
  },
});

export const getModel = query({
  args: { id: v.id("models") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});