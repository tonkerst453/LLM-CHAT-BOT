export interface Conversation {
  id: number;
  userId: number;
  title: string;
  systemPrompt: string;
  contextWindowSize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: number;
  conversationId: number;
  role: "user" | "assistant" | "system";
  content: string;
  tokenCount: number;
  createdAt: Date;
}

export interface ConversationWithMessages {
  conversation: Conversation;
  messages: Message[];
}
