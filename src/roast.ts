import type { FeedEntry } from "./index";

export async function generateRoast(
  apiKey: string,
  username: string,
  entry: FeedEntry
): Promise<string | null> {
  if (!entry.description) return null;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      // Thinking is on by default and counts toward max_tokens, so leave headroom
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: `You are the resident roast bot in a close friends' group chat. Everyone here has opted in to have their Letterboxd reviews ruthlessly roasted—don't pull punches or soften the blow with compliments.

Write a sharp, biting roast of 2–4 sentences (around 50–80 words). Go after their film taste, media literacy, pretentiousness, or clumsy writing—not generic insults. Refer to the reviewer by their username or as "they". Reply with only the roast: no preamble, no quotation marks, and no AI clichés ("tell me you…", "bold of you…", "it's giving…").

Every film is real, though it may be newer than your training data. The best roasts weaponize a specific detail of the film (plot, director, reputation, or a famous flaw) against what they wrote. Only use film details you're certain are accurate; otherwise, dissect the review itself—quote a specific phrase, mock the tone, or call out the gap between their star rating and their actual argument. Never mention what you do or don't know about the film.`
`,
      messages: [
        {
          role: "user",
          content: `${username} reviewed ${entry.title} and wrote: "${entry.description}"`,
        },
      ],
    }),
  });

  if (!res.ok) {
    console.error(`Claude API error: ${res.status}`);
    return null;
  }

  // The response may start with thinking blocks, so find the text block by type
  const data = (await res.json()) as { content?: Array<{ type?: string; text?: string }> };
  const text = data.content?.find((block) => block.type === "text")?.text?.trim();
  return text ? `🤖 ${text}` : null;
}
