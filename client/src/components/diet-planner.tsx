import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ChefHat, 
  Clock, 
  Users, 
  ChevronLeft,
  ChevronRight,
  Utensils,
  Coffee,
  Apple
} from "lucide-react";
import { mealPlan, getCurrentWeekMealPlans, getMealPlanByDay, type DayMealPlan, type Meal } from "@/data/mealPlan";

interface DietPlannerProps {
  currentDay?: number;
}

export function DietPlanner({ currentDay = 1 }: DietPlannerProps) {
  const [selectedWeek, setSelectedWeek] = useState(Math.ceil(currentDay / 7));
  const [selectedDay, setSelectedDay] = useState<number | null>(currentDay);
  
  const totalWeeks = Math.ceil(mealPlan.length / 7);
  const currentWeekMealPlans = getCurrentWeekMealPlans((selectedWeek - 1) * 7 + 1);
  const selectedDayPlan = selectedDay ? getMealPlanByDay(selectedDay) : null;

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return <Coffee size={16} className="text-orange-500" />;
      case 'lunch': return <Utensils size={16} className="text-blue-500" />;
      case 'dinner': return <ChefHat size={16} className="text-purple-500" />;
      case 'snack': return <Apple size={16} className="text-green-500" />;
      default: return <Utensils size={16} />;
    }
  };

  const getMealTypeLabel = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return 'Reggeli';
      case 'lunch': return 'Ebéd';
      case 'dinner': return 'Vacsora';
      case 'snack': return 'Tízórai/Uzsonna';
      default: return mealType;
    }
  };

  const MealCard = ({ meal, mealType }: { meal: Meal; mealType: string }) => (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getMealIcon(mealType)}
            <h3 className="font-semibold text-sm">{getMealTypeLabel(mealType)}</h3>
          </div>
          <Badge variant="outline" className="text-xs">
            {meal.calories} kcal
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <h4 className="font-semibold mb-2">{meal.name}</h4>
        
        <div className="space-y-2 text-sm">
          <div>
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Hozzávalók:</p>
            <p className="text-gray-600 dark:text-gray-400 text-xs">{meal.ingredients}</p>
          </div>
          
          <div>
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Elkészítés:</p>
            <p className="text-gray-600 dark:text-gray-400 text-xs">{meal.instructions}</p>
          </div>
          
          <div className="flex justify-between text-xs bg-gray-50 dark:bg-gray-800 rounded p-2">
            <span>Fehérje: {meal.protein}g</span>
            <span>Szénhidrát: {meal.carbs}g</span>
            <span>Zsír: {meal.fat}g</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Week Selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">60 Napos Étrend</CardTitle>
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
              🚫 Diétás korlátozások figyelembevételével
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Hal mentes receptek</li>
              <li>• Főtt tojás mentes ételek</li>
              <li>• Kalóriaszám alapú fogyókúra</li>
              <li>• Progresszív kalória csökkentés</li>
            </ul>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
            {currentWeekMealPlans.map((dayPlan) => {
              const isSelected = selectedDay === dayPlan.day;
              const weekDays = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
              const weekDay = weekDays[(dayPlan.day - 1) % 7];
              
              return (
                <Card 
                  key={dayPlan.day}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedDay(dayPlan.day)}
                >
                  <CardContent className="p-4">
                    <div className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{dayPlan.day}. nap</div>
                      <h3 className="font-semibold mb-2">{weekDay}</h3>
                      
                      <div className="space-y-1 text-xs">
                        <div className="text-orange-600 dark:text-orange-400">
                          {dayPlan.totalCalories} kcal
                        </div>
                        <div className="text-gray-600 dark:text-gray-400">
                          4 étkezés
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
      {selectedDayPlan && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">
                  {selectedDayPlan.day}. nap étrendje
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-400">
                  Összesen: {selectedDayPlan.totalCalories} kalória
                </p>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {selectedDayPlan.totalCalories} kcal
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MealCard meal={selectedDayPlan.meals.breakfast} mealType="breakfast" />
              <MealCard meal={selectedDayPlan.meals.lunch} mealType="lunch" />
              <MealCard meal={selectedDayPlan.meals.dinner} mealType="dinner" />
              <MealCard meal={selectedDayPlan.meals.snack} mealType="snack" />
            </div>
            
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="font-semibold mb-3">Napi összesítő</h4>
              <div className="grid grid-cols-4 gap-4 text-center text-sm">
                <div>
                  <div className="font-medium text-orange-600 dark:text-orange-400">
                    {selectedDayPlan.totalCalories}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Kalória</div>
                </div>
                <div>
                  <div className="font-medium text-blue-600 dark:text-blue-400">
                    {Object.values(selectedDayPlan.meals).reduce((sum, meal) => sum + meal.protein, 0).toFixed(1)}g
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Fehérje</div>
                </div>
                <div>
                  <div className="font-medium text-green-600 dark:text-green-400">
                    {Object.values(selectedDayPlan.meals).reduce((sum, meal) => sum + meal.carbs, 0).toFixed(1)}g
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Szénhidrát</div>
                </div>
                <div>
                  <div className="font-medium text-purple-600 dark:text-purple-400">
                    {Object.values(selectedDayPlan.meals).reduce((sum, meal) => sum + meal.fat, 0).toFixed(1)}g
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Zsír</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}