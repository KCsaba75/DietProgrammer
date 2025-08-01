// 60-day spine-friendly workout plan designed for scoliosis considerations
// All exercises avoid back extensions and excessive spinal loading

export interface Exercise {
  name: string;
  duration?: string;
  description: string;
  sets?: string;
  reps?: string;
  restTime?: string;
  modifications: string;
  spineNote: string;
}

export interface WorkoutDay {
  day: number;
  title: string;
  totalDuration: string;
  warmUp: Exercise[];
  mainWorkout: Exercise[];
  coolDown: Exercise[];
  notes: string;
  difficulty: 'Kezdő' | 'Haladó' | 'Nehéz';
}

const generateWorkoutPlan = (): WorkoutDay[] => {
  const exerciseTemplates = {
    warmUp: [
      {
        name: "Nyaki forgás",
        duration: "2 perc",
        description: "Lassan forgasd a fejed mindkét irányba",
        modifications: "Lassú, kontrollált mozgás",
        spineNote: "Gerincbarát - csak a nyaki rész mozog"
      },
      {
        name: "Váll körzés",
        duration: "2 perc",
        description: "Hátra- és előrefelé váll körzés",
        modifications: "Kisebb körzések ha fáj",
        spineNote: "Gerincbarát - nem terheli a hátot"
      },
      {
        name: "Oldal nyújtás",
        duration: "2 perc",
        description: "Állva, kar felemeléssel oldalsó nyújtás",
        modifications: "Csak kényelmes mértékig nyújtsd",
        spineNote: "Gerincbarát - kerüli a háthajlítást"
      }
    ],
    
    upperBody: [
      {
        name: "Módosított fekvőtámasz",
        sets: "3 sorozat",
        reps: "8-12 ismétlés",
        description: "Térdre támaszkodva vagy falhoz támaszkodva",
        restTime: "60 másodperc",
        modifications: "Fal ellen állva ha nehéz",
        spineNote: "Gerincbarát - semleges gerinctartás",
        duration: "5 perc"
      },
      {
        name: "Planking (deszkázás)",
        sets: "3 sorozat", 
        duration: "20-30 másodperc",
        description: "Könyökre támaszkodva, egyenes test",
        restTime: "60 másodperc",
        modifications: "Térden is végezhető",
        spineNote: "Gerincbarát - stabil core aktiválás"
      },
      {
        name: "Kézi súlyozás (ha van)",
        sets: "3 sorozat",
        reps: "12-15 ismétlés",
        description: "Könnyű súlyokkal bicepsz és tricepsz",
        restTime: "45 másodperc",
        modifications: "Vízes palackkal is helyettesíthető",
        spineNote: "Gerincbarát - ülő vagy álló pozícióban",
        duration: "6 perc"
      }
    ],

    lowerBody: [
      {
        name: "Guggolás",
        sets: "3 sorozat",
        reps: "10-15 ismétlés",
        description: "Széles lábtartással, kontrollált mozgás",
        restTime: "60 másodperc",
        modifications: "Széken ülve-felállva",
        spineNote: "Gerincbarát - egyenes háttartás",
        duration: "5 perc"
      },
      {
        name: "Lépés helyben",
        sets: "3 sorozat",
        reps: "20 lépés/láb",
        description: "Váltakozva lépés fel-le",
        restTime: "45 másodperc",
        modifications: "Alacsonyabb lépcsőfok",
        spineNote: "Gerincbarát - természetes mozgás",
        duration: "4 perc"
      },
      {
        name: "Láb emelés oldalra",
        sets: "3 sorozat",
        reps: "12 emelés/láb",
        description: "Oldalra nyújtott láb emelés",
        restTime: "30 másodperc",
        modifications: "Falhoz támaszkodva",
        spineNote: "Gerincbarát - semleges gerinc",
        duration: "3 perc"
      }
    ],

    cardio: [
      {
        name: "Helybenj árás",
        duration: "5 perc",
        description: "Lassú tempóban, kar lengetve",
        modifications: "Kevesebb idő ha kifárasztó",
        spineNote: "Gerincbarát - természetes járás szimulálása"
      },
      {
        name: "Láb emelés váltakozva",
        duration: "3 perc",
        description: "Helyben állva, váltakozó láb emelés",
        modifications: "Lassabb tempo",
        spineNote: "Gerincbarát - kontrollált mozgás"
      },
      {
        name: "Kar lengés",
        duration: "2 perc",
        description: "Különböző irányú kar mozgatok",
        modifications: "Kisebb mozgások",
        spineNote: "Gerincbarát - csak kar mozgás"
      }
    ],

    coolDown: [
      {
        name: "Mély légzés",
        duration: "3 perc",
        description: "Hassal lélegzés, relaxáció",
        modifications: "Ülő pozícióban is",
        spineNote: "Gerincbarát - pihenő pozíció"
      },
      {
        name: "Nyújtás ülve",
        duration: "5 perc",
        description: "Szemben ülve, láb és kar nyújtás",
        modifications: "Csak kényelmes mértékig",
        spineNote: "Gerincbarát - támogatott pozíció"
      }
    ]
  };

  const workoutPlan: WorkoutDay[] = [];

  for (let day = 1; day <= 60; day++) {
    const weekNumber = Math.ceil(day / 7);
    const dayOfWeek = ((day - 1) % 7) + 1;
    
    // Determine workout type and difficulty based on progression
    let workoutType: 'upper' | 'lower' | 'cardio' | 'recovery' = 'upper';
    let difficulty: 'Kezdő' | 'Haladó' | 'Nehéz' = 'Kezdő';
    
    // Progressive difficulty
    if (weekNumber <= 2) difficulty = 'Kezdő';
    else if (weekNumber <= 6) difficulty = 'Haladó';
    else difficulty = 'Nehéz';
    
    // Workout rotation
    if (dayOfWeek === 1 || dayOfWeek === 4) workoutType = 'upper';
    else if (dayOfWeek === 2 || dayOfWeek === 5) workoutType = 'lower';
    else if (dayOfWeek === 3 || dayOfWeek === 6) workoutType = 'cardio';
    else workoutType = 'recovery';

    // Build main workout based on type
    let mainWorkout: Exercise[] = [];
    let title = "";
    let totalDuration = "";
    
    switch (workoutType) {
      case 'upper':
        mainWorkout = [...exerciseTemplates.upperBody];
        title = "Felső test erősítés";
        totalDuration = "25-30 perc";
        break;
      case 'lower':
        mainWorkout = [...exerciseTemplates.lowerBody];
        title = "Alsó test erősítés";
        totalDuration = "25-30 perc";
        break;
      case 'cardio':
        mainWorkout = [...exerciseTemplates.cardio];
        title = "Kardió edzés";
        totalDuration = "20-25 perc";
        break;
      case 'recovery':
        mainWorkout = [
          {
            name: "Könnyű nyújtás",
            duration: "10 perc",
            description: "Teljes test lágy nyújtása",
            modifications: "Csak jó érzésig nyújtsd",
            spineNote: "Gerincbarát - támogatott pozíciókban"
          },
          {
            name: "Relaxáció",
            duration: "10 perc", 
            description: "Mély légzés és pihenés",
            modifications: "Kényelmes pozícióban",
            spineNote: "Gerincbarát - természetes testtartás"
          }
        ];
        title = "Helyreállító nap";
        totalDuration = "20 perc";
        break;
    }

    // Adjust difficulty by modifying sets/reps
    if (difficulty === 'Haladó') {
      mainWorkout = mainWorkout.map(exercise => ({
        ...exercise,
        sets: exercise.sets ? exercise.sets.replace(/\d+/, (match) => 
          Math.min(parseInt(match) + 1, 5).toString()) : exercise.sets,
        reps: exercise.reps ? exercise.reps.replace(/\d+-\d+/, (match) => {
          const [min, max] = match.split('-').map(Number);
          return `${min + 2}-${max + 3}`;
        }) : exercise.reps
      }));
    } else if (difficulty === 'Nehéz') {
      mainWorkout = mainWorkout.map(exercise => ({
        ...exercise,
        sets: exercise.sets ? exercise.sets.replace(/\d+/, (match) => 
          Math.min(parseInt(match) + 2, 6).toString()) : exercise.sets,
        reps: exercise.reps ? exercise.reps.replace(/\d+-\d+/, (match) => {
          const [min, max] = match.split('-').map(Number);
          return `${min + 4}-${max + 6}`;
        }) : exercise.reps
      }));
    }

    const dayPlan: WorkoutDay = {
      day,
      title: `${day}. nap - ${title}`,
      totalDuration,
      difficulty,
      warmUp: [...exerciseTemplates.warmUp],
      mainWorkout,
      coolDown: [...exerciseTemplates.coolDown],
      notes: `Hét ${weekNumber}, ${difficulty} szint. ${
        workoutType === 'recovery' 
          ? 'Pihenő nap - csak könnyű nyújtás és relaxáció.' 
          : 'Minden gyakorlat gerinckímélő, scoliosis-barát megoldás.'
      }`
    };

    workoutPlan.push(dayPlan);
  }

  return workoutPlan;
};

export const workoutPlan = generateWorkoutPlan();

export const getWorkoutByDay = (day: number): WorkoutDay | undefined => {
  return workoutPlan.find(workout => workout.day === day);
};

export const getCurrentWeekWorkouts = (currentDay: number): WorkoutDay[] => {
  const weekStart = Math.floor((currentDay - 1) / 7) * 7 + 1;
  const weekEnd = weekStart + 6;
  return workoutPlan.filter(workout => workout.day >= weekStart && workout.day <= weekEnd);
};

export const getWorkoutStats = (day: number) => {
  const workout = getWorkoutByDay(day);
  if (!workout) return null;
  
  const totalExercises = workout.warmUp.length + workout.mainWorkout.length + workout.coolDown.length;
  const estimatedCalories = workout.difficulty === 'Kezdő' ? 150 : 
                           workout.difficulty === 'Haladó' ? 200 : 250;
  
  return {
    totalExercises,
    estimatedCalories,
    difficulty: workout.difficulty,
    duration: workout.totalDuration
  };
};