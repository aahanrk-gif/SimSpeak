import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  models: defineTable({
    name: v.string(),
    spec: v.any(),
    createdAt: v.number(),
  }),
});