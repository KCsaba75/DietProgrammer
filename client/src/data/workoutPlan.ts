// 60-day bodyweight and cardio workout plan
// Each workout is 30 minutes, spine-friendly for scoliosis

export interface Exercise {
  name: string;
  type: 'bodyweight' | 'cardio';
  duration?: string;
  reps?: string;
  sets?: number;
  calories: number;
  description: string;
  spineNeutral: boolean;
}

export interface DayWorkout {
  day: number;
  weekDay: string;
  focus: string;
  totalDuration: string;
  exercises: Exercise[];
  restDay: boolean;
}

const generateWorkoutPlan = (): DayWorkout[] => {
  const workouts: DayWorkout[] = [];
  
  // Base workout templates for progression
  const workoutTemplates = {
    upperBody: {
      focus: "Felső test erősítés",
      exercises: [
        { name: "Wall Push-ups", type: 'bodyweight' as const, reps: "8-12", sets: 3, calories: 25, description: "Fal támasztás, neutrális gerinc", spineNeutral: true },
        { name: "Seated Arm Circles", type: 'bodyweight' as const, duration: "2 perc", calories: 15, description: "Váll mobilitás ülő pozícióban", spineNeutral: true },
        { name: "Standing Row (Resistance Band)", type: 'bodyweight' as const, reps: "10-15", sets: 3, calories: 30, description: "Háterősítés neutrális tartással", spineNeutral: true },
        { name: "Plank Hold", type: 'bodyweight' as const, duration: "20-30 mp", sets: 3, calories: 20, description: "Core stabilizáció", spineNeutral: true },
        { name: "Light Cardio Walk", type: 'cardio' as const, duration: "15 perc", calories: 60, description: "Alacsony intenzitású kardió", spineNeutral: true }
      ]
    },
    lowerBody: {
      focus: "Alsó test erősítés", 
      exercises: [
        { name: "Chair Squats", type: 'bodyweight' as const, reps: "8-12", sets: 3, calories: 35, description: "Kontrollált guggolás", spineNeutral: true },
        { name: "Calf Raises", type: 'bodyweight' as const, reps: "12-15", sets: 3, calories: 20, description: "Lábikra erősítés", spineNeutral: true },
        { name: "Side Steps", type: 'bodyweight' as const, reps: "10 per irány", sets: 3, calories: 25, description: "Oldalsó mozgás", spineNeutral: true },
        { name: "Glute Bridges", type: 'bodyweight' as const, reps: "10-15", sets: 3, calories: 30, description: "Fenék erősítés", spineNeutral: true },
        { name: "Gentle Walking", type: 'cardio' as const, duration: "12 perc", calories: 50, description: "Regenerációs séta", spineNeutral: true }
      ]
    },
    cardio: {
      focus: "Kardiovaskuláris kondíció",
      exercises: [
        { name: "Marching in Place", type: 'cardio' as const, duration: "5 perc", calories: 25, description: "Helyben menetelés", spineNeutral: true },
        { name: "Arm Swings", type: 'bodyweight' as const, duration: "3 perc", calories: 15, description: "Kar lengető mozgás", spineNeutral: true },
        { name: "Step Touch", type: 'cardio' as const, duration: "8 perc", calories: 40, description: "Oldalazó lépések", spineNeutral: true },
        { name: "Gentle Dance Moves", type: 'cardio' as const, duration: "10 perc", calories: 50, description: "Lágy tánc mozgás", spineNeutral: true },
        { name: "Cool Down Walk", type: 'cardio' as const, duration: "4 perc", calories: 20, description: "Lehűtő séta", spineNeutral: true }
      ]
    },
    flexibility: {
      focus: "Nyújtás és mobilitás",
      exercises: [
        { name: "Neck Rolls", type: 'bodyweight' as const, duration: "2 perc", calories: 10, description: "Nyak mobilitás", spineNeutral: true },
        { name: "Shoulder Shrugs", type: 'bodyweight' as const, reps: "10-15", sets: 2, calories: 15, description: "Váll relaxáció", spineNeutral: true },
        { name: "Seated Spinal Twist", type: 'bodyweight' as const, reps: "5 per irány", sets: 2, calories: 20, description: "Gerinc mobilitás ülve", spineNeutral: true },
        { name: "Leg Extensions", type: 'bodyweight' as const, reps: "8-12 per láb", sets: 2, calories: 25, description: "Láb nyújtás", spineNeutral: true },
        { name: "Deep Breathing", type: 'bodyweight' as const, duration: "15 perc", calories: 30, description: "Relaxációs légzés", spineNeutral: true }
      ]
    },
    active_recovery: {
      focus: "Aktív regeneráció",
      exercises: [
        { name: "Gentle Yoga Poses", type: 'bodyweight' as const, duration: "10 perc", calories: 30, description: "Gerinckímélő jóga", spineNeutral: true },
        { name: "Light Stretching", type: 'bodyweight' as const, duration: "10 perc", calories: 25, description: "Teljes test nyújtás", spineNeutral: true },
        { name: "Mindful Walking", type: 'cardio' as const, duration: "10 perc", calories: 35, description: "Tudatos séta", spineNeutral: true }
      ]
    }
  };

  const weekDays = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  
  // Generate 60 days with progressive difficulty
  for (let day = 1; day <= 60; day++) {
    const weekNumber = Math.ceil(day / 7);
    const dayOfWeek = ((day - 1) % 7);
    const weekDay = weekDays[dayOfWeek];
    
    // Progressive intensity multiplier
    const progressionWeek = Math.ceil(day / 7);
    const intensityMultiplier = 1 + (progressionWeek - 1) * 0.1; // 10% increase per week
    
    let dayWorkout: DayWorkout;
    
    // Rest day pattern (every 7th day)
    if (day % 7 === 0) {
      dayWorkout = {
        day,
        weekDay,
        focus: "Pihenőnap",
        totalDuration: "Regeneráció",
        exercises: [],
        restDay: true
      };
    } else {
      // Workout pattern: Upper, Lower, Cardio, Upper, Lower, Flexibility
      const workoutType = [
        workoutTemplates.upperBody,
        workoutTemplates.lowerBody, 
        workoutTemplates.cardio,
        workoutTemplates.upperBody,
        workoutTemplates.lowerBody,
        workoutTemplates.flexibility
      ][dayOfWeek];
      
      // Create a simple copy with progression
      const baseExercises = workoutType.exercises;
      const progressedExercises: Exercise[] = baseExercises.map(exercise => {
        const progressedExercise: Exercise = { ...exercise };
        
        // Simple progression for calories
        progressedExercise.calories = Math.round(exercise.calories * intensityMultiplier);
        
        // Simple progression for reps (if exists)
        if ('reps' in exercise && exercise.reps && exercise.type === 'bodyweight') {
          const match = exercise.reps.match(/(\d+)/);
          if (match) {
            const baseReps = parseInt(match[1]);
            const newReps = Math.min(baseReps + Math.floor((progressionWeek - 1) * 2), baseReps * 1.5);
            progressedExercise.reps = exercise.reps.replace(/\d+/, newReps.toString());
          }
        }
        
        // Simple progression for duration (if exists and cardio)
        if ('duration' in exercise && exercise.duration && exercise.type === 'cardio') {
          const match = exercise.duration.match(/(\d+)/);
          if (match) {
            const baseDuration = parseInt(match[1]);
            const newDuration = Math.min(baseDuration + Math.floor((progressionWeek - 1) * 1), baseDuration * 1.3);
            progressedExercise.duration = exercise.duration.replace(/\d+/, newDuration.toString());
          }
        }
        
        return progressedExercise;
      });
      
      dayWorkout = {
        day,
        weekDay,
        focus: workoutType.focus,
        totalDuration: "30 perc",
        exercises: progressedExercises,
        restDay: false
      };
    }
    
    workouts.push(dayWorkout);
  }
  
  return workouts;
};

export const workoutPlan = generateWorkoutPlan();

export const getWorkoutByDay = (day: number): DayWorkout | undefined => {
  return workoutPlan.find(workout => workout.day === day);
};

export const getCurrentWeekWorkouts = (currentDay: number): DayWorkout[] => {
  const weekStart = Math.floor((currentDay - 1) / 7) * 7 + 1;
  const weekEnd = weekStart + 6;
  return workoutPlan.filter(workout => workout.day >= weekStart && workout.day <= weekEnd);
};

export const getTotalWeeks = (): number => {
  return Math.ceil(workoutPlan.length / 7);
};