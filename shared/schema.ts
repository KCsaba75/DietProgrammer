import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const programs = pgTable("programs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  startWeight: decimal("start_weight", { precision: 5, scale: 2 }),
  targetWeight: decimal("target_weight", { precision: 5, scale: 2 }),
  dailyCalorieGoal: integer("daily_calorie_goal").default(1500),
  isActive: boolean("is_active").default(false),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  daysCompleted: integer("days_completed").default(0),
  totalDays: integer("total_days").default(60),
  createdAt: timestamp("created_at").defaultNow(),
});

export const progressEntries = pgTable("progress_entries", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull().references(() => programs.id),
  date: timestamp("date").defaultNow(),
  weight: decimal("weight", { precision: 5, scale: 2 }),
  calories: integer("calories"),
  water: decimal("water", { precision: 3, scale: 1 }),
  exerciseCompleted: integer("exercise_completed").default(0),
  workoutDay: integer("workout_day"), // Which day of the 60-day plan
  completedExercises: text("completed_exercises"), // JSON array of completed exercise IDs
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mealPlans = pgTable("meal_plans", {
  id: serial("id").primaryKey(),
  day: integer("day").notNull(), // 1-60
  mealType: text("meal_type").notNull(), // breakfast, lunch, dinner, snack
  name: text("name").notNull(),
  ingredients: text("ingredients").notNull(),
  calories: integer("calories").notNull(),
  protein: decimal("protein", { precision: 5, scale: 2 }),
  carbs: decimal("carbs", { precision: 5, scale: 2 }),
  fat: decimal("fat", { precision: 5, scale: 2 }),
  instructions: text("instructions"),
  dietaryRestrictions: text("dietary_restrictions"), // JSON array: no fish, no boiled eggs, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const programsRelations = relations(programs, ({ one, many }) => ({
  user: one(users, {
    fields: [programs.userId],
    references: [users.id],
  }),
  progressEntries: many(progressEntries),
}));

export const progressEntriesRelations = relations(progressEntries, ({ one }) => ({
  program: one(programs, {
    fields: [progressEntries.programId],
    references: [programs.id],
  }),
}));

// Exercise Completions Table
export const exerciseCompletions = pgTable("exercise_completions", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull(),
  day: integer("day").notNull(),
  section: text("section").notNull(), // 'warmup', 'main', 'cooldown'
  exerciseIndex: integer("exercise_index").notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const exerciseCompletionsRelations = relations(exerciseCompletions, ({ one }) => ({
  program: one(programs, {
    fields: [exerciseCompletions.programId],
    references: [programs.id],
  }),
}));

export const mealPlansRelations = relations(mealPlans, ({ many }) => ({
  // No direct foreign key, but meal plans are linked by day number
}));

export const usersRelations = relations(users, ({ many }) => ({
  programs: many(programs),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertProgramSchema = createInsertSchema(programs).omit({
  id: true,
  createdAt: true,
});

export const insertProgressEntrySchema = createInsertSchema(progressEntries).omit({
  id: true,
  createdAt: true,
});

export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseCompletionSchema = createInsertSchema(exerciseCompletions).omit({
  id: true,
  completedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;
export type Program = typeof programs.$inferSelect;
export type InsertProgressEntry = z.infer<typeof insertProgressEntrySchema>;
export type ProgressEntry = typeof progressEntries.$inferSelect;
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type MealPlan = typeof mealPlans.$inferSelect;
export type InsertExerciseCompletion = z.infer<typeof insertExerciseCompletionSchema>;
export type ExerciseCompletion = typeof exerciseCompletions.$inferSelect;
