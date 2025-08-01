import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Play, Square, AlertCircle, Weight, Target, Flame, Calendar, Clock, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Program } from "@shared/schema";

interface ProgramStatusProps {
  currentUser: { id: string; username: string };
}

export function ProgramStatus({ currentUser }: ProgramStatusProps) {
  const [programForm, setProgramForm] = useState({
    name: "",
    currentWeight: "",
    targetWeight: ""
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activeProgram, isLoading } = useQuery({
    queryKey: ["/api/programs/active", currentUser.id],
    queryFn: () => api.getActiveProgram(currentUser.id),
  });

  const { data: latestProgress } = useQuery({
    queryKey: ["/api/programs", activeProgram?.id, "progress/latest"],
    queryFn: () => activeProgram ? api.getLatestProgressEntry(activeProgram.id) : null,
    enabled: !!activeProgram,
  });

  const createProgramMutation = useMutation({
    mutationFn: api.createProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs/active", currentUser.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/programs", currentUser.id] });
      toast({
        title: "Siker!",
        description: "A fogyási program elindult!",
      });
      setProgramForm({ name: "", currentWeight: "", targetWeight: "" });
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Hiba",
        description: "Nem sikerült elindítani a programot.",
        variant: "destructive",
      });
    },
  });

  const updateProgramMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Program> }) =>
      api.updateProgram(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/programs/active", currentUser.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/programs", currentUser.id] });
      toast({
        title: "Siker!",
        description: "A program leállítva!",
      });
    },
    onError: () => {
      toast({
        title: "Hiba",
        description: "Nem sikerült leállítani a programot.",
        variant: "destructive",
      });
    },
  });

  const handleStartProgram = () => {
    if (!programForm.name.trim()) {
      toast({
        title: "Hiba",
        description: "Kérlek adj meg egy program nevet!",
        variant: "destructive",
      });
      return;
    }

    if (!programForm.currentWeight || parseFloat(programForm.currentWeight) <= 0) {
      toast({
        title: "Hiba",
        description: "Kérlek adj meg egy érvényes jelenlegi súlyt!",
        variant: "destructive",
      });
      return;
    }

    if (!programForm.targetWeight || parseFloat(programForm.targetWeight) <= 0) {
      toast({
        title: "Hiba",
        description: "Kérlek adj meg egy érvényes célsúlyt!",
        variant: "destructive",
      });
      return;
    }

    if (parseFloat(programForm.targetWeight) >= parseFloat(programForm.currentWeight)) {
      toast({
        title: "Hiba",
        description: "A célsúlynak kisebbnek kell lennie a jelenlegi súlynál!",
        variant: "destructive",
      });
      return;
    }

    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 60);

    createProgramMutation.mutate({
      userId: currentUser.id,
      name: programForm.name.trim(),
      startWeight: programForm.currentWeight,
      targetWeight: programForm.targetWeight,
      dailyCalorieGoal: 1500,
      isActive: true,
      startDate: today,
      endDate: endDate,
    });
  };

  const handleStopProgram = () => {
    if (activeProgram) {
      updateProgramMutation.mutate({
        id: activeProgram.id,
        updates: { 
          isActive: false,
          endDate: new Date(),
        },
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isProgramActive = !!activeProgram?.isActive;
  const currentWeight = latestProgress?.weight ? parseFloat(latestProgress.weight) : null;
  const startWeightNum = activeProgram?.startWeight ? parseFloat(activeProgram.startWeight) : null;
  const targetWeightNum = activeProgram?.targetWeight ? parseFloat(activeProgram.targetWeight) : null;
  const weightLoss = startWeightNum && currentWeight ? startWeightNum - currentWeight : null;
  
  // Calculate days and progress
  const daysCompleted = activeProgram?.daysCompleted || 0;
  const totalDays = activeProgram?.totalDays || 60;
  const daysRemaining = Math.max(0, totalDays - daysCompleted);
  const progressPercentage = Math.round((daysCompleted / totalDays) * 100);
  
  // Calculate start date and current day
  const startDate = activeProgram?.startDate ? new Date(activeProgram.startDate) : null;
  const currentDay = startDate ? Math.floor((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1 : 1;

  return (
    <>
      {/* Program Status */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">Program Állapot</CardTitle>
            <div className="flex items-center space-x-2 px-4 py-2 rounded-full">
              {isProgramActive ? (
                <>
                  <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
                  <span className="text-sm font-medium text-primary">Fogyókúra folyamatban</span>
                </>
              ) : (
                <>
                  <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Nincs aktív program</span>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Current Weight - only show value if program is active */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2 mb-2">
                <Weight className="text-blue-500" size={20} />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Jelenlegi súly</span>
              </div>
              <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                {isProgramActive ? (currentWeight ? `${currentWeight} kg` : `${startWeightNum} kg`) : "--"}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400">
                {isProgramActive ? "Aktuális mérés" : "Program nincs elindítva"}
              </p>
            </div>

            {/* Target Weight - only show value if program is active */}
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="text-green-500" size={20} />
                <span className="text-sm font-medium text-green-700 dark:text-green-300">Célsúly</span>
              </div>
              <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                {isProgramActive && targetWeightNum ? `${targetWeightNum} kg` : "--"}
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                {isProgramActive ? "60 napos cél" : "Program nincs elindítva"}
              </p>
            </div>

            {/* Daily Calorie Goal - always show 1500 when no program, program value when active */}
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center space-x-2 mb-2">
                <Flame className="text-orange-500" size={20} />
                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">Napi kalória cél</span>
              </div>
              <p className="text-2xl font-bold text-orange-800 dark:text-orange-200">
                {isProgramActive ? `${activeProgram.dailyCalorieGoal} kcal` : "1500 kcal"}
              </p>
              <p className="text-xs text-orange-600 dark:text-orange-400">
                {isProgramActive ? "Program alapján" : "Alapértelmezett"}
              </p>
            </div>

            {/* Weight Loss Progress - only show if program active */}
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex items-center space-x-2 mb-2">
                <Trophy className="text-purple-500" size={20} />
                <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Eddigi fogyás</span>
              </div>
              <p className="text-2xl font-bold text-purple-800 dark:text-purple-200">
                {isProgramActive ? (weightLoss ? `${weightLoss.toFixed(1)} kg` : "0.0 kg") : "--"}
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-400">
                {isProgramActive ? "Kezdés óta" : "Program nincs elindítva"}
              </p>
            </div>
          </div>

          {/* Program Controls */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {!isProgramActive ? (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary/90">
                      <Play className="mr-2" size={16} />
                      Fogyókúra indítása
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md" aria-describedby="program-dialog-description">
                    <DialogHeader>
                      <DialogTitle>Új fogyási program indítása</DialogTitle>
                      <p id="program-dialog-description" className="text-sm text-gray-600 dark:text-gray-400">
                        Állítsd be az új 60 napos fogyási programod paramétereit.
                      </p>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="programName">Program neve</Label>
                        <Input
                          id="programName"
                          value={programForm.name}
                          onChange={(e) => setProgramForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="pl. 2025 januári fogyókúra"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="currentWeight">Jelenlegi súly (kg)</Label>
                        <Input
                          id="currentWeight"
                          type="number"
                          step="0.1"
                          min="30"
                          max="300"
                          value={programForm.currentWeight}
                          onChange={(e) => setProgramForm(prev => ({ ...prev, currentWeight: e.target.value }))}
                          placeholder="pl. 85.5"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="targetWeight">Célsúly (kg)</Label>
                        <Input
                          id="targetWeight"
                          type="number"
                          step="0.1"
                          min="30"
                          max="300"
                          value={programForm.targetWeight}
                          onChange={(e) => setProgramForm(prev => ({ ...prev, targetWeight: e.target.value }))}
                          placeholder="pl. 70.0"
                          className="mt-1"
                        />
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          📅 A program 60 napig tart<br/>
                          🔥 Napi kalória cél: 1500 kcal<br/>
                          🏃‍♀️ Gerinckímélő edzésterv
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Mégse
                      </Button>
                      <Button 
                        onClick={handleStartProgram}
                        disabled={createProgramMutation.isPending}
                      >
                        {createProgramMutation.isPending ? "Indítás..." : "Program indítása"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              ) : (
                <Button 
                  variant="destructive" 
                  onClick={handleStopProgram}
                  disabled={updateProgramMutation.isPending}
                >
                  <Square className="mr-2" size={16} />
                  {updateProgramMutation.isPending ? "Leállítás..." : "Program leállítása"}
                </Button>
              )}
            </div>
          </div>

          {/* Program Progress */}
          {isProgramActive && (
            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Trophy className="text-green-500" size={20} />
                  <h3 className="font-semibold text-green-800 dark:text-green-200">60 Napos Program Haladás</h3>
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant="outline" className="bg-white dark:bg-gray-800">
                    <Clock className="mr-1" size={12} />
                    {daysCompleted}/{totalDays} nap
                  </Badge>
                  <Badge variant={daysRemaining <= 7 ? "destructive" : "default"}>
                    {daysRemaining} nap hátra
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-green-700 dark:text-green-300">Elkészült: {progressPercentage}%</span>
                  <span className="text-green-600 dark:text-green-400">Mai nap: {Math.min(currentDay, totalDays)}</span>
                </div>
                
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
                
                {daysRemaining <= 7 && daysRemaining > 0 && (
                  <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                    ⚡ Közeledik a program vége! Tartsd ki!
                  </p>
                )}
                
                {daysCompleted >= totalDays && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    🎉 Gratulálunk! Befejezted a 60 napos programot!
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Program Info */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-start space-x-3">
              <AlertCircle className="text-blue-500 mt-1" size={20} />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">Gerinckímélő Calisthenics Program</p>
                <p>Scoliosis műtét miatt minden gyakorlat kerüli a háthajlítást és túlzott gerincterhelést. A program saját testsúlyos gyakorlatokra épül.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}