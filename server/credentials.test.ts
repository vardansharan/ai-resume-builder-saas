import { describe, it, expect } from "vitest";
import { ENV } from "./_core/env";

describe("Credentials Validation", () => {
  it("should have required environment variables configured", () => {
    // Check if Supabase credentials are configured
    expect(ENV.supabaseUrl || process.env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined();
    expect(ENV.supabaseAnonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined();
    
    // Groq API key is optional (will use mock if missing)
    const hasGroqKey = !!process.env.GROQ_API_KEY;
    console.log(`Groq API Key configured: ${hasGroqKey}`);
  });

  it("should have valid Supabase URL format", () => {
    const supabaseUrl = ENV.supabaseUrl || process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      expect(supabaseUrl).toMatch(/^https:\/\/.+\.supabase\.co$/);
    }
  });

  it("should have valid Supabase Anon Key format", () => {
    const anonKey = ENV.supabaseAnonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (anonKey) {
      // Supabase keys are typically long JWT-like strings
      expect(anonKey.length).toBeGreaterThan(20);
    }
  });

  it("should have valid Groq API Key format if configured", () => {
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      // Groq API keys typically start with 'gsk_'
      expect(groqKey.length).toBeGreaterThan(10);
    }
  });
});
