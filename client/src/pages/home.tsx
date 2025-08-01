import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navigation } from "@/components/navigation";
import { ProgramStatus } from "@/components/program-status";
import { UserManagement } from "@/components/user-management";
import { WorkoutPlanner } from "@/components/workout-planner";
import { DietPlanner } from "@/components/diet-planner";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Play, Utensils, Dumbbell, TrendingUp, Save, ChartLine } from "lucide-react";

type TabType = "home" | "users" | "programs" | "diet" | "exercise" | "progress";

interface HomeProps {
  currentUser: { id: string; username: string };
  onLogout: () => void;
}

export default function Home({ currentUser, onLogout }: HomeProps) {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [progressForm, setProgressForm] = useState({
    weight: "",
    calories: "",
    water: "",
    exerciseCompleted: 0,
    notes: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activeProgram } = useQuery({
    queryKey: ["/api/programs/active", currentUser.id],
    queryFn: () => api.getActiveProgram(currentUser.id),
  });

  // Check if program is active to control tab access
  const isProgramActive = !!activeProgram?.isActive;

  // Redirect to home if accessing restricted tab without active program
  if (!isProgramActive && (activeTab === "diet" || activeTab === "exercise" || activeTab === "progress")) {
    setActiveTab("home");
  }

  const { data: programs = [] } = useQuery({
    queryKey: ["/api/programs", currentUser.id],
    queryFn: () => api.getPrograms(currentUser.id),
  });

  const { data: progressEntries = [] } = useQuery({
    queryKey: ["/api/programs", activeProgram?.id, "progress"],
    queryFn: () => activeProgram ? api.getProgressEntries(activeProgram.id) : [],
    enabled: !!activeProgram,
  });

  const { data: latestProgress } = useQuery({
    queryKey: ["/api/programs", activeProgram?.id, "progress/latest"],
    queryFn: () => activeProgram ? api.getLatestProgressEntry(activeProgram.id) : null,
    enabled: !!activeProgram,
  });

  const saveProgressMutation = useMutation({
    mutationFn: () => {
      if (!activeProgram) throw new Error("Nincs aktív program");
      
      return api.createProgressEntry(activeProgram.id, {
        weight: progressForm.weight || null,
        calories: progressForm.calories ? parseInt(progressForm.calories) : null,
        water: progressForm.water || null,
        exerciseCompleted: progressForm.exerciseCompleted,
        notes: progressForm.notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs", activeProgram?.id, "progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/programs", activeProgram?.id, "progress/latest"] });
      toast({
        title: "Siker!",
        description: "A haladás mentve!",
      });
      setProgressForm({
        weight: "",
        calories: "",
        water: "",
        exerciseCompleted: 0,
        notes: "",
      });
    },
    onError: () => {
      toast({
        title: "Hiba",
        description: "Nem sikerült menteni a haladást.",
        variant: "destructive",
      });
    },
  });

  const handleSaveProgress = () => {
    if (!activeProgram) {
      toast({
        title: "Hiba",
        description: "Nincs aktív program!",
        variant: "destructive",
      });
      return;
    }
    saveProgressMutation.mutate();
  };

  // Calculate daily progress
  const dailyCalories = progressForm.calories ? parseInt(progressForm.calories) : (latestProgress?.calories || 0);
  const dailyCalorieGoal = activeProgram?.dailyCalorieGoal || 1500;
  const calorieProgress = Math.min((dailyCalories / dailyCalorieGoal) * 100, 100);

  const dailyWater = progressForm.water ? parseFloat(progressForm.water) : (latestProgress?.water ? parseFloat(latestProgress.water) : 0);
  const waterGoal = 2.5;
  const waterProgress = Math.min((dailyWater / waterGoal) * 100, 100);

  const exerciseProgress = (progressForm.exerciseCompleted / 4) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Navigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        currentUser={currentUser}
        onLogout={onLogout}
        isProgramActive={isProgramActive}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "home" && (
          <div>
            <ProgramStatus currentUser={currentUser} />
            
            {/* Daily Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold">Mai Előrehaladás</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Calories Progress */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Kalóriák</span>
                      <span className="font-medium">{dailyCalories}/{dailyCalorieGoal}</span>
                    </div>
                    <Progress value={calorieProgress} className="h-2" />
                  </div>

                  {/* Exercise Progress */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Edzés</span>
                      <span className="font-medium">{progressForm.exerciseCompleted}/4 gyakorlat</span>
                    </div>
                    <Progress value={exerciseProgress} className="h-2" />
                  </div>

                  {/* Water Progress */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Víz</span>
                      <span className="font-medium">{dailyWater.toFixed(1)}/{waterGoal} L</span>
                    </div>
                    <Progress value={waterProgress} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "users" && <UserManagement />}

        {activeTab === "programs" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl font-bold">Fogyókúra Programok</CardTitle>
                <Button variant="outline" disabled>
                  <Play className="mr-2" size={16} />
                  Új Program
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {programs.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Play className="mx-auto text-4xl mb-4" size={48} />
                    <p>Még nincs program létrehozva</p>
                  </div>
                ) : (
                  programs.map((program) => (
                    <div
                      key={program.id}
                      className={`border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow ${
                        !program.isActive ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            program.isActive 
                              ? "bg-gradient-to-br from-primary to-primary/80" 
                              : "bg-gradient-to-br from-gray-400 to-gray-500"
                          }`}>
                            <span className="text-white font-bold">{program.id}</span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">{program.name}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Kezdés: {program.startDate ? new Date(program.startDate).toLocaleDateString('hu-HU') : 'N/A'} | 
                              Kezdősúly: {program.startWeight ? `${program.startWeight} kg` : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            program.isActive
                              ? "bg-primary/10 text-primary dark:bg-primary/20"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                          }`}>
                            {program.isActive ? "Aktív" : "Befejezett"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "diet" && isProgramActive && (
          <DietPlanner currentDay={activeProgram?.daysCompleted ? activeProgram.daysCompleted + 1 : 1} />
        )}

        {activeTab === "exercise" && isProgramActive && (
          <WorkoutPlanner 
            currentDay={activeProgram?.daysCompleted ? activeProgram.daysCompleted + 1 : 1} 
            activeProgram={activeProgram}
          />
        )}

        {activeTab === "progress" && isProgramActive && (
          <>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Haladás Követés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div>
                    <Label htmlFor="weight">Mai súly (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="85.2"
                      step="0.1"
                      value={progressForm.weight}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, weight: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="calories">Bevitt kalóriák</Label>
                    <Input
                      id="calories"
                      type="number"
                      placeholder="1450"
                      value={progressForm.calories}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, calories: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="water">Ivott víz (L)</Label>
                    <Input
                      id="water"
                      type="number"
                      placeholder="2.1"
                      step="0.1"
                      value={progressForm.water}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, water: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="exercise">Elvégzett gyakorlatok</Label>
                    <Input
                      id="exercise"
                      type="number"
                      placeholder="0"
                      min="0"
                      max="6"
                      value={progressForm.exerciseCompleted}
                      onChange={(e) => setProgressForm(prev => ({ ...prev, exerciseCompleted: parseInt(e.target.value) || 0 }))}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <Label htmlFor="notes">Megjegyzések</Label>
                  <Textarea
                    id="notes"
                    placeholder="Mai tapasztalatok, érzések..."
                    value={progressForm.notes}
                    onChange={(e) => setProgressForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="mt-2"
                  />
                </div>

                <Button 
                  onClick={handleSaveProgress} 
                  disabled={saveProgressMutation.isPending || !isProgramActive}
                >
                  <Save className="mr-2" size={16} />
                  {saveProgressMutation.isPending ? "Mentés..." : "Haladás Mentése"}
                </Button>
                {!isProgramActive && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                    ⚠️ Haladás mentéséhez indítsd el a fogyási programot!
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Progress Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold">Súlyváltozás Grafikon</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500 dark:text-gray-400">
                    <ChartLine className="mx-auto text-4xl mb-4" size={48} />
                    <p>Grafikon itt lesz megjelenítve</p>
                    <p className="text-sm">Chart.js implementáció szükséges</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
