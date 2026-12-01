import { NextRequest, NextResponse } from "next/server";

const LEVEL_DEFINITIONS = `
HLS Severity Level Definitions (DCTS, SIUT Karachi):
- Level 6: Death — patient died as a direct result of the event
- Level 5: Life-threatening — event caused immediate risk to life (cardiac arrest, severe haemorrhage, airway loss, intraoperative VF/VT requiring resuscitation)
- Level 4: Major harm — significant clinical deterioration, unplanned return to OR, major surgical complication, serious medication error with harm, unplanned ICU admission
- Level 3: Moderate harm — temporary harm requiring treatment, delayed diagnosis causing harm, protocol breach with clinical consequence
- Level 2: Near miss — event caught before reaching patient, or minor harm that resolved; near-miss catches, documentation errors found before harm
- Level 1: Administrative / minor — no clinical harm, documentation issue, minor process failure, consent paperwork issue
- Level 0: Unsafe condition — system/environment hazard identified before any event occurred (equipment fault found, protocol gap identified)

Examples from DCTS events:
- "Intraoperative VF due to RCA ostium impingement" → Level 5
- "Intraoperative massive bleeding" → Level 5
- "Hepatotoxic drugs given despite liver dysfunction suspicion" → Level 4
- "Patient discharged without adequate medication counselling" → Level 3
- "MDT held without patient file present" → Level 0
- "Consent form missing before procedure" → Level 1
- "Echo not done before MDT discussion" → Level 2
`;

export async function POST(req: NextRequest) {
  try {
    const { eventDescription, cf1, cf2 } = await req.json();

    if (!eventDescription?.trim()) {
      return NextResponse.json({ error: "Event description required" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    const prompt = `You are a patient safety classification expert for the DCTS Harm & Learning System at SIUT Karachi, a paediatric cardiothoracic unit.

${LEVEL_DEFINITIONS}

Classify this event:
Event: ${eventDescription}
${cf1 ? `Contributing Factor 1: ${cf1}` : ""}
${cf2 ? `Contributing Factor 2: ${cf2}` : ""}

Respond with ONLY valid JSON in this exact format:
{
  "level": "Level X",
  "confidence": "High" or "Medium" or "Low",
  "reason": "One sentence explaining why this level was chosen"
}`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 150,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Anthropic API error:", err);
      return NextResponse.json({ error: "AI service error" }, { status: 500 });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text ?? "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Could not parse AI response" }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("suggest-level error:", err);
    return NextResponse.json({ error: err.message || "Unknown error" }, { status: 500 });
  }
}
