import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">AI Chat</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-foreground/70">{user?.name}</span>
                <Button
                  onClick={() => setLocation("/chat")}
                  className="btn-refined btn-refined-primary"
                >
                  Open Chat
                </Button>
                <Button onClick={logout} variant="outline">
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  window.location.href = getLoginUrl();
                }}
                className="btn-refined btn-refined-primary"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-2xl px-4">
          <h2 className="text-4xl font-bold text-foreground mb-4">Welcome to AI Chat</h2>
          <p className="text-lg text-foreground/70 mb-8">
            Experience elegant, refined conversations with an intelligent AI assistant. Create
            multiple conversations, customize system prompts, and manage your context window.
          </p>

          {isAuthenticated ? (
            <Button
              onClick={() => setLocation("/chat")}
              className="btn-refined btn-refined-primary px-8 py-3 text-lg"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Start Chatting
            </Button>
          ) : (
            <Button
              onClick={() => {
                window.location.href = getLoginUrl();
              }}
              className="btn-refined btn-refined-primary px-8 py-3 text-lg"
            >
              Get Started
            </Button>
          )}

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="card-refined">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Multiple Conversations
              </h3>
              <p className="text-foreground/70">
                Create and manage multiple chat sessions independently
              </p>
            </div>
            <div className="card-refined">
              <h3 className="text-lg font-semibold text-foreground mb-2">Custom System Prompts</h3>
              <p className="text-foreground/70">
                Customize AI behavior with personalized system prompts
              </p>
            </div>
            <div className="card-refined">
              <h3 className="text-lg font-semibold text-foreground mb-2">Context Management</h3>
              <p className="text-foreground/70">
                Intelligent token counting and context window management
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
