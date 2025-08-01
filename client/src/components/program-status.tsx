import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Square, AlertCircle, Weight, Target, Flame, Calendar, Clock, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Program } from "@shared/schema";

interface ProgramStatusProps {
  currentUser: { id: string; username: string };
}

export function ProgramStatus({ currentUser }: ProgramStatusProps) {
  const [startWeight, setStartWeight] = useState("");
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
      setStartWeight("");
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
    if (!startWeight || parseFloat(startWeight) <= 0) {
      toast({
        title: "Hiba",
        description: "Kérjük, adja meg a kezdősúlyt!",
        variant: "destructive",
      });
      return;
    }

    const programName = `${currentUser.username} - Gerinckímélő Fogyókúra #${new Date().getFullYear()}`;
    
    createProgramMutation.mutate({
      name: programName,
      startWeight: startWeight,
      targetWeight: (parseFloat(startWeight) - 16).toString(), // Default 16kg loss goal
      dailyCalorieGoal: 1500,
      isActive: true,
      userId: currentUser.id,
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
          <div className="grid md:grid-cols-2 gap-6">
            {/* Start Weight Input */}
            <div className="space-y-4">
              <Label htmlFor="startWeight">Kezdősúly (kg)</Label>
              <div className="relative">
                <Input
                  id="startWeight"
                  type="number"
                  placeholder="85.5"
                  step="0.1"
                  min="30"
                  max="300"
                  value={startWeight}
                  onChange={(e) => setStartWeight(e.target.value)}
                  disabled={isProgramActive}
                  className="pr-10"
                />
                <span className="absolute right-3 top-3 text-gray-400 text-sm">kg</span>
              </div>
            </div>

            {/* Program Action Button */}
            <div className="space-y-4">
              <Label>Program Kezelés</Label>
              <Button
                onClick={isProgramActive ? handleStopProgram : handleStartProgram}
                disabled={createProgramMutation.isPending || updateProgramMutation.isPending}
                className={`w-full ${
                  isProgramActive
                    ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                    : "bg-gradient-to-r from-primary to-primary/80 hover:from-primary/80 hover:to-primary"
                } text-white`}
              >
                {isProgramActive ? (
                  <>
                    <Square className="mr-2" size={16} />
                    Program Leállítása
                  </>
                ) : (
                  <>
                    <Play className="mr-2" size={16} />
                    Program Indítása
                  </>
                )}
              </Button>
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

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Weight className="text-white" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Jelenlegi súly</p>
                <p className="text-2xl font-bold">
                  {currentWeight ? `${currentWeight} kg` : "-- kg"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                <Target className="text-white" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Célsúly</p>
                <p className="text-2xl font-bold">
                  {targetWeightNum ? `${targetWeightNum} kg` : "-- kg"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <Flame className="text-white" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Napi kalória cél</p>
                <p className="text-2xl font-bold">
                  {activeProgram?.dailyCalorieGoal || 1500}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Calendar className="text-white" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Eddigi fogyás</p>
                <p className="text-2xl font-bold">
                  {weightLoss ? `${weightLoss.toFixed(1)} kg` : "-- kg"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
