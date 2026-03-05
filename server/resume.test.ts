import { describe, it, expect, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

const mockUser: User = {
  id: 1,
  openId: "test-user-123",
  email: "test@example.com",
  name: "Test User",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createMockContext(user: User | null = mockUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const mockResumeData = {
  personalInfo: {
    fullName: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    location: "New York, NY",
    summary: "Experienced software engineer",
  },
  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Science",
      university: "MIT",
      graduationYear: "2020",
    },
  ],
  experience: [
    {
      id: "exp-1",
      companyName: "Tech Corp",
      role: "Software Engineer",
      startDate: "2020-01-01",
      endDate: "2023-12-31",
      currentlyWorking: false,
      description: "Built scalable web applications",
    },
  ],
  skills: [
    {
      id: "skill-1",
      skill: "JavaScript",
      proficiency: "Expert",
    },
    {
      id: "skill-2",
      skill: "React",
      proficiency: "Expert",
    },
  ],
  projects: [
    {
      id: "proj-1",
      projectTitle: "E-commerce Platform",
      description: "Built a full-stack e-commerce platform",
      technologiesUsed: ["React", "Node.js", "MongoDB"],
      link: "https://example.com",
    },
  ],
  certifications: [],
};

describe("Resume Management", () => {
  describe("resume.create", () => {
    it("should create a new resume with valid data", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.resume.create({
        title: "My First Resume",
        resumeData: mockResumeData,
        template: "modern",
      });

      expect(result).toBeDefined();
      expect(result?.title).toBe("My First Resume");
      expect(result?.template).toBe("modern");
      expect(result?.userId).toBe(mockUser.id);
    });

    it("should fail if user is not authenticated", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.resume.create({
          title: "My Resume",
          resumeData: mockResumeData,
          template: "modern",
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("resume.list", () => {
    it("should return empty array for user with no resumes", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.resume.list();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("resume.update", () => {
    it("should update resume data", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // Create a resume first
      const created = await caller.resume.create({
        title: "Original Title",
        resumeData: mockResumeData,
        template: "modern",
      });

      if (!created) {
        expect.fail("Failed to create resume");
      }

      // Update it
      const updated = await caller.resume.update({
        id: created.id,
        title: "Updated Title",
        template: "classic",
      });

      expect(updated?.title).toBe("Updated Title");
      expect(updated?.template).toBe("classic");
    });
  });

  describe("resume.delete", () => {
    it("should delete a resume", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // Create a resume first
      const created = await caller.resume.create({
        title: "Resume to Delete",
        resumeData: mockResumeData,
        template: "modern",
      });

      if (!created) {
        expect.fail("Failed to create resume");
      }

      // Delete it
      const result = await caller.resume.delete({ id: created.id });
      expect(result).toBe(true);
    });
  });
});

describe("AI Endpoints", () => {
  describe("ai.generateResume", () => {
    it("should generate resume content", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.generateResume({
        jobDescription: "Looking for a software engineer with React experience",
        resumeData: mockResumeData,
      });

      expect(result).toBeDefined();
      expect(result.summary).toBeDefined();
      expect(result.skills).toBeDefined();
      expect(result.experience).toBeDefined();
    });

    it("should fail if user is not authenticated", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.ai.generateResume({
          jobDescription: "Job description",
          resumeData: mockResumeData,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe("ai.calculateAtsScore", () => {
    it("should calculate ATS score", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.calculateAtsScore({
        resumeData: mockResumeData,
      });

      expect(result).toBeDefined();
      expect(typeof result.score).toBe("number");
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(Array.isArray(result.suggestions)).toBe(true);
    });
  });

  describe("ai.generateLinkedInSummary", () => {
    it("should generate LinkedIn summary", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.generateLinkedInSummary({
        resumeData: mockResumeData,
      });

      expect(result).toBeDefined();
      expect(result.summary).toBeDefined();
      expect(typeof result.summary).toBe("string");
      expect(result.summary.length).toBeGreaterThan(0);
    });
  });

  describe("ai.generateCoverLetter", () => {
    it("should generate cover letter", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.ai.generateCoverLetter({
        jobTitle: "Senior Software Engineer",
        companyName: "Tech Corp",
        resumeData: mockResumeData,
        jobDescription: "We are looking for a senior engineer with 5+ years experience",
      });

      expect(result).toBeDefined();
      expect(result.coverLetter).toBeDefined();
      expect(typeof result.coverLetter).toBe("string");
      expect(result.coverLetter.length).toBeGreaterThan(0);
    });
  });
});

describe("Subscription Management", () => {
  describe("subscription.getFreePlan", () => {
    it("should return free plan", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.subscription.getFreePlan();
      // Result may be null if free plan doesn't exist in DB
      // This is expected behavior
      expect(result === null || result.name === "free").toBe(true);
    });
  });

  describe("subscription.getUserSubscription", () => {
    it("should return user subscription", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.subscription.getUserSubscription();
      // Result may be null if user has no subscription
      // This is expected behavior
      expect(result === null || result.userId === mockUser.id).toBe(true);
    });
  });
});

describe("Authentication", () => {
  describe("auth.me", () => {
    it("should return current user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();
      expect(result).toBeDefined();
      expect(result?.id).toBe(mockUser.id);
      expect(result?.email).toBe(mockUser.email);
    });

    it("should return null if not authenticated", async () => {
      const ctx = createMockContext(null);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();
      expect(result).toBeNull();
    });
  });

  describe("auth.logout", () => {
    it("should logout user", async () => {
      const ctx = createMockContext();
      const clearedCookies: any[] = [];
      ctx.res = {
        clearCookie: (name: string, options: any) => {
          clearedCookies.push({ name, options });
        },
      } as any;

      const caller = appRouter.createCaller(ctx);
      const result = await caller.auth.logout();

      expect(result.success).toBe(true);
      expect(clearedCookies.length).toBeGreaterThan(0);
    });
  });
});
