import { 
  users, 
  programs, 
  progressEntries,
  mealPlans,
  exerciseCompletions,
  type User, 
  type InsertUser,
  type Program,
  type InsertProgram,
  type ProgressEntry,
  type InsertProgressEntry,
  type MealPlan,
  type InsertMealPlan,
  type ExerciseCompletion,
  type InsertExerciseCompletion
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Program methods
  createProgram(program: InsertProgram): Promise<Program>;
  getProgramsByUserId(userId: string): Promise<Program[]>;
  getActiveProgram(userId: string): Promise<Program | undefined>;
  updateProgram(id: number, updates: Partial<Program>): Promise<Program>;
  
  // Progress methods
  createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry>;
  getProgressEntriesByProgramId(programId: number): Promise<ProgressEntry[]>;
  getLatestProgressEntry(programId: number): Promise<ProgressEntry | undefined>;
  
  // Meal plan methods
  createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan>;
  getMealPlansByDay(day: number): Promise<MealPlan[]>;
  getAllMealPlans(): Promise<MealPlan[]>;
  
  // Exercise completion methods
  createExerciseCompletion(completion: InsertExerciseCompletion): Promise<ExerciseCompletion>;
  updateExerciseCompletion(programId: number, day: number, section: string, exerciseIndex: number, isCompleted: boolean): Promise<ExerciseCompletion>;
  getExerciseCompletions(programId: number): Promise<ExerciseCompletion[]>;
  getExerciseCompletionsByDay(programId: number, day: number): Promise<ExerciseCompletion[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createProgram(program: InsertProgram): Promise<Program> {
    // First, deactivate any existing active programs for this user
    await db
      .update(programs)
      .set({ isActive: false })
      .where(and(eq(programs.userId, program.userId), eq(programs.isActive, true)));

    const [newProgram] = await db
      .insert(programs)
      .values(program)
      .returning();
    return newProgram;
  }

  async getProgramsByUserId(userId: string): Promise<Program[]> {
    return await db
      .select()
      .from(programs)
      .where(eq(programs.userId, userId))
      .orderBy(desc(programs.createdAt));
  }

  async getActiveProgram(userId: string): Promise<Program | undefined> {
    const [program] = await db
      .select()
      .from(programs)
      .where(and(eq(programs.userId, userId), eq(programs.isActive, true)));
    return program || undefined;
  }

  async updateProgram(id: number, updates: Partial<Program>): Promise<Program> {
    // Convert endDate to proper Date object if it's a string
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.endDate && typeof sanitizedUpdates.endDate === 'string') {
      sanitizedUpdates.endDate = new Date(sanitizedUpdates.endDate);
    }
    
    const [program] = await db
      .update(programs)
      .set(sanitizedUpdates)
      .where(eq(programs.id, id))
      .returning();
    return program;
  }

  async createProgressEntry(entry: InsertProgressEntry): Promise<ProgressEntry> {
    const [progressEntry] = await db
      .insert(progressEntries)
      .values(entry)
      .returning();
    return progressEntry;
  }

  async getProgressEntriesByProgramId(programId: number): Promise<ProgressEntry[]> {
    return await db
      .select()
      .from(progressEntries)
      .where(eq(progressEntries.programId, programId))
      .orderBy(desc(progressEntries.date));
  }

  async getLatestProgressEntry(programId: number): Promise<ProgressEntry | undefined> {
    const [entry] = await db
      .select()
      .from(progressEntries)
      .where(eq(progressEntries.programId, programId))
      .orderBy(desc(progressEntries.date))
      .limit(1);
    return entry || undefined;
  }

  async createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan> {
    const [newMealPlan] = await db
      .insert(mealPlans)
      .values(mealPlan)
      .returning();
    return newMealPlan;
  }

  async getMealPlansByDay(day: number): Promise<MealPlan[]> {
    return await db
      .select()
      .from(mealPlans)
      .where(eq(mealPlans.day, day));
  }

  async getAllMealPlans(): Promise<MealPlan[]> {
    return await db
      .select()
      .from(mealPlans)
      .orderBy(mealPlans.day, mealPlans.mealType);
  }

  // Exercise completion methods
  async createExerciseCompletion(completion: InsertExerciseCompletion): Promise<ExerciseCompletion> {
    const [result] = await db
      .insert(exerciseCompletions)
      .values(completion)
      .returning();
    return result;
  }

  async updateExerciseCompletion(programId: number, day: number, section: string, exerciseIndex: number, isCompleted: boolean): Promise<ExerciseCompletion> {
    // Try to find existing completion record
    const [existing] = await db
      .select()
      .from(exerciseCompletions)
      .where(
        and(
          eq(exerciseCompletions.programId, programId),
          eq(exerciseCompletions.day, day),
          eq(exerciseCompletions.section, section),
          eq(exerciseCompletions.exerciseIndex, exerciseIndex)
        )
      );

    if (existing) {
      // Update existing record
      const [updated] = await db
        .update(exerciseCompletions)
        .set({ isCompleted })
        .where(eq(exerciseCompletions.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new record
      const [created] = await db
        .insert(exerciseCompletions)
        .values({
          programId,
          day,
          section,
          exerciseIndex,
          isCompleted
        })
        .returning();
      return created;
    }
  }

  async getExerciseCompletions(programId: number): Promise<ExerciseCompletion[]> {
    return await db
      .select()
      .from(exerciseCompletions)
      .where(eq(exerciseCompletions.programId, programId));
  }

  async getExerciseCompletionsByDay(programId: number, day: number): Promise<ExerciseCompletion[]> {
    return await db
      .select()
      .from(exerciseCompletions)
      .where(
        and(
          eq(exerciseCompletions.programId, programId),
          eq(exerciseCompletions.day, day)
        )
      );
  }
}

export const storage = new DatabaseStorage();
