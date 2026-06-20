import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Edit2, Check, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import type { Conversation } from "@/lib/types";

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedConversationId: number | null;
  onSelectConversation: (id: number) => void;
  onCreateConversation: () => void;
  onDeleteConversation: (id: number) => void;
  onConversationUpdated?: () => void;
}

export default function ChatSidebar({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onCreateConversation,
  onDeleteConversation,
  onConversationUpdated,
}: ChatSidebarProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const updateConversationMutation = trpc.chat.updateConversation.useMutation();

  const handleStartEdit = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const handleSaveEdit = async (conversationId: number) => {
    if (!editingTitle.trim()) return;

    try {
      await updateConversationMutation.mutateAsync({
        conversationId,
        title: editingTitle,
      });

      setEditingId(null);
      setEditingTitle("");
      onConversationUpdated?.();
      toast.success("Conversation renamed");
    } catch (error) {
      console.error("Failed to rename conversation:", error);
      toast.error("Failed to rename conversation");
    }
  };

  return (
    <div className="sidebar-refined w-64 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <Button
          onClick={onCreateConversation}
          className="w-full btn-refined btn-refined-primary justify-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-sidebar-foreground/60 text-sm">
            No conversations yet
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`conversation-item group ${
                  selectedConversationId === conversation.id
                    ? "conversation-item-active"
                    : ""
                }`}
                onClick={() => onSelectConversation(conversation.id)}
              >
                {editingId === conversation.id ? (
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <Input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="flex-1 h-8 text-sm"
                      autoFocus
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveEdit(conversation.id);
                      }}
                      className="p-1 hover:bg-sidebar-accent rounded transition-colors"
                      title="Save"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancelEdit();
                      }}
                      className="p-1 hover:bg-destructive/20 rounded transition-colors"
                      title="Cancel"
                    >
                      <X className="w-3 h-3 text-destructive" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="truncate text-sm font-medium">
                      {conversation.title}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(conversation);
                        }}
                        className="p-1 hover:bg-sidebar-accent rounded transition-colors"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Are you sure you want to delete this conversation?")) {
                          onDeleteConversation(conversation.id);
                        }
                      }}
                      className="p-1 hover:bg-destructive/20 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/60">
        <p>Context window: 8000 tokens</p>
      </div>
    </div>
  );
}
