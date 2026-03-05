import { AIChatBox } from "@/components/AIChatBox";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function Ai() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to home
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-slate-900">AI Career Assistant</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Chat with AI
            </CardTitle>
            <CardDescription>
              Ask questions about your resume, career path, or interview preparation. The assistant
              uses the same AI stack as the resume generator.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[600px]">
            <AIChatBox
              api="/api/chat"
              chatId="career-assistant"
              initialMessages={[]}
              emptyStateMessage="How can I help you with your resume or career today?"
              suggestedPrompts={[
                "Rewrite my resume summary for a senior engineer role",
                "How can I improve my ATS score?",
                "Suggest bullet points for my last job",
                "Help me prepare for a frontend interview",
              ]}
              height="520px"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => navigate("/builder")}>
            Go to Resume Builder
          </Button>
        </div>
      </main>
    </div>
  );
}

