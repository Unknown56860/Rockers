"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
}

export function Goals() {
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    target: '',
    current: '',
    deadline: '',
  });
  const [loading, setLoading] = useState(true);

  // Load goals from API
  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/goals');
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      } else {
        throw new Error('Failed to fetch goals');
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
      toast({
        title: "Error",
        description: "Failed to load goals",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createGoal = async () => {
    if (!newGoal.name || !newGoal.target || !newGoal.deadline) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const goalData = {
        name: newGoal.name,
        target: parseFloat(newGoal.target),
        current: parseFloat(newGoal.current) || 0,
        deadline: newGoal.deadline,
      };

      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(goalData)
      });

      if (response.ok) {
        const newGoalResponse = await response.json();
        setGoals([...goals, newGoalResponse]);
        setNewGoal({ name: '', target: '', current: '', deadline: '' });
        setIsCreating(false);
        
        toast({
          title: "Goal created",
          description: `${newGoalResponse.name} has been created successfully`,
        });
      } else {
        throw new Error('Failed to create goal');
      }
    } catch (error) {
      console.error('Error creating goal:', error);
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive"
      });
    }
  };

  const updateGoalProgress = async (id: string, amount: number) => {
    try {
      const goal = goals.find(g => g.id === id);
      if (!goal) return;

      const newCurrent = Math.min(goal.current + amount, goal.target);

      const response = await fetch(`/api/goals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current: newCurrent })
      });

      if (response.ok) {
        const updatedGoal = await response.json();
        setGoals(goals.map(g => g.id === id ? updatedGoal : g));
        
        toast({
          title: "Goal updated",
          description: `Progress updated for ${goal.name}`,
        });
      } else {
        throw new Error('Failed to update goal');
      }
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: "Error",
        description: "Failed to update goal",
        variant: "destructive"
      });
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      // In a real implementation, you would have a DELETE endpoint
      setGoals(goals.filter(goal => goal.id !== id));
      toast({
        title: "Goal deleted",
        description: "Goal has been removed",
      });
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading goals...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Financial Goals</h1>
          <p className="text-gray-400">Set and track your financial objectives</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          New Goal
        </Button>
      </div>

      {/* Create Goal Modal */}
      {isCreating && (
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardHeader>
            <CardTitle>Create New Goal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Goal Name"
              value={newGoal.name}
              onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Input
              type="number"
              placeholder="Target Amount"
              value={newGoal.target}
              onChange={(e) => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Input
              type="number"
              placeholder="Current Amount (optional)"
              value={newGoal.current}
              onChange={(e) => setNewGoal(prev => ({ ...prev, current: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Input
              type="date"
              placeholder="Deadline"
              value={newGoal.deadline}
              onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <div className="flex gap-2">
              <Button onClick={createGoal} className="flex-1">
                Create Goal
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Goals List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map((goal) => {
          const progress = (goal.current / goal.target) * 100;
          const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
          const isOverdue = new Date(goal.deadline) < new Date();

          return (
            <Card key={goal.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{goal.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteGoal(goal.id)}
                    className="text-gray-400 hover:text-red-400"
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-2xl font-bold text-blue-400">
                    ${goal.current.toLocaleString()}
                  </span>
                  <span className="text-lg text-gray-400">
                    of ${goal.target.toLocaleString()}
                  </span>
                </div>
                
                <Progress value={progress} className="h-2" />
                
                <div className="text-sm text-gray-400">
                  {Math.round(progress)}% completed
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className={isOverdue ? "text-red-400" : "text-gray-400"}>
                    {isOverdue ? "Overdue" : `${daysLeft} days left`}
                  </span>
                  <span className="text-gray-400">
                    {new Date(goal.deadline).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateGoalProgress(goal.id, 100)}
                    className="flex-1"
                  >
                    +$100
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateGoalProgress(goal.id, 500)}
                    className="flex-1"
                  >
                    +$500
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => updateGoalProgress(goal.id, 1000)}
                    className="flex-1"
                  >
                    +$1000
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        
        {goals.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">
            <p className="mb-4">No goals yet. Create your first financial goal!</p>
            <Button onClick={() => setIsCreating(true)}>
              Create Goal
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}