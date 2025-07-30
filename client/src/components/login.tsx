import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface LoginProps {
  onLogin: (userId: string, username: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [selectedUser, setSelectedUser] = useState("");
  const { toast } = useToast();

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
    queryFn: api.getUsers,
  });

  const handleQuickLogin = () => {
    if (!selectedUser) {
      toast({
        title: "Hiba",
        description: "Válassz ki egy felhasználót!",
        variant: "destructive",
      });
      return;
    }

    const user = users.find(u => u.id === selectedUser);
    if (user) {
      onLogin(user.id, user.username);
      toast({
        title: "Sikeres bejelentkezés!",
        description: `Üdvözlünk, ${user.username}!`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-xl mx-auto mb-4 flex items-center justify-center">
            <LogIn className="text-white" size={24} />
          </div>
          <CardTitle className="text-2xl font-bold">Bejelentkezés</CardTitle>
          <p className="text-gray-600 dark:text-gray-400">Fogyási Program Dashboard</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Login */}
          <div className="space-y-4">
            <Label>Gyors bejelentkezés</Label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Válassz felhasználót..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={handleQuickLogin} 
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/80 hover:to-primary text-white"
            >
              <LogIn className="mr-2" size={16} />
              Bejelentkezés
            </Button>
          </div>

          {users.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <UserPlus className="mx-auto text-4xl mb-4" size={48} />
              <p>Még nincsenek regisztrált felhasználók.</p>
              <p className="text-sm mt-2">
                Demo felhasználó: "demo" / "demo123"
              </p>
            </div>
          )}

          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
              <strong>Demo mód:</strong> Egyszerűen válassz egy felhasználót a listából vagy használd a demo fiókot.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}