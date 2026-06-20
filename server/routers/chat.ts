import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import {
  createConversation,
  getConversationsByUserId,
  getConversationWithMessages,
  addMessageToConversation,
  updateConversation,
  deleteConversation,
} from "../db";
import {
  estimateTokenCount,
  trimMessagesToContextWindow,
  formatMessagesForLLM,
} from "../llmUtils";

export const chatRouter = router({
  /**
   * Create a new conversation
   */
  createConversation: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        systemPrompt: z.string().min(1),
        contextWindowSize: z.number().int().positive().default(8000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await createConversation(
        ctx.user.id,
        input.title,
        input.systemPrompt,
        input.contextWindowSize
      );

      return {
        success: true,
        conversationId: result?.id || 0,
      };
    }),

  /**
   * List all conversations for the current user
   */
  listConversations: protectedProcedure.query(async ({ ctx }) => {
    return await getConversationsByUserId(ctx.user.id);
  }),

  /**
   * Get a specific conversation with all its messages
   */
  getConversation: protectedProcedure
    .input(z.object({ conversationId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      const data = await getConversationWithMessages(input.conversationId);

      if (!data) {
        throw new Error("Conversation not found");
      }

      // Verify ownership
      if (data.conversation.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return data;
    }),

  /**
   * Send a message and get LLM response
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.number().int().positive(),
        message: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const data = await getConversationWithMessages(input.conversationId);

      if (!data) {
        throw new Error("Conversation not found");
      }

      // Verify ownership
      if (data.conversation.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const { conversation, messages } = data;

      // Add user message to database
      const userTokens = estimateTokenCount(input.message);
      await addMessageToConversation(
        input.conversationId,
        "user",
        input.message,
        userTokens
      );

      // Trim messages to fit context window
      const { messages: contextMessages } = trimMessagesToContextWindow(
        messages,
        conversation.contextWindowSize,
        conversation.systemPrompt
      );

      // Format messages for LLM
      const contextMsgs = contextMessages.map((m) => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      }));

      const formattedMessages = [
        { role: "system" as const, content: conversation.systemPrompt },
        ...contextMsgs,
        { role: "user" as const, content: input.message },
      ];

      // Call LLM API
      let fullResponse = "";
      try {
        const response = await invokeLLM({
          messages: formattedMessages as Parameters<typeof invokeLLM>[0]["messages"],
        });

        const content = response.choices[0]?.message?.content;
        fullResponse =
          typeof content === "string" ? content : "No response from LLM";
      } catch (error) {
        console.error("LLM API error:", error);
        fullResponse =
          "I encountered an error processing your request. Please try again.";
      }

      // Save assistant response to database
      const assistantTokens = estimateTokenCount(fullResponse);
      if (fullResponse) {
        await addMessageToConversation(
          input.conversationId,
          "assistant",
          fullResponse,
          assistantTokens
        );
      }

      // Update conversation timestamp
      await updateConversation(input.conversationId, {
        updatedAt: new Date(),
      });

      return {
        success: true,
        response: fullResponse,
        tokenCount: assistantTokens,
      };
    }),

  /**
   * Update conversation settings
   */
  updateConversation: protectedProcedure
    .input(
      z.object({
        conversationId: z.number().int().positive(),
        title: z.string().min(1).max(255).optional(),
        systemPrompt: z.string().min(1).optional(),
        contextWindowSize: z.number().int().positive().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const data = await getConversationWithMessages(input.conversationId);

      if (!data) {
        throw new Error("Conversation not found");
      }

      // Verify ownership
      if (data.conversation.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const updates: Record<string, unknown> = {};
      if (input.title !== undefined) updates.title = input.title;
      if (input.systemPrompt !== undefined)
        updates.systemPrompt = input.systemPrompt;
      if (input.contextWindowSize !== undefined)
        updates.contextWindowSize = input.contextWindowSize;

      await updateConversation(input.conversationId, updates);

      return { success: true };
    }),

  /**
   * Delete a conversation and all its messages
   */
  deleteConversation: protectedProcedure
    .input(z.object({ conversationId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const data = await getConversationWithMessages(input.conversationId);

      if (!data) {
        throw new Error("Conversation not found");
      }

      // Verify ownership
      if (data.conversation.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      await deleteConversation(input.conversationId);

      return { success: true };
    }),
});
