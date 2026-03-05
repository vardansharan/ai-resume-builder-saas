import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, LayoutTemplate, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

type TemplateConfig = {
  id: "modern" | "classic" | "creative";
  name: string;
  description: string;
  badge?: string;
};

const templates: TemplateConfig[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean, ATS-friendly layout with bold section headings.",
    badge: "Most popular",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional resume layout with simple typography.",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Colorful, visually engaging layout for creative roles.",
  },
];

export default function Templates() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleUseTemplate = (id: (typeof templates)[number]["id"]) => {
    navigate(`/builder?template=${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to dashboard
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-slate-900">ResumeAI Templates</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Choose a template</h1>
            <p className="text-slate-600 mt-1">
              Pick a style that matches your profile. You can switch templates anytime in the
              builder.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map((template) => (
            <Card key={template.id} className="relative border-slate-200 hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <LayoutTemplate className="w-4 h-4 text-blue-600" />
                      {template.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {template.description}
                    </CardDescription>
                  </div>
                  {template.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {template.badge}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-32 rounded-md border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
                  Template preview
                </div>
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => handleUseTemplate(template.id)}
                >
                  Use {template.name} template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}

