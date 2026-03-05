import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Download, ArrowLeft, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import { ResumeData } from "../../../drizzle/schema";

export default function ResumePreview() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [template, setTemplate] = useState<"modern" | "classic" | "creative">("modern");
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);

  // Get resume ID from URL
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/resume\/(\d+)/);
    if (match) {
      setResumeId(parseInt(match[1], 10));
    }
  }, []);

  const { data: resume, isLoading } = trpc.resume.getById.useQuery(
    { id: resumeId! },
    { enabled: !!resumeId && isAuthenticated }
  );

  useEffect(() => {
    if (resume) {
      setResumeData(resume.resumeData as ResumeData);
      setTemplate((resume.template as any) || "modern");
    }
  }, [resume]);

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div className="min-h-screen bg-slate-100">
        <div className="border-b border-slate-300 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Button onClick={() => navigate("/dashboard")} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600">Resume not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleDownloadPDF = () => {
    if (!resumeData) return;

    const doc = new jsPDF();
    let y = 15;

    const addSectionTitle = (title: string) => {
      if (y > 270) {
        doc.addPage();
        y = 15;
      }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(title, 10, y);
      y += 6;
      doc.setFont("helvetica", "normal");
    };

    const addParagraph = (text: string) => {
      if (!text) return;
      const lines = doc.splitTextToSize(text, 180) as string[];
      lines.forEach((line: string) => {
        if (y > 280) {
          doc.addPage();
          y = 15;
        }
        doc.text(line, 10, y);
        y += 6;
      });
      y += 2;
    };

    // Header
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    const name = resumeData.personalInfo.fullName || "Your Name";
    doc.text(name, 10, y);
    y += 8;

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    const contactParts = [
      resumeData.personalInfo.email,
      resumeData.personalInfo.phone,
      resumeData.personalInfo.location,
    ].filter(Boolean);
    if (contactParts.length) {
      doc.text(contactParts.join(" • "), 10, y);
      y += 8;
    }

    // Summary
    if (resumeData.personalInfo.summary) {
      addSectionTitle("Professional Summary");
      addParagraph(resumeData.personalInfo.summary);
    }

    // Experience
    if (resumeData.experience && resumeData.experience.length > 0) {
      addSectionTitle("Experience");
      resumeData.experience.forEach(exp => {
        const line = `${exp.role} — ${exp.companyName}`;
        if (y > 275) {
          doc.addPage();
          y = 15;
        }
        doc.setFont("helvetica", "bold");
        doc.text(line, 10, y);
        doc.setFont("helvetica", "normal");
        y += 6;

        const dates = `${exp.startDate} - ${exp.currentlyWorking ? "Present" : exp.endDate}`;
        doc.text(dates, 10, y);
        y += 6;

        if (exp.description) {
          addParagraph(exp.description);
        }
      });
    }

    // Education
    if (resumeData.education && resumeData.education.length > 0) {
      addSectionTitle("Education");
      resumeData.education.forEach(edu => {
        if (y > 275) {
          doc.addPage();
          y = 15;
        }
        doc.setFont("helvetica", "bold");
        doc.text(edu.degree, 10, y);
        y += 6;
        doc.setFont("helvetica", "normal");
        const line = `${edu.university} — ${edu.graduationYear}`;
        doc.text(line, 10, y);
        y += 8;
      });
    }

    // Skills
    if (resumeData.skills && resumeData.skills.length > 0) {
      addSectionTitle("Skills");
      const skillsLine = resumeData.skills.map(s => s.skill).join(" • ");
      addParagraph(skillsLine);
    }

    // Projects
    if (resumeData.projects && resumeData.projects.length > 0) {
      addSectionTitle("Projects");
      resumeData.projects.forEach(proj => {
        if (y > 275) {
          doc.addPage();
          y = 15;
        }
        doc.setFont("helvetica", "bold");
        doc.text(proj.projectTitle, 10, y);
        y += 6;
        doc.setFont("helvetica", "normal");
        if (proj.description) {
          addParagraph(proj.description);
        }
        if (proj.technologiesUsed && proj.technologiesUsed.length > 0) {
          addParagraph(`Technologies: ${proj.technologiesUsed.join(", ")}`);
        }
      });
    }

    const fileSafeName = name.toLowerCase().replace(/\s+/g, "-") || "resume";
    doc.save(`${fileSafeName}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <div className="border-b border-slate-300 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Button onClick={() => navigate("/dashboard")} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex gap-2">
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as any)}
              className="px-3 py-2 border border-slate-300 rounded-md text-sm"
            >
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
              <option value="creative">Creative</option>
            </select>
            <Button onClick={handleDownloadPDF} className="bg-blue-600 hover:bg-blue-700">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-12 min-h-screen">
          {/* Modern Template */}
          {template === "modern" && (
            <div className="space-y-6 max-w-4xl">
              <div className="border-b-2 border-blue-600 pb-6">
                <h1 className="text-4xl font-bold text-slate-900">
                  {resumeData?.personalInfo.fullName || "Your Name"}
                </h1>
                <div className="flex gap-4 text-sm text-slate-600 mt-2 flex-wrap">
                  {resumeData?.personalInfo.email && <span>{resumeData.personalInfo.email}</span>}
                  {resumeData?.personalInfo.phone && <span>•</span>}
                  {resumeData?.personalInfo.phone && <span>{resumeData.personalInfo.phone}</span>}
                  {resumeData?.personalInfo.location && <span>•</span>}
                  {resumeData?.personalInfo.location && <span>{resumeData.personalInfo.location}</span>}
                </div>
              </div>

              {resumeData?.personalInfo.summary && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Professional Summary</h2>
                  <p className="text-slate-700 leading-relaxed">{resumeData.personalInfo.summary}</p>
                </div>
              )}

              {resumeData?.experience && resumeData.experience.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-3">Experience</h2>
                  <div className="space-y-4">
                    {resumeData.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-slate-900">{exp.role}</h3>
                            <p className="text-slate-600">{exp.companyName}</p>
                          </div>
                          <span className="text-sm text-slate-600 whitespace-nowrap ml-4">
                            {exp.startDate} - {exp.currentlyWorking ? "Present" : exp.endDate}
                          </span>
                        </div>
                        <p className="text-slate-700 mt-2 whitespace-pre-wrap">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.education && resumeData.education.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-3">Education</h2>
                  <div className="space-y-3">
                    {resumeData.education.map((edu) => (
                      <div key={edu.id}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-slate-900">{edu.degree}</h3>
                            <p className="text-slate-600">{edu.university}</p>
                          </div>
                          <span className="text-sm text-slate-600">{edu.graduationYear}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.skills && resumeData.skills.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-3">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="px-3 py-1 bg-blue-100 text-blue-900 rounded-full text-sm font-medium"
                      >
                        {skill.skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.projects && resumeData.projects.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-3">Projects</h2>
                  <div className="space-y-4">
                    {resumeData.projects.map((proj) => (
                      <div key={proj.id}>
                        <h3 className="font-semibold text-slate-900">{proj.projectTitle}</h3>
                        <p className="text-slate-700 mt-1 whitespace-pre-wrap">{proj.description}</p>
                        {proj.technologiesUsed && proj.technologiesUsed.length > 0 && (
                          <p className="text-sm text-slate-600 mt-2">
                            <span className="font-medium">Technologies:</span> {proj.technologiesUsed.join(", ")}
                          </p>
                        )}
                        {proj.link && (
                          <p className="text-sm text-blue-600 mt-1">
                            <a href={proj.link} target="_blank" rel="noopener noreferrer">
                              {proj.link}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Classic Template */}
          {template === "classic" && (
            <div className="space-y-4 max-w-4xl text-sm">
              <div className="text-center pb-4 border-b-2 border-slate-300">
                <h1 className="text-3xl font-bold text-slate-900">
                  {resumeData?.personalInfo.fullName || "Your Name"}
                </h1>
                <div className="text-slate-600 mt-1">
                  {resumeData?.personalInfo.email} | {resumeData?.personalInfo.phone} |{" "}
                  {resumeData?.personalInfo.location}
                </div>
              </div>

              {resumeData?.personalInfo.summary && (
                <div>
                  <h2 className="font-bold text-slate-900 uppercase text-xs tracking-wide">Objective</h2>
                  <p className="text-slate-700 mt-1">{resumeData.personalInfo.summary}</p>
                </div>
              )}

              {resumeData?.experience && resumeData.experience.length > 0 && (
                <div>
                  <h2 className="font-bold text-slate-900 uppercase text-xs tracking-wide">Experience</h2>
                  <div className="space-y-2 mt-1">
                    {resumeData.experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="font-semibold text-slate-900">
                          {exp.role} - {exp.companyName}
                        </div>
                        <div className="text-slate-600">
                          {exp.startDate} - {exp.currentlyWorking ? "Present" : exp.endDate}
                        </div>
                        <p className="text-slate-700 whitespace-pre-wrap">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.education && resumeData.education.length > 0 && (
                <div>
                  <h2 className="font-bold text-slate-900 uppercase text-xs tracking-wide">Education</h2>
                  <div className="space-y-1 mt-1">
                    {resumeData.education.map((edu) => (
                      <div key={edu.id}>
                        <div className="font-semibold text-slate-900">{edu.degree}</div>
                        <div className="text-slate-600">
                          {edu.university} - {edu.graduationYear}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.skills && resumeData.skills.length > 0 && (
                <div>
                  <h2 className="font-bold text-slate-900 uppercase text-xs tracking-wide">Skills</h2>
                  <p className="text-slate-700 mt-1">
                    {resumeData.skills.map((s) => s.skill).join(" • ")}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Creative Template */}
          {template === "creative" && (
            <div className="space-y-6 max-w-4xl">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8 rounded-lg">
                <h1 className="text-4xl font-bold mb-2">
                  {resumeData?.personalInfo.fullName || "Your Name"}
                </h1>
                <div className="flex gap-4 text-blue-100 flex-wrap">
                  {resumeData?.personalInfo.email && <span>{resumeData.personalInfo.email}</span>}
                  {resumeData?.personalInfo.phone && <span>•</span>}
                  {resumeData?.personalInfo.phone && <span>{resumeData.personalInfo.phone}</span>}
                  {resumeData?.personalInfo.location && <span>•</span>}
                  {resumeData?.personalInfo.location && <span>{resumeData.personalInfo.location}</span>}
                </div>
              </div>

              {resumeData?.personalInfo.summary && (
                <div className="bg-slate-50 p-6 rounded-lg border-l-4 border-blue-600">
                  <p className="text-slate-700 leading-relaxed">{resumeData.personalInfo.summary}</p>
                </div>
              )}

              {resumeData?.experience && resumeData.experience.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-2 border-b-2 border-blue-600">
                    Experience
                  </h2>
                  <div className="space-y-4">
                    {resumeData.experience.map((exp) => (
                      <div key={exp.id} className="border-l-4 border-blue-300 pl-4">
                        <h3 className="font-bold text-slate-900">{exp.role}</h3>
                        <p className="text-blue-600 font-medium">{exp.companyName}</p>
                        <p className="text-sm text-slate-600">
                          {exp.startDate} - {exp.currentlyWorking ? "Present" : exp.endDate}
                        </p>
                        <p className="text-slate-700 mt-2 whitespace-pre-wrap">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resumeData?.skills && resumeData.skills.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-2 border-b-2 border-blue-600">
                    Skills
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {resumeData.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200"
                      >
                        <p className="font-medium text-slate-900">{skill.skill}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
