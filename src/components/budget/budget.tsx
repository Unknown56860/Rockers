"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
  color: string;
}

interface Budget {
  id: string;
  name: string;
  totalBudget: number;
  categories: BudgetCategory[];
  period: 'monthly' | 'weekly' | 'yearly';
  createdAt?: Date;
  updatedAt?: Date;
}

const defaultCategories = [
  { name: 'Food & Dining', color: '#ef4444', icon: '🍔' },
  { name: 'Transportation', color: '#f97316', icon: '🚗' },
  { name: 'Shopping', color: '#eab308', icon: '🛍️' },
  { name: 'Entertainment', color: '#22c55e', icon: '🎬' },
  { name: 'Bills & Utilities', color: '#3b82f6', icon: '💡' },
  { name: 'Healthcare', color: '#8b5cf6', icon: '🏥' },
  { name: 'Education', color: '#ec4899', icon: '📚' },
  { name: 'Travel', color: '#14b8a6', icon: '✈️' },
  { name: 'Personal Care', color: '#f59e0b', icon: '💄' },
  { name: 'Other', color: '#6b7280', icon: '📦' },
];

export function Budget() {
  const { toast } = useToast();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [activeBudget, setActiveBudget] = useState<string>('');
  const [isCreating, setIsCreating] = useState(false);
  const [newBudget, setNewBudget] = useState({
    name: '',
    totalBudget: '',
    period: 'monthly' as const,
  });
  const [loading, setLoading] = useState(true);

  // Load budgets from API
  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/budgets');
      if (response.ok) {
        const data = await response.json();
        setBudgets(data);
        if (data.length > 0) {
          setActiveBudget(data[0].id);
        }
      } else {
        throw new Error('Failed to fetch budgets');
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
      toast({
        title: "Error",
        description: "Failed to load budgets",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createBudget = async () => {
    if (!newBudget.name || !newBudget.totalBudget) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const budgetData = {
        name: newBudget.name,
        totalAmount: parseFloat(newBudget.totalBudget),
        period: newBudget.period,
        categories: defaultCategories.map(cat => ({
          name: cat.name,
          budgeted: Math.floor(parseFloat(newBudget.totalBudget) / defaultCategories.length),
          color: cat.color
        }))
      };

      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(budgetData)
      });

      if (response.ok) {
        const newBudgetResponse = await response.json();
        setBudgets([...budgets, newBudgetResponse]);
        setActiveBudget(newBudgetResponse.id);
        setNewBudget({ name: '', totalBudget: '', period: 'monthly' });
        setIsCreating(false);
        
        toast({
          title: "Budget created",
          description: `${newBudgetResponse.name} has been created successfully`,
        });
      } else {
        throw new Error('Failed to create budget');
      }
    } catch (error) {
      console.error('Error creating budget:', error);
      toast({
        title: "Error",
        description: "Failed to create budget",
        variant: "destructive"
      });
    }
  };

  const updateCategoryBudget = async (categoryId: string, amount: number) => {
    // In a real implementation, you would call an API to update the category budget
    // For now, we'll just update the local state
    setBudgets(prev => prev.map(budget => {
      if (budget.id === activeBudget) {
        const updatedCategories = budget.categories.map(cat => 
          cat.id === categoryId ? { ...cat, budgeted: amount } : cat
        );
        return { ...budget, categories: updatedCategories };
      }
      return budget;
    }));
    
    toast({
      title: "Budget updated",
      description: "Category budget has been updated",
    });
  };

  const currentBudget = budgets.find(b => b.id === activeBudget);
  const totalSpent = currentBudget?.categories.reduce((sum, cat) => sum + cat.spent, 0) || 0;
  const totalBudgeted = currentBudget?.categories.reduce((sum, cat) => sum + cat.budgeted, 0) || 0;
  const remainingBudget = totalBudgeted - totalSpent;
  const budgetUtilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading budgets...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Budget Management</h1>
          <p className="text-gray-400">Plan and track your spending limits</p>
        </div>
        <div className="flex gap-2">
          <Select value={activeBudget} onValueChange={setActiveBudget}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select budget" />
            </SelectTrigger>
            <SelectContent>
              {budgets.map(budget => (
                <SelectItem key={budget.id} value={budget.id}>
                  {budget.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setIsCreating(true)}>
            New Budget
          </Button>
        </div>
      </div>

      {/* Create Budget Modal */}
      {isCreating && (
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardHeader>
            <CardTitle>Create New Budget</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Budget Name"
              value={newBudget.name}
              onChange={(e) => setNewBudget(prev => ({ ...prev, name: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Input
              type="number"
              placeholder="Total Budget Amount"
              value={newBudget.totalBudget}
              onChange={(e) => setNewBudget(prev => ({ ...prev, totalBudget: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Select value={newBudget.period} onValueChange={(value: any) => setNewBudget(prev => ({ ...prev, period: value }))}>
              <SelectTrigger className="bg-gray-800/50 border-gray-700">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button onClick={createBudget} className="flex-1">
                Create Budget
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentBudget && (
        <>
          {/* Budget Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-sm text-gray-400 mb-2">Total Budget</p>
                  <p className="text-2xl font-bold text-blue-400">
                    ${totalBudgeted.toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-sm text-gray-400 mb-2">Total Spent</p>
                  <p className="text-2xl font-bold text-red-400">
                    ${totalSpent.toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-sm text-gray-400 mb-2">Remaining</p>
                  <p className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${Math.abs(remainingBudget).toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-sm text-gray-400 mb-2">Utilization</p>
                  <p className={`text-2xl font-bold ${budgetUtilization > 90 ? 'text-red-400' : budgetUtilization > 75 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {Math.round(budgetUtilization)}%
                  </p>
                  <Progress value={Math.min(budgetUtilization, 100)} className="mt-2 h-2" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Budget Categories */}
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>Budget Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentBudget.categories.map((category) => {
                  const percentage = category.budgeted > 0 ? (category.spent / category.budgeted) * 100 : 0;
                  const isOverBudget = percentage > 100;
                  const isNearLimit = percentage > 80;

                  return (
                    <div key={category.id} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <Badge 
                          variant={isOverBudget ? "destructive" : isNearLimit ? "secondary" : "default"}
                          className="text-xs"
                        >
                          {Math.round(percentage)}%
                        </Badge>
                      </div>
                      
                      <Progress 
                        value={Math.min(percentage, 100)} 
                        className="h-2"
                      />
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">
                          ${category.spent.toLocaleString()} spent
                        </span>
                        <span className="text-gray-400">
                          of ${category.budgeted.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Budget"
                          value={category.budgeted}
                          onChange={(e) => updateCategoryBudget(category.id, parseFloat(e.target.value) || 0)}
                          className="bg-gray-800/50 border-gray-700 h-8 text-sm"
                        />
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 text-xs"
                          onClick={() => {
                            const newBudget = category.budgeted + 50;
                            updateCategoryBudget(category.id, newBudget);
                          }}
                        >
                          +$50
                        </Button>
                      </div>
                      
                      {isOverBudget && (
                        <div className="text-xs text-red-400 bg-red-900/20 p-2 rounded">
                          ⚠️ Over budget by ${(category.spent - category.budgeted).toLocaleString()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Budget Insights */}
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>Budget Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                  <div className="text-2xl mb-2">🎯</div>
                  <div className="text-sm text-gray-400">Top Performer</div>
                  <div className="font-medium">
                    {currentBudget.categories.reduce((min, cat) => 
                      (cat.spent / cat.budgeted) < (min.spent / min.budgeted) ? cat : min
                    ).name}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                  <div className="text-2xl mb-2">⚠️</div>
                  <div className="text-sm text-gray-400">Needs Attention</div>
                  <div className="font-medium">
                    {currentBudget.categories.find(cat => (cat.spent / cat.budgeted) > 1)?.name || 'None'}
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                  <div className="text-2xl mb-2">📊</div>
                  <div className="text-sm text-gray-400">Avg. Utilization</div>
                  <div className="font-medium">
                    {Math.round(currentBudget.categories.reduce((sum, cat) => 
                      sum + (cat.spent / cat.budgeted), 0) / currentBudget.categories.length * 100)}%
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-800/30 rounded-lg">
                  <div className="text-2xl mb-2">💡</div>
                  <div className="text-sm text-gray-400">Savings Opportunity</div>
                  <div className="font-medium text-green-400">
                    ${Math.round(remainingBudget * 0.3)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}