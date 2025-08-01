import { useState } from "react";
import { useTheme } from "./theme-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun, User, Dumbbell, Home, Play, Utensils, TrendingUp, LogOut } from "lucide-react";

type TabType = "home" | "users" | "programs" | "diet" | "exercise" | "progress";

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  currentUser: { id: string; username: string };
  onLogout: () => void;
  isProgramActive: boolean;
}

export function Navigation({ activeTab, onTabChange, currentUser, onLogout, isProgramActive }: NavigationProps) {
  const { theme, toggleTheme } = useTheme();

  const tabs = [
    { id: "home" as TabType, label: "Kezdőlap", icon: Home, requiresProgram: false },
    { id: "users" as TabType, label: "Felhasználók", icon: User, requiresProgram: false },
    { id: "programs" as TabType, label: "Programok", icon: Play, requiresProgram: false },
    { id: "diet" as TabType, label: "Étrend", icon: Utensils, requiresProgram: true },
    { id: "exercise" as TabType, label: "Edzés", icon: Dumbbell, requiresProgram: true },
    { id: "progress" as TabType, label: "Haladás", icon: TrendingUp, requiresProgram: true },
  ].filter(tab => !tab.requiresProgram || isProgramActive);

  return (
    <>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center">
                <Dumbbell className="text-white text-lg" size={20} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Fogyási Program</h1>
            </div>
            
            {/* Theme Toggle and User */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-yellow-400" />
                ) : (
                  <Moon className="h-4 w-4 text-gray-600" />
                )}
              </Button>
              
              {/* User Profile */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="text-white text-sm" size={16} />
                </div>
                <span className="text-sm font-medium">{currentUser.username}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onLogout}
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                  title="Kijelentkezés"
                >
                  <LogOut className="h-4 w-4 text-gray-600" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto py-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap
                    ${isActive 
                      ? "text-primary bg-primary/10 dark:bg-primary/20" 
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                    }
                  `}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
