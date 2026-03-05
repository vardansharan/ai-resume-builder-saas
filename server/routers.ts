import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { createResume, getResumesByUserId, getResumeById, updateResume, deleteResume, recordDownload, getFreePlan, getUserSubscription, createUserSubscription, getDb } from "./db";
import { ResumeData } from "../drizzle/schema";

// Validation schemas
const resumeDataSchema = z.object({
  personalInfo: z.object({
    fullName: z.string(),
    email: z.string().email(),
    phone: z.string(),
    location: z.string(),
    summary: z.string().optional(),
  }),
  education: z.array(z.object({
    id: z.string(),
    degree: z.string(),
    university: z.string(),
    graduationYear: z.string(),
    gpa: z.string().optional(),
  })),
  experience: z.array(z.object({
    id: z.string(),
    companyName: z.string(),
    role: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    currentlyWorking: z.boolean(),
    description: z.string(),
  })),
  skills: z.array(z.object({
    id: z.string(),
    skill: z.string(),
    proficiency: z.string().optional(),
  })),
  projects: z.array(z.object({
    id: z.string(),
    projectTitle: z.string(),
    description: z.string(),
    technologiesUsed: z.array(z.string()),
    link: z.string().optional(),
  })),
  certifications: z.array(z.object({
    id: z.string(),
    certificationName: z.string(),
    issuer: z.string(),
    issueDate: z.string(),
    expiryDate: z.string().optional(),
  })),
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Resume management procedures
  resume: router({
    // Create a new resume
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1, "Resume title is required"),
        resumeData: resumeDataSchema,
        template: z.enum(["modern", "classic", "creative"]).default("modern"),
      }))
      .mutation(async ({ ctx, input }) => {
        const resume = await createResume({
          userId: ctx.user.id,
          title: input.title,
          template: input.template,
          resumeData: input.resumeData as ResumeData,
        });
        return resume;
      }),

    // Get all resumes for current user
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getResumesByUserId(ctx.user.id);
    }),

    // Get single resume by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const resume = await getResumeById(input.id);
        if (!resume || resume.userId !== ctx.user.id) {
          throw new Error("Resume not found or unauthorized");
        }
        return resume;
      }),

    // Update resume
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        resumeData: resumeDataSchema.optional(),
        template: z.enum(["modern", "classic", "creative"]).optional(),
        atsScore: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await getResumeById(input.id);
        if (!existing || existing.userId !== ctx.user.id) {
          throw new Error("Resume not found or unauthorized");
        }
        
        const updated = await updateResume(input.id, {
          title: input.title,
          resumeData: input.resumeData as ResumeData | undefined,
          template: input.template,
          atsScore: input.atsScore,
        });
        return updated;
      }),

    // Delete resume
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const existing = await getResumeById(input.id);
        if (!existing || existing.userId !== ctx.user.id) {
          throw new Error("Resume not found or unauthorized");
        }
        
        return await deleteResume(input.id);
      }),

    // Record download
    recordDownload: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const resume = await getResumeById(input.id);
        if (!resume || resume.userId !== ctx.user.id) {
          throw new Error("Resume not found or unauthorized");
        }
        
        return await recordDownload(input.id);
      }),
  }),

  // AI generation procedures
  ai: router({
    // Generate resume content using AI
    generateResume: protectedProcedure
      .input(z.object({
        jobDescription: z.string(),
        resumeData: resumeDataSchema,
      }))
      .mutation(async ({ input }) => {
        // Call Groq API for resume generation
        const groqKey = process.env.GROQ_API_KEY;
        
        if (!groqKey) {
          // Return mock response if API key is missing
          return {
            summary: "Experienced professional with strong background in technology and project management. Proven track record of delivering high-quality results and leading cross-functional teams.",
            skills: [...input.resumeData.skills, { id: "new-1", skill: "Leadership", proficiency: "Expert" }],
            experience: input.resumeData.experience,
            projects: input.resumeData.projects,
            education: input.resumeData.education,
          };
        }

        try {
          const prompt = `You are a professional resume writer. Based on the following job description and user's resume data, generate an improved resume content that is ATS-optimized and tailored to the job.

Job Description:
${input.jobDescription}

Current Resume Data:
${JSON.stringify(input.resumeData, null, 2)}

Please provide an improved version with:
1. A compelling professional summary
2. Relevant skills highlighted
3. Experience descriptions rewritten to match job requirements
4. Projects that demonstrate relevant expertise
5. Education details

Return the response as a JSON object with keys: summary, skills, experience, projects, education`;

          const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "llama3-70b-8192",
              messages: [
                {
                  role: "user",
                  content: prompt,
                },
              ],
              temperature: 0.7,
              max_tokens: 2000,
            }),
          });

          if (!response.ok) {
            console.error("Groq API error:", response.statusText);
            // Return mock response on error
            return {
              summary: "Experienced professional with strong background in technology and project management.",
              skills: input.resumeData.skills,
              experience: input.resumeData.experience,
              projects: input.resumeData.projects,
              education: input.resumeData.education,
            };
          }

          const data = await response.json() as any;
          const content = data.choices?.[0]?.message?.content || "";
          
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              return JSON.parse(jsonMatch[0]);
            }
          } catch (e) {
            console.error("Failed to parse AI response:", e);
          }

          return {
            summary: content,
            skills: input.resumeData.skills,
            experience: input.resumeData.experience,
            projects: input.resumeData.projects,
            education: input.resumeData.education,
          };
        } catch (error) {
          console.error("Error calling Groq API:", error);
          // Return mock response on error
          return {
            summary: "Experienced professional with strong background in technology and project management.",
            skills: input.resumeData.skills,
            experience: input.resumeData.experience,
            projects: input.resumeData.projects,
            education: input.resumeData.education,
          };
        }
      }),

    // Calculate ATS score
    calculateAtsScore: protectedProcedure
      .input(z.object({
        resumeData: resumeDataSchema,
        jobDescription: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const groqKey = process.env.GROQ_API_KEY;
        
        if (!groqKey) {
          // Return mock score if API key is missing
          return {
            score: 78,
            suggestions: [
              "Add more quantifiable achievements",
              "Include relevant keywords from job description",
              "Improve formatting and spacing",
            ],
          };
        }

        try {
          const prompt = `You are an ATS (Applicant Tracking System) expert. Analyze the following resume data and provide an ATS score (0-100) and suggestions for improvement.

Resume Data:
${JSON.stringify(input.resumeData, null, 2)}

${input.jobDescription ? `Job Description:\n${input.jobDescription}` : ""}

Provide your response as a JSON object with:
1. score: number (0-100)
2. suggestions: array of strings (3-5 suggestions)`;

          const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "llama3-70b-8192",
              messages: [
                {
                  role: "user",
                  content: prompt,
                },
              ],
              temperature: 0.5,
              max_tokens: 1000,
            }),
          });

          if (!response.ok) {
            return {
              score: 75,
              suggestions: [
                "Add more quantifiable achievements",
                "Include relevant keywords",
              ],
            };
          }

          const data = await response.json() as any;
          const content = data.choices?.[0]?.message?.content || "";
          
          try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              return JSON.parse(jsonMatch[0]);
            }
          } catch (e) {
            console.error("Failed to parse ATS score response:", e);
          }

          return {
            score: 75,
            suggestions: ["Improve resume formatting", "Add more details to experience"],
          };
        } catch (error) {
          console.error("Error calculating ATS score:", error);
          return {
            score: 70,
            suggestions: ["Add more quantifiable achievements", "Include relevant keywords"],
          };
        }
      }),

    // Generate LinkedIn summary
    generateLinkedInSummary: protectedProcedure
      .input(z.object({
        resumeData: resumeDataSchema,
      }))
      .mutation(async ({ input }) => {
        const groqKey = process.env.GROQ_API_KEY;
        
        if (!groqKey) {
          return {
            summary: "Results-driven professional with expertise in technology and business. Passionate about innovation and delivering exceptional value. Open to new opportunities.",
          };
        }

        try {
          const prompt = `You are a professional LinkedIn profile writer. Based on the following resume data, generate a compelling LinkedIn summary (150-250 words) that highlights key achievements and career goals.

Resume Data:
${JSON.stringify(input.resumeData, null, 2)}

Provide only the LinkedIn summary text, no JSON formatting.`;

          const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "llama3-70b-8192",
              messages: [
                {
                  role: "user",
                  content: prompt,
                },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
          });

          if (!response.ok) {
            return {
              summary: "Results-driven professional with expertise in technology and business.",
            };
          }

          const data = await response.json() as any;
          const summary = data.choices?.[0]?.message?.content || "Professional summary";
          
          return { summary };
        } catch (error) {
          console.error("Error generating LinkedIn summary:", error);
          return {
            summary: "Results-driven professional with expertise in technology and business.",
          };
        }
      }),

    // Generate cover letter
    generateCoverLetter: protectedProcedure
      .input(z.object({
        jobTitle: z.string(),
        companyName: z.string(),
        resumeData: resumeDataSchema,
        jobDescription: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const groqKey = process.env.GROQ_API_KEY;
        
        if (!groqKey) {
          return {
            coverLetter: `Dear Hiring Manager,

I am writing to express my strong interest in the ${input.jobTitle} position at ${input.companyName}. With my background and expertise, I am confident I would be a valuable addition to your team.

Throughout my career, I have developed strong skills in various areas and have consistently delivered high-quality results. I am particularly interested in this opportunity as it aligns with my professional goals and values.

I would welcome the opportunity to discuss how my skills and experience can contribute to your organization's success.

Sincerely,
${input.resumeData.personalInfo.fullName}`,
          };
        }

        try {
          const prompt = `You are a professional cover letter writer. Generate a compelling cover letter for the following position:

Job Title: ${input.jobTitle}
Company: ${input.companyName}
${input.jobDescription ? `Job Description:\n${input.jobDescription}` : ""}

Candidate Resume Data:
${JSON.stringify(input.resumeData, null, 2)}

Write a professional cover letter (3-4 paragraphs) that:
1. Shows genuine interest in the position
2. Highlights relevant skills and achievements
3. Demonstrates knowledge of the company
4. Ends with a call to action

Provide only the cover letter text, no JSON formatting.`;

          const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${groqKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "llama3-70b-8192",
              messages: [
                {
                  role: "user",
                  content: prompt,
                },
              ],
              temperature: 0.7,
              max_tokens: 1500,
            }),
          });

          if (!response.ok) {
            return {
              coverLetter: `Dear Hiring Manager,\n\nI am interested in the ${input.jobTitle} position at ${input.companyName}.\n\nSincerely,\n${input.resumeData.personalInfo.fullName}`,
            };
          }

          const data = await response.json() as any;
          const coverLetter = data.choices?.[0]?.message?.content || "Cover letter";
          
          return { coverLetter };
        } catch (error) {
          console.error("Error generating cover letter:", error);
          return {
            coverLetter: `Dear Hiring Manager,\n\nI am interested in the ${input.jobTitle} position at ${input.companyName}.\n\nSincerely,\n${input.resumeData.personalInfo.fullName}`,
          };
        }
      }),
  }),

  // Subscription procedures
  subscription: router({
    getFreePlan: publicProcedure.query(async () => {
      return await getFreePlan();
    }),

    getUserSubscription: protectedProcedure.query(async ({ ctx }) => {
      return await getUserSubscription(ctx.user.id);
    }),

    createSubscription: protectedProcedure
      .input(z.object({
        planId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await createUserSubscription({
          userId: ctx.user.id,
          planId: input.planId,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
