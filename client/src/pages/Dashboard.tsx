import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Plus, FileText, Edit2, Trash2, Download, Eye, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [selectedResume, setSelectedResume] = useState<number | null>(null);

  const { data: resumes, isLoading, refetch } = trpc.resume.list.useQuery();
  const deleteResumeMutation = trpc.resume.delete.useMutation();

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const handleCreateResume = () => {
    navigate("/builder");
  };

  const handleEditResume = (id: number) => {
    navigate(`/builder?id=${id}`);
  };

  const handleDeleteResume = async (id: number) => {
    if (confirm("Are you sure you want to delete this resume?")) {
      try {
        await deleteResumeMutation.mutateAsync({ id });
        toast.success("Resume deleted successfully");
        refetch();
      } catch (error) {
        toast.error("Failed to delete resume");
      }
    }
  };

  const handleViewResume = (id: number) => {
    navigate(`/resume/${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">My Resumes</h1>
              <p className="text-slate-600 mt-1">Manage and create your professional resumes</p>
            </div>
            <Button onClick={handleCreateResume} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create New Resume
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : !resumes || resumes.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-300">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-12 h-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No resumes yet</h3>
              <p className="text-slate-600 mb-6">Create your first resume to get started</p>
              <Button onClick={handleCreateResume} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Resume
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => (
              <Card key={resume.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{resume.title}</CardTitle>
                      <CardDescription>
                        {resume.template === "modern" && "Modern Template"}
                        {resume.template === "classic" && "Classic Template"}
                        {resume.template === "creative" && "Creative Template"}
                      </CardDescription>
                    </div>
                    {resume.atsScore && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{resume.atsScore}</div>
                        <div className="text-xs text-slate-600">ATS Score</div>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-slate-600 mb-4">
                    Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleViewResume(resume.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button
                      onClick={() => handleEditResume(resume.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeleteResume(resume.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
