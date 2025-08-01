// 60-day meal plan without fish and boiled eggs
// Calorie-conscious Hungarian cuisine focused on weight loss

export interface Meal {
  name: string;
  ingredients: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  instructions: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface DayMealPlan {
  day: number;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snack: Meal;
  };
  totalCalories: number;
}

const generateMealPlan = (): DayMealPlan[] => {
  const mealTemplates = {
    breakfast: [
      {
        name: "Zabkása gyümölccsel",
        ingredients: "50g zab, 200ml növényi tej, 1 alma, fahéj, méz",
        calories: 280,
        protein: 8,
        carbs: 45,
        fat: 7,
        instructions: "A zabot forrázd le a növényi tejjel, add hozzá a reszelt almát és fűszerezd fahéjjal. Egy kevés mézzel édesítsd.",
        mealType: 'breakfast' as const
      },
      {
        name: "Görög joghurt bogyós gyümölcsökkel",
        ingredients: "150g görög joghurt, 80g áfonya, 20g dió, méz",
        calories: 260,
        protein: 15,
        carbs: 25,
        fat: 12,
        instructions: "A joghurtot tedd tálba, szórd meg a bogyós gyümölcsökkel és dióval. Egy kevés mézzel ízesítsd.",
        mealType: 'breakfast' as const
      },
      {
        name: "Avokádó pirítós",
        ingredients: "1 szelet teljes kiőrlésű kenyér, fél avokádó, paradicsom, só, bors",
        calories: 220,
        protein: 6,
        carbs: 20,
        fat: 14,
        instructions: "A kenyeret pirítsd meg, az avokádót törjük villa segítségével, sóval-borssal ízesítsd és kenjd a pirításra. Tegyél rá paradicsomkarikákat.",
        mealType: 'breakfast' as const
      }
    ],
    lunch: [
      {
        name: "Csirkemell saláta",
        ingredients: "120g grillezett csirkemell, vegyes saláta, paradicsom, uborka, olívaolaj, citrom",
        calories: 320,
        protein: 35,
        carbs: 8,
        fat: 15,
        instructions: "A csirkemellet grillezd meg fűszerekkel. Vegyes salátával, paradicsommal, uborkával tálald, olívaolaj-citromos öntettel.",
        mealType: 'lunch' as const
      },
      {
        name: "Quinoa tál zöldségekkel",
        ingredients: "80g quinoa, cukkini, paprika, sárgarépa, olivaolaj, fűszerek",
        calories: 340,
        protein: 12,
        carbs: 50,
        fat: 11,
        instructions: "A quinoát főzd meg, a zöldségeket vágjuk kockára és párold meg olivaolajon. Keverjük össze fűszerekkel.",
        mealType: 'lunch' as const
      },
      {
        name: "Lencse főzelék",
        ingredients: "100g vörös lencse, sárgarépa, hagyma, fokhagyma, babérlevél",
        calories: 290,
        protein: 18,
        carbs: 45,
        fat: 3,
        instructions: "A lencsét főzd meg zöldségekkel és fűszerekkel. Krémes állagúra turmixold.",
        mealType: 'lunch' as const
      }
    ],
    dinner: [
      {
        name: "Sült zöldségek cottage cheese-szel",
        ingredients: "Cukkini, padlizsán, paprika, cottage cheese, olívaolaj, oregano",
        calories: 250,
        protein: 15,
        carbs: 18,
        fat: 12,
        instructions: "A zöldségeket szeleteld fel és süsd meg oreganóval. Cottage cheese-szel tálald.",
        mealType: 'dinner' as const
      },
      {
        name: "Miso leves tofuval",
        ingredients: "Miso paszta, tofu, wakame alga, tavaszi hagyma, gombák",
        calories: 180,
        protein: 12,
        carbs: 15,
        fat: 8,
        instructions: "A miso pasztát olvasd fel forró vízben, add hozzá a kockázott tofut és gombákat.",
        mealType: 'dinner' as const
      },
      {
        name: "Török rakott zöldség",
        ingredients: "Padlizsán, cukkini, paradicsom, vöröshagyma, fokhagyma, olivaolaj",
        calories: 220,
        protein: 6,
        carbs: 25,
        fat: 11,
        instructions: "A zöldségeket rétegezd egy tepsiben, olivaolajon és fűszerekkel süsd meg.",
        mealType: 'dinner' as const
      }
    ],
    snack: [
      {
        name: "Mandula és gyümölcs",
        ingredients: "20g mandula, 1 közepes alma",
        calories: 150,
        protein: 5,
        carbs: 18,
        fat: 7,
        instructions: "A mandulát és almát együtt fogyaszd nassolásként.",
        mealType: 'snack' as const
      },
      {
        name: "Zöld smoothie",
        ingredients: "Spenót, banán, kókusztek, chia mag, víz",
        calories: 140,
        protein: 4,
        carbs: 22,
        fat: 5,
        instructions: "Összes hozzávalót turmixold össze és rögtön fogyaszd.",
        mealType: 'snack' as const
      },
      {
        name: "Humusz zöldségekkel",
        ingredients: "30g humusz, sárgarépa, uborka, paprika",
        calories: 120,
        protein: 6,
        carbs: 15,
        fat: 4,
        instructions: "A zöldségeket szeleteld fel és a humusz-szal tálald.",
        mealType: 'snack' as const
      }
    ]
  };

  const mealPlan: DayMealPlan[] = [];

  for (let day = 1; day <= 60; day++) {
    // Progressive calorie reduction (starting at 1500, gradually reducing to 1200)
    const weekNumber = Math.ceil(day / 7);
    const calorieReduction = Math.min((weekNumber - 1) * 20, 300); // Max 300 cal reduction
    const targetCalories = 1500 - calorieReduction;
    
    // Select varied meals based on day to avoid repetition
    const breakfastIndex = (day - 1) % mealTemplates.breakfast.length;
    const lunchIndex = (day - 1) % mealTemplates.lunch.length;
    const dinnerIndex = (day - 1) % mealTemplates.dinner.length;
    const snackIndex = (day - 1) % mealTemplates.snack.length;
    
    // Get base meals
    const breakfast = { ...mealTemplates.breakfast[breakfastIndex] };
    const lunch = { ...mealTemplates.lunch[lunchIndex] };
    const dinner = { ...mealTemplates.dinner[dinnerIndex] };
    const snack = { ...mealTemplates.snack[snackIndex] };
    
    // Adjust portions to meet calorie targets
    const totalBasicalories = breakfast.calories + lunch.calories + dinner.calories + snack.calories;
    const adjustmentFactor = targetCalories / totalBasicalories;
    
    if (adjustmentFactor < 1) {
      // Reduce portions proportionally
      breakfast.calories = Math.round(breakfast.calories * adjustmentFactor);
      lunch.calories = Math.round(lunch.calories * adjustmentFactor);
      dinner.calories = Math.round(dinner.calories * adjustmentFactor);
      snack.calories = Math.round(snack.calories * adjustmentFactor);
    }
    
    const dayPlan: DayMealPlan = {
      day,
      meals: {
        breakfast,
        lunch,
        dinner,
        snack
      },
      totalCalories: breakfast.calories + lunch.calories + dinner.calories + snack.calories
    };
    
    mealPlan.push(dayPlan);
  }
  
  return mealPlan;
};

export const mealPlan = generateMealPlan();

export const getMealPlanByDay = (day: number): DayMealPlan | undefined => {
  return mealPlan.find(plan => plan.day === day);
};

export const getCurrentWeekMealPlans = (currentDay: number): DayMealPlan[] => {
  const weekStart = Math.floor((currentDay - 1) / 7) * 7 + 1;
  const weekEnd = weekStart + 6;
  return mealPlan.filter(plan => plan.day >= weekStart && plan.day <= weekEnd);
};

export const getMealsByType = (day: number, mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'): Meal | undefined => {
  const dayPlan = getMealPlanByDay(day);
  return dayPlan?.meals[mealType];
};