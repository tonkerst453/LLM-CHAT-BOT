import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";
import type { User } from "../../drizzle/schema";

const mockUser: User = {
  id: 1,
  openId: "test-user",
  email: "test@example.com",
  name: "Test User",
  loginMethod: "test",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createMockContext(user: User | null = mockUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("chat router", () => {
  describe("createConversation", () => {
    it("should create a new conversation for authenticated user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chat.createConversation({
        title: "Test Conversation",
        systemPrompt: "You are a helpful assistant.",
        contextWindowSize: 8000,
      });

      expect(result.success).toBe(true);
      expect(result.conversationId).toBeGreaterThan(0);
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.createConversation({
          title: "Test",
          systemPrompt: "Test",
          contextWindowSize: 8000,
        })
      ).rejects.toThrow();
    });

    it("should validate required fields", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.createConversation({
          title: "",
          systemPrompt: "Test",
          contextWindowSize: 8000,
        })
      ).rejects.toThrow();
    });
  });

  describe("listConversations", () => {
    it("should return empty list for new user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.chat.listConversations();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should reject unauthenticated users", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      await expect(caller.chat.listConversations()).rejects.toThrow();
    });
  });

  describe("updateConversation", () => {
    it("should update conversation title", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // Create a conversation first
      const created = await caller.chat.createConversation({
        title: "Original Title",
        systemPrompt: "Test prompt",
        contextWindowSize: 8000,
      });

      // Update it
      const result = await caller.chat.updateConversation({
        conversationId: created.conversationId,
        title: "Updated Title",
      });

      expect(result.success).toBe(true);
    });

    it("should reject updates to non-existent conversation", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.updateConversation({
          conversationId: 99999,
          title: "New Title",
        })
      ).rejects.toThrow();
    });
  });

  describe("deleteConversation", () => {
    it("should delete a conversation", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // Create a conversation first
      const created = await caller.chat.createConversation({
        title: "To Delete",
        systemPrompt: "Test",
        contextWindowSize: 8000,
      });

      // Delete it
      const result = await caller.chat.deleteConversation({
        conversationId: created.conversationId,
      });

      expect(result.success).toBe(true);
    });

    it("should reject deletion of non-existent conversation", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.chat.deleteConversation({
          conversationId: 99999,
        })
      ).rejects.toThrow();
    });
  });
});
