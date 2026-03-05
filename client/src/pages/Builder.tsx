import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Loader2, Save, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ResumeData } from "../../../drizzle/schema";
import { nanoid } from "nanoid";

const defaultResumeData: ResumeData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
  },
  education: [],
  experience: [],
  skills: [],
  projects: [],
  certifications: [],
};

export default function Builder() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [resumeData, setResumeData] = useState<ResumeData>(defaultResumeData);
  const [resumeTitle, setResumeTitle] = useState("My Resume");
  const [template, setTemplate] = useState<"modern" | "classic" | "creative">("modern");
  const [isSaving, setIsSaving] = useState(false);

  const createResumeMutation = trpc.resume.create.useMutation();
  const updateResumeMutation = trpc.resume.update.useMutation();

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleSaveResume = async () => {
    if (!resumeData.personalInfo.fullName) {
      toast.error("Please enter your full name");
      return;
    }

    setIsSaving(true);
    try {
      await createResumeMutation.mutateAsync({
        title: resumeTitle,
        resumeData,
        template,
      });
      toast.success("Resume saved successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error("Failed to save resume");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = () => {
    navigate(`/preview?data=${encodeURIComponent(JSON.stringify(resumeData))}&template=${template}`);
  };

  const updatePersonalInfo = (field: keyof typeof resumeData.personalInfo, value: string) => {
    setResumeData({
      ...resumeData,
      personalInfo: {
        ...resumeData.personalInfo,
        [field]: value,
      },
    });
  };

  const addEducation = () => {
    setResumeData({
      ...resumeData,
      education: [
        ...resumeData.education,
        {
          id: nanoid(),
          degree: "",
          university: "",
          graduationYear: "",
        },
      ],
    });
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setResumeData({
      ...resumeData,
      education: resumeData.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    });
  };

  const removeEducation = (id: string) => {
    setResumeData({
      ...resumeData,
      education: resumeData.education.filter((edu) => edu.id !== id),
    });
  };

  const addExperience = () => {
    setResumeData({
      ...resumeData,
      experience: [
        ...resumeData.experience,
        {
          id: nanoid(),
          companyName: "",
          role: "",
          startDate: "",
          endDate: "",
          currentlyWorking: false,
          description: "",
        },
      ],
    });
  };

  const updateExperience = (id: string, field: string, value: string | boolean) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const removeExperience = (id: string) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.filter((exp) => exp.id !== id),
    });
  };

  const addSkill = () => {
    setResumeData({
      ...resumeData,
      skills: [
        ...resumeData.skills,
        {
          id: nanoid(),
          skill: "",
        },
      ],
    });
  };

  const updateSkill = (id: string, field: string, value: string) => {
    setResumeData({
      ...resumeData,
      skills: resumeData.skills.map((skill) =>
        skill.id === id ? { ...skill, [field]: value } : skill
      ),
    });
  };

  const removeSkill = (id: string) => {
    setResumeData({
      ...resumeData,
      skills: resumeData.skills.filter((skill) => skill.id !== id),
    });
  };

  const addProject = () => {
    setResumeData({
      ...resumeData,
      projects: [
        ...resumeData.projects,
        {
          id: nanoid(),
          projectTitle: "",
          description: "",
          technologiesUsed: [],
          link: "",
        },
      ],
    });
  };

  const updateProject = (id: string, field: string, value: string | string[]) => {
    setResumeData({
      ...resumeData,
      projects: resumeData.projects.map((proj) =>
        proj.id === id ? { ...proj, [field]: value } : proj
      ),
    });
  };

  const removeProject = (id: string) => {
    setResumeData({
      ...resumeData,
      projects: resumeData.projects.filter((proj) => proj.id !== id),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Resume Builder</h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={handlePreview} variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSaveResume} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Resume
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Resume Title */}
            <Card>
              <CardHeader>
                <CardTitle>Resume Title</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={resumeTitle}
                  onChange={(e) => setResumeTitle(e.target.value)}
                  placeholder="e.g., Software Engineer Resume"
                />
              </CardContent>
            </Card>

            {/* Personal Info */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Full Name"
                  value={resumeData.personalInfo.fullName}
                  onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                />
                <Input
                  placeholder="Email"
                  type="email"
                  value={resumeData.personalInfo.email}
                  onChange={(e) => updatePersonalInfo("email", e.target.value)}
                />
                <Input
                  placeholder="Phone"
                  value={resumeData.personalInfo.phone}
                  onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                />
                <Input
                  placeholder="Location"
                  value={resumeData.personalInfo.location}
                  onChange={(e) => updatePersonalInfo("location", e.target.value)}
                />
                <Textarea
                  placeholder="Professional Summary (Optional)"
                  value={resumeData.personalInfo.summary || ""}
                  onChange={(e) => updatePersonalInfo("summary", e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Education */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Education</CardTitle>
                <Button onClick={addEducation} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {resumeData.education.map((edu) => (
                  <div key={edu.id} className="p-4 border border-slate-200 rounded-lg space-y-3">
                    <Input
                      placeholder="Degree"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                    />
                    <Input
                      placeholder="University"
                      value={edu.university}
                      onChange={(e) => updateEducation(edu.id, "university", e.target.value)}
                    />
                    <Input
                      placeholder="Graduation Year"
                      value={edu.graduationYear}
                      onChange={(e) => updateEducation(edu.id, "graduationYear", e.target.value)}
                    />
                    <Button
                      onClick={() => removeEducation(edu.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Experience */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Experience</CardTitle>
                <Button onClick={addExperience} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {resumeData.experience.map((exp) => (
                  <div key={exp.id} className="p-4 border border-slate-200 rounded-lg space-y-3">
                    <Input
                      placeholder="Company Name"
                      value={exp.companyName}
                      onChange={(e) => updateExperience(exp.id, "companyName", e.target.value)}
                    />
                    <Input
                      placeholder="Job Title"
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Start Date"
                        value={exp.startDate}
                        onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                      />
                      <Input
                        placeholder="End Date"
                        value={exp.endDate}
                        onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                        disabled={exp.currentlyWorking}
                      />
                    </div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={exp.currentlyWorking}
                        onChange={(e) => updateExperience(exp.id, "currentlyWorking", e.target.checked)}
                      />
                      <span className="text-sm">Currently working here</span>
                    </label>
                    <Textarea
                      placeholder="Description"
                      value={exp.description}
                      onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                      rows={3}
                    />
                    <Button
                      onClick={() => removeExperience(exp.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Skills</CardTitle>
                <Button onClick={addSkill} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {resumeData.skills.map((skill) => (
                  <div key={skill.id} className="flex gap-2">
                    <Input
                      placeholder="Skill"
                      value={skill.skill}
                      onChange={(e) => updateSkill(skill.id, "skill", e.target.value)}
                    />
                    <Button
                      onClick={() => removeSkill(skill.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Projects */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Projects</CardTitle>
                <Button onClick={addProject} size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {resumeData.projects.map((proj) => (
                  <div key={proj.id} className="p-4 border border-slate-200 rounded-lg space-y-3">
                    <Input
                      placeholder="Project Title"
                      value={proj.projectTitle}
                      onChange={(e) => updateProject(proj.id, "projectTitle", e.target.value)}
                    />
                    <Textarea
                      placeholder="Description"
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, "description", e.target.value)}
                      rows={2}
                    />
                    <Input
                      placeholder="Technologies (comma-separated)"
                      value={proj.technologiesUsed.join(", ")}
                      onChange={(e) =>
                        updateProject(proj.id, "technologiesUsed", e.target.value.split(",").map((t) => t.trim()))
                      }
                    />
                    <Input
                      placeholder="Project Link (Optional)"
                      value={proj.link || ""}
                      onChange={(e) => updateProject(proj.id, "link", e.target.value)}
                    />
                    <Button
                      onClick={() => removeProject(proj.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Template Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Template</CardTitle>
                <CardDescription>Choose your resume style</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {["modern", "classic", "creative"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTemplate(t as any)}
                    className={`w-full p-3 rounded-lg border-2 text-left font-medium transition-colors ${
                      template === t
                        ? "border-blue-600 bg-blue-50 text-blue-900"
                        : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
                    }`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Resume Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Education</span>
                  <span className="font-semibold">{resumeData.education.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Experience</span>
                  <span className="font-semibold">{resumeData.experience.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Skills</span>
                  <span className="font-semibold">{resumeData.skills.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Projects</span>
                  <span className="font-semibold">{resumeData.projects.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
