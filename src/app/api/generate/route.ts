import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { topic, audience, tone, length, keyPoints } = await req.json();

    const wordCountMap: Record<string, string> = {
      short: "600-800",
      medium: "1200-1500",
      long: "2000-2500",
    };
    const targetWords = wordCountMap[length] || "1200-1500";

    const prompt = `You are an expert technical writer. Generate a comprehensive, well-structured technical blog post.

Topic: ${topic}
Target Audience: ${audience}
Tone: ${tone}
Approximate Length: ${targetWords} words
Key Points to Cover:
${keyPoints || "Infer relevant technical points for this topic"}

Requirements:
- Start with a compelling hook/introduction
- Use proper heading hierarchy (H2, H3)
- Include code examples where appropriate
- End with a clear conclusion and call-to-action
- Use markdown formatting
- Make it technically accurate and insightful

Generate the full blog post now:`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const result = completion.choices[0]?.message?.content || "No output generated.";

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate blog post" },
      { status: 500 }
    );
  }
}
