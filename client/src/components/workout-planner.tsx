import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Calendar, 
  Clock, 
  Target, 
  CheckCircle2, 
  PlayCircle, 
  Flame,
  Heart,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Shield,
  AlertTriangle
} from "lucide-react";
import { workoutPlan, getCurrentWeekWorkouts, getWorkoutByDay, getWorkoutStats, type WorkoutDay, type Exercise } from "@/data/workoutPlan";

interface WorkoutPlannerProps {
  currentDay?: number;
  activeProgram?: any;
}

interface ExerciseCompletion {
  id: number;
  programId: number;
  day: number;
  section: string;
  exerciseIndex: number;
  isCompleted: boolean;
  completedAt: string;
}

export function WorkoutPlanner({ currentDay = 1, activeProgram }: WorkoutPlannerProps) {
  const [selectedWeek, setSelectedWeek] = useState(Math.ceil(currentDay / 7));
  const [selectedDay, setSelectedDay] = useState<number | null>(currentDay);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  
  const queryClient = useQueryClient();
  
  // Fetch exercise completions for the active program
  const { data: exerciseCompletions = [] } = useQuery({
    queryKey: ["/api/programs", activeProgram?.id, "exercise-completions"],
    queryFn: async () => {
      if (!activeProgram?.id) return [];
      const response = await fetch(`/api/programs/${activeProgram.id}/exercise-completions`);
      if (!response.ok) throw new Error("Failed to fetch exercise completions");
      return response.json();
    },
    enabled: !!activeProgram?.id,
  });

  // Mutation for updating exercise completion
  const updateExerciseCompletionMutation = useMutation({
    mutationFn: async ({ day, section, exerciseIndex, isCompleted }: {
      day: number;
      section: string;
      exerciseIndex: number;
      isCompleted: boolean;
    }) => {
      if (!activeProgram?.id) throw new Error("No active program");
      
      const response = await fetch(`/api/programs/${activeProgram.id}/exercise-completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ day, section, exerciseIndex, isCompleted }),
      });
      
      if (!response.ok) throw new Error("Failed to update exercise completion");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/programs", activeProgram?.id, "exercise-completions"],
      });
    },
  });

  // Update local state when database completions change
  useEffect(() => {
    const newCompletedExercises = new Set<string>();
    exerciseCompletions.forEach((completion: ExerciseCompletion) => {
      if (completion.isCompleted) {
        const exerciseId = `${completion.day}-${completion.section}-${completion.exerciseIndex}`;
        newCompletedExercises.add(exerciseId);
      }
    });
    setCompletedExercises(newCompletedExercises);
  }, [exerciseCompletions]);
  
  const totalWeeks = Math.ceil(workoutPlan.length / 7);
  const currentWeekWorkouts = getCurrentWeekWorkouts((selectedWeek - 1) * 7 + 1);
  const selectedWorkout = selectedDay ? getWorkoutByDay(selectedDay) : null;
  const workoutStats = selectedDay ? getWorkoutStats(selectedDay) : null;

  const handleExerciseToggle = (dayNumber: number, section: string, exerciseIndex: number, checked: boolean) => {
    // Update local state immediately for responsiveness
    const exerciseId = `${dayNumber}-${section}-${exerciseIndex}`;
    const newCompleted = new Set(completedExercises);
    
    if (checked) {
      newCompleted.add(exerciseId);
    } else {
      newCompleted.delete(exerciseId);
    }
    
    setCompletedExercises(newCompleted);
    
    // Update database
    if (activeProgram?.id) {
      updateExerciseCompletionMutation.mutate({
        day: dayNumber,
        section,
        exerciseIndex,
        isCompleted: checked,
      });
    }
  };

  const isExerciseCompleted = (dayNumber: number, section: string, exerciseIndex: number): boolean => {
    const exerciseId = `${dayNumber}-${section}-${exerciseIndex}`;
    return completedExercises.has(exerciseId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Kezdő': return 'bg-green-500';
      case 'Haladó': return 'bg-yellow-500';
      case 'Nehéz': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const ExerciseCard = ({ exercise, dayNumber, section, index }: { 
    exercise: Exercise; 
    dayNumber: number; 
    section: string; 
    index: number; 
  }) => {
    const isCompleted = isExerciseCompleted(dayNumber, section, index);
    
    return (
      <Card className={`transition-all ${isCompleted ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <Checkbox
                  checked={isCompleted}
                  onCheckedChange={(checked) => handleExerciseToggle(dayNumber, section, index, !!checked)}
                />
                <h4 className={`font-semibold ${isCompleted ? 'line-through text-gray-500' : ''}`}>
                  {exercise.name}
                </h4>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {exercise.description}
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                {exercise.sets && (
                  <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
                    <Dumbbell className="mr-1" size={10} />
                    {exercise.sets}
                  </Badge>
                )}
                {exercise.reps && (
                  <Badge variant="outline" className="bg-orange-50 dark:bg-orange-900/20">
                    <Target className="mr-1" size={10} />
                    {exercise.reps}
                  </Badge>
                )}
                {exercise.duration && (
                  <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/20">
                    <Clock className="mr-1" size={10} />
                    {exercise.duration}
                  </Badge>
                )}
                {exercise.restTime && (
                  <Badge variant="outline" className="bg-gray-50 dark:bg-gray-900/20">
                    💤 {exercise.restTime}
                  </Badge>
                )}
              </div>

              <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
                <div className="flex items-center space-x-1 mb-1">
                  <Shield className="text-blue-500" size={12} />
                  <span className="font-medium text-blue-700 dark:text-blue-300">Gerinckímélő:</span>
                </div>
                <p className="text-blue-600 dark:text-blue-400">{exercise.spineNote}</p>
              </div>

              <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs">
                <div className="flex items-center space-x-1 mb-1">
                  <AlertTriangle className="text-yellow-500" size={12} />
                  <span className="font-medium text-yellow-700 dark:text-yellow-300">Módosítás:</span>
                </div>
                <p className="text-yellow-600 dark:text-yellow-400">{exercise.modifications}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const WorkoutSection = ({ title, exercises, dayNumber, section }: {
    title: string;
    exercises: Exercise[];
    dayNumber: number;
    section: string;
  }) => (
    <div className="space-y-3">
      <h3 className="font-semibold text-lg flex items-center space-x-2">
        <span className="w-2 h-2 rounded-full bg-primary"></span>
        <span>{title}</span>
        <Badge variant="outline">{exercises.length} gyakorlat</Badge>
      </h3>
      <div className="grid gap-3">
        {exercises.map((exercise, index) => (
          <ExerciseCard
            key={index}
            exercise={exercise}
            dayNumber={dayNumber}
            section={section}
            index={index}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Week Selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">60 Napos Edzésterv</CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedWeek(Math.max(1, selectedWeek - 1))}
                disabled={selectedWeek === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <Select value={selectedWeek.toString()} onValueChange={(value) => setSelectedWeek(parseInt(value))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: totalWeeks }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1}. hét
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedWeek(Math.min(totalWeeks, selectedWeek + 1))}
                disabled={selectedWeek === totalWeeks}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
              🛡️ Scoliosis-barát edzésterv
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Minden gyakorlat gerinckímélő</li>
              <li>• Nincs háthajlítás vagy túlzott gerincterhelés</li>
              <li>• Fokozatos nehezítés 60 nap alatt</li>
              <li>• Saját testsúlyos gyakorlatok</li>
            </ul>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
            {currentWeekWorkouts.map((workout) => {
              const isSelected = selectedDay === workout.day;
              const weekDays = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
              const weekDay = weekDays[(workout.day - 1) % 7];
              const stats = getWorkoutStats(workout.day);
              
              return (
                <Card 
                  key={workout.day}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedDay(workout.day)}
                >
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{workout.day}. nap</div>
                      <h3 className="font-semibold mb-2">{weekDay}</h3>
                      
                      <div className="space-y-2">
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs text-white ${getDifficultyColor(workout.difficulty)}`}>
                          {workout.difficulty}
                        </div>
                        
                        <div className="text-xs space-y-1">
                          <div className="text-gray-600 dark:text-gray-400">
                            <Clock className="inline mr-1" size={10} />
                            {workout.totalDuration}
                          </div>
                          {stats && (
                            <div className="text-orange-600 dark:text-orange-400">
                              <Flame className="inline mr-1" size={10} />
                              {stats.estimatedCalories} kcal
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Day Details */}
      {selectedWorkout && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {selectedWorkout.title}
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedWorkout.notes}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className={`${getDifficultyColor(selectedWorkout.difficulty)} text-white`}>
                  {selectedWorkout.difficulty}
                </Badge>
                <Badge variant="secondary">
                  <Clock className="mr-1" size={12} />
                  {selectedWorkout.totalDuration}
                </Badge>
                {workoutStats && (
                  <Badge variant="outline">
                    <Flame className="mr-1" size={12} />
                    {workoutStats.estimatedCalories} kcal
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <WorkoutSection
                title="🔥 Bemelegítés"
                exercises={selectedWorkout.warmUp}
                dayNumber={selectedWorkout.day}
                section="warmup"
              />
              
              <WorkoutSection
                title="💪 Fő edzés"
                exercises={selectedWorkout.mainWorkout}
                dayNumber={selectedWorkout.day}
                section="main"
              />
              
              <WorkoutSection
                title="🧘 Levezetés"
                exercises={selectedWorkout.coolDown}
                dayNumber={selectedWorkout.day}
                section="cooldown"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}