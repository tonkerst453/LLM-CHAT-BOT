/**
 * LLM utility functions for token counting, context management, and streaming
 */

/**
 * Rough token estimation: ~1 token per 4 characters
 * This is a simple heuristic; for production, use a proper tokenizer
 */
export function estimateTokenCount(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Calculate total tokens in a message array
 */
export function calculateTotalTokens(
  messages: Array<{ content: string; role: string }>
): number {
  return messages.reduce((total, msg) => {
    return total + estimateTokenCount(msg.content);
  }, 0);
}

/**
 * Trim messages to fit within context window
 * Keeps system message and most recent messages, removes oldest ones
 */
export function trimMessagesToContextWindow(
  messages: Array<{ id: number; content: string; role: string; createdAt: Date }>,
  contextWindowSize: number,
  systemPrompt: string
): { messages: typeof messages; trimmedCount: number } {
  // Reserve tokens for system prompt and response
  const systemTokens = estimateTokenCount(systemPrompt);
  const responseReserve = 1000; // Reserve for LLM response
  const availableTokens = contextWindowSize - systemTokens - responseReserve;

  let currentTokens = 0;
  const keptMessages: typeof messages = [];
  let trimmedCount = 0;

  // Iterate from most recent to oldest
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const msgTokens = estimateTokenCount(msg.content);

    if (currentTokens + msgTokens <= availableTokens) {
      keptMessages.unshift(msg);
      currentTokens += msgTokens;
    } else {
      trimmedCount++;
    }
  }

  return { messages: keptMessages, trimmedCount };
}

/**
 * Format messages for LLM API call
 */
export function formatMessagesForLLM(
  messages: Array<{ content: string; role: string }>,
  systemPrompt: string
) {
  return [
    { role: "system" as const, content: systemPrompt },
    ...messages,
  ];
}
