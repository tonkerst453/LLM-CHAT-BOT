import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { Conversation } from "@/lib/types";

interface SystemPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversation: Conversation;
  onUpdate: () => void;
}

export default function SystemPromptDialog({
  open,
  onOpenChange,
  conversation,
  onUpdate,
}: SystemPromptDialogProps) {
  const [title, setTitle] = useState(conversation.title);
  const [systemPrompt, setSystemPrompt] = useState(conversation.systemPrompt);
  const [contextWindowSize, setContextWindowSize] = useState(
    conversation.contextWindowSize
  );
  const [isSaving, setIsSaving] = useState(false);

  const updateConversationMutation = trpc.chat.updateConversation.useMutation();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateConversationMutation.mutateAsync({
        conversationId: conversation.id,
        title,
        systemPrompt,
        contextWindowSize,
      });

      onUpdate();
      onOpenChange(false);
      toast.success("Settings updated");
    } catch (error) {
      console.error("Failed to update conversation:", error);
      toast.error("Failed to update settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Conversation Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Title */}
          <div>
            <Label htmlFor="title" className="config-label">
              Conversation Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-refined"
              placeholder="Enter conversation title"
            />
          </div>

          {/* System Prompt */}
          <div>
            <Label htmlFor="systemPrompt" className="config-label">
              System Prompt
            </Label>
            <Textarea
              id="systemPrompt"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="config-textarea"
              placeholder="Enter system prompt to customize LLM behavior"
              rows={6}
            />
            <p className="text-xs text-foreground/50 mt-2">
              The system prompt defines how the AI assistant behaves and responds to your messages.
            </p>
          </div>

          {/* Context Window Size */}
          <div>
            <Label htmlFor="contextWindowSize" className="config-label">
              Context Window Size (tokens)
            </Label>
            <Input
              id="contextWindowSize"
              type="number"
              value={contextWindowSize}
              onChange={(e) => setContextWindowSize(Math.max(1000, parseInt(e.target.value) || 8000))}
              className="input-refined"
              min="1000"
              step="1000"
            />
            <p className="text-xs text-foreground/50 mt-2">
              Larger context windows allow the AI to remember more conversation history.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4">
            <Button
              onClick={() => onOpenChange(false)}
              variant="outline"
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="btn-refined btn-refined-primary"
              disabled={isSaving || !title.trim() || !systemPrompt.trim()}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
