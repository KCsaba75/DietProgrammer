import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProgramSchema, insertProgressEntrySchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create new user
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "A felhasználónév már létezik" });
      }

      const user = await storage.createUser(userData);
      res.status(201).json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Érvénytelen adatok", errors: error.errors });
      } else {
        res.status(500).json({ message: "Hiba a felhasználó létrehozásakor" });
      }
    }
  });

  // Get all users
  app.get("/api/users", async (req, res) => {
    try {
      // For demo purposes - in production this would need proper authentication
      const users = await storage.getAllUsers();
      res.json(users.map((user: any) => ({ id: user.id, username: user.username })));
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Hiba a felhasználók betöltésekor" });
    }
  });

  // Get user programs
  app.get("/api/programs", async (req, res) => {
    try {
      // Get userId from query parameter or default to demo-user
      const userId = (req.query.userId as string) || "demo-user";
      const programs = await storage.getProgramsByUserId(userId);
      res.json(programs);
    } catch (error) {
      console.error("Error fetching programs:", error);
      res.status(500).json({ message: "Hiba a programok betöltésekor" });
    }
  });

  // Get active program
  app.get("/api/programs/active", async (req, res) => {
    try {
      const userId = (req.query.userId as string) || "demo-user";
      const activeProgram = await storage.getActiveProgram(userId);
      res.json(activeProgram || null);
    } catch (error) {
      console.error("Error fetching active program:", error);
      res.status(500).json({ message: "Hiba az aktív program betöltésekor" });
    }
  });

  // Create new program
  app.post("/api/programs", async (req, res) => {
    try {
      const programData = insertProgramSchema.parse({
        ...req.body,
        userId: (req.body.userId as string) || "demo-user",
        isActive: true
      });

      const program = await storage.createProgram(programData);
      res.status(201).json(program);
    } catch (error) {
      console.error("Error creating program:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Érvénytelen adatok", errors: error.errors });
      } else {
        res.status(500).json({ message: "Hiba a program létrehozásakor" });
      }
    }
  });

  // Update program
  app.patch("/api/programs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Érvénytelen program azonosító" });
      }

      const updates = req.body.updates || req.body;
      
      // Convert date strings to Date objects if present
      if (updates.endDate) {
        updates.endDate = new Date(updates.endDate);
      }
      if (updates.startDate) {
        updates.startDate = new Date(updates.startDate);
      }
      
      const program = await storage.updateProgram(id, updates);
      res.json(program);
    } catch (error) {
      console.error("Error updating program:", error);
      res.status(500).json({ message: "Hiba a program frissítésekor" });
    }
  });

  // Get progress entries for a program
  app.get("/api/programs/:id/progress", async (req, res) => {
    try {
      const programId = parseInt(req.params.id);
      if (isNaN(programId)) {
        return res.status(400).json({ message: "Érvénytelen program azonosító" });
      }

      const entries = await storage.getProgressEntriesByProgramId(programId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching progress entries:", error);
      res.status(500).json({ message: "Hiba a haladási adatok betöltésekor" });
    }
  });

  // Create progress entry
  app.post("/api/programs/:id/progress", async (req, res) => {
    try {
      const programId = parseInt(req.params.id);
      if (isNaN(programId)) {
        return res.status(400).json({ message: "Érvénytelen program azonosító" });
      }

      const entryData = insertProgressEntrySchema.parse({
        ...req.body,
        programId
      });

      const entry = await storage.createProgressEntry(entryData);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating progress entry:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Érvénytelen adatok", errors: error.errors });
      } else {
        res.status(500).json({ message: "Hiba a haladás mentésekor" });
      }
    }
  });

  // Get latest progress entry for a program
  app.get("/api/programs/:id/progress/latest", async (req, res) => {
    try {
      const programId = parseInt(req.params.id);
      if (isNaN(programId)) {
        return res.status(400).json({ message: "Érvénytelen program azonosító" });
      }

      const entry = await storage.getLatestProgressEntry(programId);
      res.json(entry || null);
    } catch (error) {
      console.error("Error fetching latest progress entry:", error);
      res.status(500).json({ message: "Hiba a legutóbbi haladási adat betöltésekor" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
