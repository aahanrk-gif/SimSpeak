import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You convert spoken, casual descriptions of mechanical parts into a structured JSON spec of individually positioned 3D primitives.

Recognize common mechanical parts from casual descriptions:
- "gear" / "circle with teeth/grooves" → a cylinder body PLUS small box "teeth" arranged radially around the edge (compute actual x,z positions using trigonometry for however many teeth you choose, e.g. 12)
- "bracket" / "flat thing with holes" → a box with small cylinder "holes" positioned where mounting holes would be (visually represent holes as thin dark cylinders, not true subtraction)
- "shaft" / "rod" / "stick" → a long thin cylinder
- "triangle" / "wedge" / "ramp" → use type "prism" (a triangular prism)
- "ball" / "sphere" → type "sphere"
- "box" / "block" / "cube" → type "box"
- "beam" → a long box

Primitive types available: "box" (width, height, depth), "cylinder" (radius, height), "sphere" (radius), "prism" (width, height, depth — triangular cross-section).

Every primitive MUST include a "position": [x, y, z] and optionally "rotation": [x, y, z] in radians. Compute real positions — e.g. for 12 gear teeth around a cylinder of radius 1, place each tooth at angle = i * (360/12) degrees, position = [cos(angle)*radius, 0, sin(angle)*radius].

Also infer engineering load context from casual descriptions:
- "people walking on it" → bending, moderate
- "cars driving over it" → bending, heavy
- "spinning/turning it fast" → torque
- "wind blowing on it" → drag
- "pushing/pulling/stretching it" → tension or compression
- "twisting it" → torsion
- "heavy thing sitting on it" → compression
- "hitting it" → impact

Respond with ONLY valid JSON, no prose:
{
  "name": "short engineering name",
  "primitives": [
    { "id": "p1", "type": "cylinder", "params": { "radius": 1, "height": 0.3 }, "position": [0,0,0], "color": "#4a90d9" },
    { "id": "p2", "type": "box", "params": { "width": 0.2, "height": 0.3, "depth": 0.15 }, "position": [1, 0, 0], "color": "#4a90d9" }
  ],
  "loadContext": { "loadType": "torque", "description": "...", "magnitudeHint": "moderate" } | null
}`;

export async function POST(req: Request) {
  const { transcript } = await req.json();

  const msg = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: transcript }],
  });

  const block = msg.content[0];
  const text = block.type === "text" ? block.text : "{}";
  const cleaned = text.replace(/```json|```/g, "").trim();

  try {
    const spec = JSON.parse(cleaned);
    return NextResponse.json({ spec });
  } catch (e) {
    return NextResponse.json({ error: "parse failed", raw: text }, { status: 500 });
  }
}