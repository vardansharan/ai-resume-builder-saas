import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { LogIn, ArrowLeft, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function Login() {
  const [, navigate] = useLocation();
  const loginUrl = getLoginUrl();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to home
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-slate-900">ResumeAI</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-lg mx-auto">
          <Card className="shadow-lg border-slate-200">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-slate-900">
                Sign in to ResumeAI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm text-slate-600">
                You&apos;ll be redirected to our secure authentication portal. After signing in,
                you&apos;ll be brought back here automatically.
              </p>
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
                asChild
              >
                <a href={loginUrl}>
                  <LogIn className="w-4 h-4 mr-2" />
                  Continue to secure login
                </a>
              </Button>
              <p className="text-xs text-slate-500">
                We never share your data with third parties. Authentication is handled via our
                OAuth provider and tied to your account.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

