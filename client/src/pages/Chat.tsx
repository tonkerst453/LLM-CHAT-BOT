import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Streamdown } from "streamdown";
import { Send, Plus, Settings, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import ChatSidebar from "@/components/ChatSidebar";
import SystemPromptDialog from "@/components/SystemPromptDialog";
import AnimatedBackground from "@/components/AnimatedBackground";

export default function Chat() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedConversationId, setSelectedConversationId] = useState<
    number | null
  >(null);
  const [messageInput, setMessageInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSystemPromptDialog, setShowSystemPromptDialog] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  // Fetch conversations list
  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    error: conversationsError,
  } = trpc.chat.listConversations.useQuery();

  // Show error toast for conversations fetch
  useEffect(() => {
    if (conversationsError) {
      toast.error("Failed to load conversations");
    }
  }, [conversationsError]);

  // Fetch current conversation with messages
  const {
    data: conversationData,
    isLoading: isLoadingConversation,
    error: conversationError,
  } = trpc.chat.getConversation.useQuery(
    { conversationId: selectedConversationId! },
    { enabled: !!selectedConversationId }
  );

  // Show error toast for conversation fetch
  useEffect(() => {
    if (conversationError) {
      toast.error("Failed to load conversation");
    }
  }, [conversationError]);

  // Send message mutation
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();

  // Create conversation mutation
  const createConversationMutation = trpc.chat.createConversation.useMutation();

  // Delete conversation mutation
  const deleteConversationMutation = trpc.chat.deleteConversation.useMutation();

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationData?.messages]);

  // Auto-select first conversation on load
  useEffect(() => {
    if (conversations.length > 0 && !selectedConversationId) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [conversations, selectedConversationId]);

  const handleCreateConversation = async () => {
    try {
      const result = await createConversationMutation.mutateAsync({
        title: "New Conversation",
        systemPrompt: "You are a helpful, intelligent assistant.",
        contextWindowSize: 8000,
      });

      if (result.conversationId) {
        // Invalidate to refresh list with new conversation
        await utils.chat.listConversations.invalidate();
        setSelectedConversationId(result.conversationId);
        toast.success("Conversation created");
      }
    } catch (error) {
      console.error("Failed to create conversation:", error);
      toast.error("Failed to create conversation");
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversationId || isLoading) return;

    const message = messageInput;
    setMessageInput("");
    setIsLoading(true);

    try {
      // Optimistic update: add user message to cache immediately
      const previousData = utils.chat.getConversation.getData({
        conversationId: selectedConversationId,
      });

      if (previousData) {
        utils.chat.getConversation.setData(
          { conversationId: selectedConversationId },
          {
            ...previousData,
            messages: [
              ...previousData.messages,
              {
                id: Date.now(),
                conversationId: selectedConversationId,
                role: "user",
                content: message,
                tokenCount: Math.ceil(message.length / 4),
                createdAt: new Date(),
              },
            ],
          }
        );
      }

      await sendMessageMutation.mutateAsync({
        conversationId: selectedConversationId,
        message,
      });

      // Refetch conversation to get updated messages with assistant response
      await utils.chat.getConversation.invalidate({
        conversationId: selectedConversationId,
      });
      toast.success("Message sent");
    } catch (error) {
      console.error("Failed to send message:", error);
      setMessageInput(message); // Restore message on error
      // Invalidate to revert optimistic update
      await utils.chat.getConversation.invalidate({
        conversationId: selectedConversationId,
      });
      toast.error("Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConversation = async (conversationId: number) => {
    try {
      // Optimistic update: remove from list immediately
      const previousData = utils.chat.listConversations.getData();
      if (previousData) {
        utils.chat.listConversations.setData(
          undefined,
          previousData.filter(c => c.id !== conversationId)
        );
      }

      await deleteConversationMutation.mutateAsync({ conversationId });

      // Clear selection if deleted conversation was selected
      if (selectedConversationId === conversationId) {
        setSelectedConversationId(null);
      }
      toast.success("Conversation deleted");
    } catch (error) {
      console.error("Failed to delete conversation:", error);
      // Invalidate to revert optimistic update
      await utils.chat.listConversations.invalidate();
      toast.error("Failed to delete conversation");
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-foreground/60">Please log in to use the chat.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-transparent">
      <AnimatedBackground density={45} />
      {/* Sidebar */}
      <ChatSidebar
        conversations={conversations}
        selectedConversationId={selectedConversationId}
        onSelectConversation={setSelectedConversationId}
        onCreateConversation={handleCreateConversation}
        onDeleteConversation={handleDeleteConversation}
        onConversationUpdated={() => {
          utils.chat.listConversations.invalidate();
          if (selectedConversationId) {
            utils.chat.getConversation.invalidate({
              conversationId: selectedConversationId,
            });
          }
        }}
      />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {selectedConversationId && conversationData ? (
          <>
            {/* Header */}
            <div className="border-b border-border bg-card/70 backdrop-blur-md px-6 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-foreground">
                  {conversationData.conversation.title}
                </h1>
                <p className="text-xs text-foreground/50 mt-1">
                  Context window:{" "}
                  {conversationData.conversation.contextWindowSize} tokens
                </p>
              </div>
              <button
                onClick={() => setShowSystemPromptDialog(true)}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
                title="Edit system prompt"
              >
                <Settings className="w-5 h-5 text-foreground/70" />
              </button>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {conversationData.messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <p className="text-foreground/60 mb-2">No messages yet</p>
                    <p className="text-sm text-foreground/40">
                      Start a conversation by typing a message below
                    </p>
                  </div>
                </div>
              ) : (
                conversationData.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex animate-fade-in-up ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`message-bubble ${
                        msg.role === "user"
                          ? "message-bubble-user"
                          : "message-bubble-assistant"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <Streamdown>{msg.content}</Streamdown>
                      ) : (
                        <p>{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="message-bubble message-bubble-assistant">
                    <div className="loading-dots">
                      <div className="loading-dot"></div>
                      <div className="loading-dot"></div>
                      <div className="loading-dot"></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="chat-input-area">
              <div className="flex gap-3">
                <Input
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type your message... (Shift+Enter for new line)"
                  disabled={isLoading}
                  className="input-refined flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !messageInput.trim()}
                  className="btn-refined btn-refined-primary px-6"
                >
                  {isLoading ? (
                    <Spinner className="w-4 h-4" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : isLoadingConversations ? (
          <div className="flex-1 flex items-center justify-center">
            <Spinner className="w-8 h-8" />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <Plus className="w-12 h-12 text-foreground/30 mb-4" />
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              No conversation selected
            </h2>
            <p className="text-foreground/60 mb-6">
              Create a new conversation or select one from the sidebar
            </p>
            <Button
              onClick={handleCreateConversation}
              className="btn-refined btn-refined-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Conversation
            </Button>
          </div>
        )}
      </div>

      {/* System Prompt Dialog */}
      {selectedConversationId && conversationData && (
        <SystemPromptDialog
          open={showSystemPromptDialog}
          onOpenChange={setShowSystemPromptDialog}
          conversation={conversationData.conversation}
          onUpdate={() => {
            utils.chat.getConversation.invalidate({
              conversationId: selectedConversationId,
            });
            utils.chat.listConversations.invalidate();
          }}
        />
      )}
    </div>
  );
}
