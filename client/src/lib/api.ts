import { apiRequest } from "./queryClient";
import type { Program, InsertProgram, ProgressEntry, InsertProgressEntry, User, InsertUser } from "@shared/schema";

export const api = {
  // Program methods
  getPrograms: async (): Promise<Program[]> => {
    const res = await fetch("/api/programs");
    if (!res.ok) throw new Error("Failed to fetch programs");
    return res.json();
  },

  getActiveProgram: async (): Promise<Program | null> => {
    const res = await fetch("/api/programs/active");
    if (!res.ok) throw new Error("Failed to fetch active program");
    return res.json();
  },

  createProgram: async (program: Omit<InsertProgram, "userId">): Promise<Program> => {
    const res = await apiRequest("POST", "/api/programs", program);
    return res.json();
  },

  updateProgram: async (id: number, updates: Partial<Program>): Promise<Program> => {
    const res = await apiRequest("PATCH", `/api/programs/${id}`, updates);
    return res.json();
  },

  // Progress methods
  getProgressEntries: async (programId: number): Promise<ProgressEntry[]> => {
    const res = await fetch(`/api/programs/${programId}/progress`);
    if (!res.ok) throw new Error("Failed to fetch progress entries");
    return res.json();
  },

  createProgressEntry: async (programId: number, entry: Omit<InsertProgressEntry, "programId">): Promise<ProgressEntry> => {
    const res = await apiRequest("POST", `/api/programs/${programId}/progress`, entry);
    return res.json();
  },

  getLatestProgressEntry: async (programId: number): Promise<ProgressEntry | null> => {
    const res = await fetch(`/api/programs/${programId}/progress/latest`);
    if (!res.ok) throw new Error("Failed to fetch latest progress entry");
    return res.json();
  },

  // User methods
  getUsers: async (): Promise<Pick<User, 'id' | 'username'>[]> => {
    const res = await fetch("/api/users");
    if (!res.ok) throw new Error("Failed to fetch users");
    return res.json();
  },

  createUser: async (user: InsertUser): Promise<Pick<User, 'id' | 'username'>> => {
    const res = await apiRequest("POST", "/api/users", user);
    return res.json();
  },
};
