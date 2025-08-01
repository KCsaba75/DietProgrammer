import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  ChevronRight
} from "lucide-react";
import { workoutPlan, getCurrentWeekWorkouts, getTotalWeeks, type DayWorkout, type Exercise } from "@/data/workoutPlan";

interface WorkoutPlannerProps {
  onExerciseComplete: (exerciseCount: number) => void;
}

export function WorkoutPlanner({ onExerciseComplete }: WorkoutPlannerProps) {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  
  const totalWeeks = getTotalWeeks();
  const currentWeekWorkouts = getCurrentWeekWorkouts((selectedWeek - 1) * 7 + 1);
  const selectedWorkout = selectedDay ? workoutPlan.find(w => w.day === selectedDay) : null;

  const handleExerciseToggle = (dayNumber: number, exerciseIndex: number, checked: boolean) => {
    const exerciseId = `${dayNumber}-${exerciseIndex}`;
    const newCompleted = new Set(completedExercises);
    
    if (checked) {
      newCompleted.add(exerciseId);
    } else {
      newCompleted.delete(exerciseId);
    }
    
    setCompletedExercises(newCompleted);
    
    // Count total completed exercises for the current day
    if (selectedWorkout) {
      const dayCompletedCount = selectedWorkout.exercises.filter((_, index) => 
        newCompleted.has(`${selectedDay}-${index}`)
      ).length;
      
      onExerciseComplete(dayCompletedCount);
    }
  };

  const getCompletedExercisesForDay = (dayNumber: number): number => {
    const workout = workoutPlan.find(w => w.day === dayNumber);
    if (!workout) return 0;
    
    return workout.exercises.filter((_, index) => 
      completedExercises.has(`${dayNumber}-${index}`)
    ).length;
  };

  const getTotalCaloriesForDay = (dayNumber: number): number => {
    const workout = workoutPlan.find(w => w.day === dayNumber);
    if (!workout) return 0;
    
    return workout.exercises.reduce((total, exercise, index) => {
      const isCompleted = completedExercises.has(`${dayNumber}-${index}`);
      return total + (isCompleted ? exercise.calories : 0);
    }, 0);
  };

  const getDayProgress = (dayNumber: number): number => {
    const workout = workoutPlan.find(w => w.day === dayNumber);
    if (!workout || workout.exercises.length === 0) return 0;
    
    const completed = getCompletedExercisesForDay(dayNumber);
    return (completed / workout.exercises.length) * 100;
  };

  const ExerciseCard = ({ exercise, dayNumber, exerciseIndex }: { 
    exercise: Exercise; 
    dayNumber: number; 
    exerciseIndex: number; 
  }) => {
    const exerciseId = `${dayNumber}-${exerciseIndex}`;
    const isCompleted = completedExercises.has(exerciseId);
    
    return (
      <div className={`border rounded-lg p-4 transition-all ${
        isCompleted ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'
      }`}>
        <div className="flex items-start space-x-3">
          <Checkbox
            checked={isCompleted}
            onCheckedChange={(checked) => 
              handleExerciseToggle(dayNumber, exerciseIndex, checked as boolean)
            }
            className="mt-1"
          />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h4 className={`font-semibold ${isCompleted ? 'text-green-700 dark:text-green-300' : ''}`}>
                {exercise.name}
              </h4>
              <div className="flex items-center space-x-2">
                <Badge variant={exercise.type === 'cardio' ? 'secondary' : 'outline'}>
                  {exercise.type === 'cardio' ? <Heart size={12} className="mr-1" /> : <Dumbbell size={12} className="mr-1" />}
                  {exercise.type === 'cardio' ? 'Kardió' : 'Erősítés'}
                </Badge>
                <div className="flex items-center text-sm text-orange-600 dark:text-orange-400">
                  <Flame size={12} className="mr-1" />
                  {exercise.calories} kcal
                </div>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {exercise.description}
            </p>
            
            <div className="flex items-center text-sm space-x-4">
              {exercise.duration && (
                <div className="flex items-center">
                  <Clock size={12} className="mr-1" />
                  {exercise.duration}
                </div>
              )}
              {exercise.reps && (
                <div className="flex items-center">
                  <Target size={12} className="mr-1" />
                  {exercise.reps}
                  {exercise.sets && ` × ${exercise.sets} sorozat`}
                </div>
              )}
            </div>
            
            {exercise.spineNeutral && (
              <Badge variant="outline" className="mt-2 text-xs bg-blue-50 dark:bg-blue-900/20">
                🛡️ Gerinckímélő
              </Badge>
            )}
          </div>
        </div>
      </div>
    );
  };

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
            {currentWeekWorkouts.map((workout) => {
              const isSelected = selectedDay === workout.day;
              const progress = getDayProgress(workout.day);
              const completedCount = getCompletedExercisesForDay(workout.day);
              const totalCalories = getTotalCaloriesForDay(workout.day);
              
              return (
                <Card 
                  key={workout.day}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? 'ring-2 ring-primary' : ''
                  } ${
                    workout.restDay ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                  onClick={() => setSelectedDay(workout.day)}
                >
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500">{workout.day}. nap</span>
                        {progress === 100 && (
                          <CheckCircle2 size={16} className="text-green-500" />
                        )}
                      </div>
                      
                      <h3 className="font-semibold mb-1">{workout.weekDay}</h3>
                      
                      {workout.restDay ? (
                        <div className="text-center py-4">
                          <div className="text-2xl mb-2">🛌</div>
                          <p className="text-sm text-blue-600 dark:text-blue-400">Pihenőnap</p>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {workout.focus}
                          </p>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-center text-xs">
                              <Clock size={12} className="mr-1" />
                              {workout.totalDuration}
                            </div>
                            
                            <Progress value={progress} className="h-2" />
                            
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {completedCount}/{workout.exercises.length} gyakorlat
                            </div>
                            
                            {totalCalories > 0 && (
                              <div className="flex items-center justify-center text-xs text-orange-600 dark:text-orange-400">
                                <Flame size={12} className="mr-1" />
                                {totalCalories} kcal
                              </div>
                            )}
                          </div>
                        </>
                      )}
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
                  {selectedWorkout.day}. nap - {selectedWorkout.weekDay}
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-400">{selectedWorkout.focus}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Clock size={16} className="mr-1" />
                  {selectedWorkout.totalDuration}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {selectedWorkout.restDay ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🛌</div>
                <h3 className="text-xl font-semibold mb-2">Pihenőnap</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Ma teljes pihenés! A test regenerációja ugyanolyan fontos, mint az edzés.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    🎯 Gerinckímélő Edzési Irányelvek
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Minden gyakorlat neutrális gerinctartással</li>
                    <li>• Nincs háthajlítás vagy túlzott rotáció</li>
                    <li>• Core stabilizáció előtérben</li>
                    <li>• Fokozatos intenzitásnövelés</li>
                  </ul>
                </div>
                
                <div className="space-y-3">
                  {selectedWorkout.exercises.map((exercise, index) => (
                    <ExerciseCard
                      key={index}
                      exercise={exercise}
                      dayNumber={selectedWorkout.day}
                      exerciseIndex={index}
                    />
                  ))}
                </div>
                
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Napi összesítő</span>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center">
                        <CheckCircle2 size={16} className="mr-1 text-green-500" />
                        {getCompletedExercisesForDay(selectedWorkout.day)}/{selectedWorkout.exercises.length} gyakorlat
                      </div>
                      <div className="flex items-center text-orange-600 dark:text-orange-400">
                        <Flame size={16} className="mr-1" />
                        {getTotalCaloriesForDay(selectedWorkout.day)} kcal égetve
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}