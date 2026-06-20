import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import AnimatedBackground from "@/components/AnimatedBackground";

export default function Home() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const features = [
    {
      title: "Multiple Conversations",
      description: "Create and manage multiple chat sessions independently",
    },
    {
      title: "Custom System Prompts",
      description: "Customize AI behavior with personalized system prompts",
    },
    {
      title: "Context Management",
      description: "Intelligent token counting and context window management",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <AnimatedBackground />

      {/* Header */}
      <header className="border-b border-border bg-card/70 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary animate-float" />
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
          <h2 className="text-4xl font-bold text-foreground mb-4 animate-fade-in-up">
            Welcome to AI Chat
          </h2>
          <p
            className="text-lg text-foreground/70 mb-8 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            Experience elegant, refined conversations with an intelligent AI
            assistant. Create multiple conversations, customize system prompts,
            and manage your context window.
          </p>

          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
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
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="card-refined bg-card/70 backdrop-blur-md animate-fade-in-up hover:-translate-y-1 transition-transform duration-300"
                style={{ animationDelay: `${0.3 + index * 0.1}s` }}
              >
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-foreground/70">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
