import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Zap, FileText, Brain, Download, BarChart3, Sparkles, ArrowRight } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      window.location.href = getLoginUrl();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-lg text-slate-900">ResumeAI</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600">Welcome, {user?.name}</span>
                <Button onClick={() => navigate("/dashboard")} variant="outline" size="sm">
                  Dashboard
                </Button>
              </>
            ) : (
              <Button onClick={handleGetStarted} size="sm">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block mb-6 px-4 py-2 bg-blue-100 rounded-full">
            <p className="text-sm font-medium text-blue-900">✨ AI-Powered Resume Builder</p>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            Create ATS-Optimized Resumes in Minutes
          </h1>
          
          <p className="text-lg sm:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Leverage AI to craft professional, ATS-friendly resumes that get you noticed by recruiters. Generate tailored content, optimize for job descriptions, and download as PDF.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button onClick={handleGetStarted} size="lg" className="bg-blue-600 hover:bg-blue-700">
              Create Your Resume <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg">
              Watch Demo
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-8 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900">10K+</p>
              <p className="text-sm text-slate-600">Resumes Created</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900">95%</p>
              <p className="text-sm text-slate-600">ATS Pass Rate</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900">4.9★</p>
              <p className="text-sm text-slate-600">User Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Powerful Features</h2>
            <p className="text-lg text-slate-600">Everything you need to create a standout resume</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain className="w-6 h-6" />,
                title: "AI Content Generation",
                description: "Let AI rewrite your resume content to be more impactful and professional",
              },
              {
                icon: <BarChart3 className="w-6 h-6" />,
                title: "ATS Score Analysis",
                description: "Get real-time ATS scores and actionable suggestions to improve your resume",
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: "Professional Templates",
                description: "Choose from modern, classic, and creative templates designed by professionals",
              },
              {
                icon: <Download className="w-6 h-6" />,
                title: "PDF Export",
                description: "Download your resume as a high-quality PDF ready to send to employers",
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: "LinkedIn Summary",
                description: "Generate compelling LinkedIn summaries tailored to your profile",
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: "Cover Letter Generator",
                description: "Create customized cover letters for specific job applications",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="border-slate-200 hover:border-blue-300 transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-lg text-slate-600">Create your perfect resume in 4 simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                title: "Fill Your Info",
                description: "Enter your personal details, education, experience, and skills",
              },
              {
                step: "2",
                title: "AI Enhancement",
                description: "Let AI improve your content and optimize for ATS",
              },
              {
                step: "3",
                title: "Choose Template",
                description: "Select from professional templates that match your style",
              },
              {
                step: "4",
                title: "Download & Apply",
                description: "Download as PDF and start applying to your dream jobs",
              },
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 text-center">{item.description}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-6 -right-4 w-8 h-0.5 bg-blue-200" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Simple Pricing</h2>
            <p className="text-lg text-slate-600">Start free, upgrade when you need more</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            {/* Free Plan */}
            <Card className="border-slate-200 relative">
              <CardHeader>
                <CardTitle className="text-2xl">Free</CardTitle>
                <CardDescription>Perfect for getting started</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <p className="text-3xl font-bold text-slate-900">₹0</p>
                  <p className="text-sm text-slate-600">Forever free</p>
                </div>
                <ul className="space-y-3 mb-6">
                  {[
                    "1 Resume",
                    "Basic Templates",
                    "Manual Content Editing",
                    "PDF Download",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="w-full" onClick={handleGetStarted}>
                  Get Started
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="border-blue-300 bg-gradient-to-br from-blue-50 to-white relative ring-1 ring-blue-200">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                Popular
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">Pro</CardTitle>
                <CardDescription>For serious job seekers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <p className="text-3xl font-bold text-slate-900">₹199<span className="text-sm text-slate-600">/month</span></p>
                  <p className="text-sm text-slate-600">Billed monthly</p>
                </div>
                <ul className="space-y-3 mb-6">
                  {[
                    "Unlimited Resumes",
                    "Premium Templates",
                    "AI Content Generation",
                    "ATS Score Analysis",
                    "LinkedIn Summary Generator",
                    "Cover Letter Generator",
                    "Priority Support",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleGetStarted}>
                  Start Free Trial
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Land Your Dream Job?</h2>
          <p className="text-lg mb-8 text-blue-100">Create your ATS-optimized resume today and start applying with confidence.</p>
          <Button onClick={handleGetStarted} size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-slate-50">
            Create Your Resume Now <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-slate-900">ResumeAI</span>
              </div>
              <p className="text-sm text-slate-600">AI-powered resume builder for job seekers</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">Features</a></li>
                <li><a href="#" className="hover:text-blue-600">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-600">Templates</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">About</a></li>
                <li><a href="#" className="hover:text-blue-600">Blog</a></li>
                <li><a href="#" className="hover:text-blue-600">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">Privacy</a></li>
                <li><a href="#" className="hover:text-blue-600">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-8 text-center text-sm text-slate-600">
            <p>&copy; 2026 ResumeAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
