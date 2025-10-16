"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  mood?: string;
  categoryId?: string;
}

interface ExpenseSummary {
  total: number;
  byCategory: { [key: string]: number };
  byMonth: { [key: string]: number };
}

const categories = [
  'Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 
  'Healthcare', 'Education', 'Travel', 'Other'
];

const moodEmojis = ['😊', '😐', '😩', '🎉', '😔'];

export function Expenses() {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [newExpense, setNewExpense] = useState({ 
    amount: '', 
    description: '', 
    category: '', 
    mood: '' 
  });
  const [selectedMonth, setSelectedMonth] = useState('2024-10');
  const [summary, setSummary] = useState<ExpenseSummary>({
    total: 0,
    byCategory: {},
    byMonth: {}
  });
  const [loading, setLoading] = useState(true);

  // Load data from API on mount
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/expenses');
      if (response.ok) {
        const data = await response.json();
        setExpenses(data);
      } else {
        throw new Error('Failed to fetch expenses');
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast({
        title: "Error",
        description: "Failed to load expenses",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSummary = () => {
    const byCategory: { [key: string]: number } = {};
    const byMonth: { [key: string]: number } = {};
    let total = 0;

    expenses.forEach(expense => {
      // By category
      byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amount;
      
      // By month
      const month = expense.date.substring(0, 7); // YYYY-MM format
      byMonth[month] = (byMonth[month] || 0) + expense.amount;
      
      total += expense.amount;
    });

    setSummary({ total, byCategory, byMonth });
  };

  // Update summary when expenses change
  useEffect(() => {
    updateSummary();
  }, [expenses]);

  const addExpense = async () => {
    if (!newExpense.amount || !newExpense.description || !newExpense.category) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      const expenseData = {
        amount: parseFloat(newExpense.amount),
        description: newExpense.description,
        date: new Date().toISOString(),
        categoryId: newExpense.category, // In a real app, you'd map this to an actual category ID
        mood: newExpense.mood || undefined,
      };

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expenseData)
      });

      if (response.ok) {
        const newExpenseResponse = await response.json();
        setExpenses([newExpenseResponse, ...expenses]);
        setNewExpense({ amount: '', description: '', category: '', mood: '' });

        toast({
          title: "Expense added",
          description: `$${newExpenseResponse.amount} - ${newExpenseResponse.description}`,
        });
      } else {
        throw new Error('Failed to create expense');
      }
    } catch (error) {
      console.error('Error creating expense:', error);
      toast({
        title: "Error",
        description: "Failed to add expense",
        variant: "destructive"
      });
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setExpenses(expenses.filter(exp => exp.id !== id));
        toast({
          title: "Expense deleted",
          description: "Expense has been removed",
        });
      } else {
        throw new Error('Failed to delete expense');
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive"
      });
    }
  };

  const filteredExpenses = expenses.filter(expense => 
    expense.date.startsWith(selectedMonth)
  );

  const monthlyBudget = 4000;
  const monthlySpent = summary.byMonth[selectedMonth] || 0;
  const budgetPercentage = (monthlySpent / monthlyBudget) * 100;

  // Sample data for chart visualization
  const monthlyData = [
    { month: 'Jul', amount: 2800 },
    { month: 'Aug', amount: 3200 },
    { month: 'Sep', amount: 2950 },
    { month: 'Oct', amount: monthlySpent },
  ];

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading expenses...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Expense Tracking</h1>
          <p className="text-gray-400">Track and categorize your expenses</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-07">July 2024</SelectItem>
              <SelectItem value="2024-08">August 2024</SelectItem>
              <SelectItem value="2024-09">September 2024</SelectItem>
              <SelectItem value="2024-10">October 2024</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Monthly Spent</p>
                <p className="text-2xl font-bold text-red-400">${monthlySpent.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {budgetPercentage > 100 ? 'Over budget!' : 'Within budget'}
                </p>
              </div>
              <div className="text-3xl">💸</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Monthly Budget</p>
                <p className="text-2xl font-bold text-blue-400">${monthlyBudget.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">
                  ${(monthlyBudget - monthlySpent).toLocaleString()} remaining
                </p>
              </div>
              <div className="text-3xl">📋</div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Budget Used</p>
                <p className="text-2xl font-bold text-yellow-400">{Math.round(budgetPercentage)}%</p>
                <Progress value={Math.min(budgetPercentage, 100)} className="mt-2 h-2" />
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Expense Form */}
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardHeader>
            <CardTitle>Add New Expense</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="number"
              placeholder="Amount"
              value={newExpense.amount}
              onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Input
              placeholder="Description"
              value={newExpense.description}
              onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
              className="bg-gray-800/50 border-gray-700"
            />
            <Select value={newExpense.category} onValueChange={(value) => setNewExpense(prev => ({ ...prev, category: value }))}>
              <SelectTrigger className="bg-gray-800/50 border-gray-700">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">How did this make you feel?</label>
              <div className="flex gap-2">
                {moodEmojis.map(mood => (
                  <Button
                    key={mood}
                    variant={newExpense.mood === mood ? "default" : "outline"}
                    size="sm"
                    onClick={() => setNewExpense(prev => ({ ...prev, mood }))}
                    className="text-lg"
                  >
                    {mood}
                  </Button>
                ))}
              </div>
            </div>
            <Button onClick={addExpense} className="w-full">
              Add Expense
            </Button>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800 lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Spending Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-end h-32">
                {monthlyData.map((data, index) => (
                  <div key={data.month} className="flex flex-col items-center flex-1">
                    <div className="text-xs text-gray-400 mb-2">{data.month}</div>
                    <div
                      className="w-full bg-gradient-to-t from-purple-600 to-pink-600 rounded-t"
                      style={{ height: `${(data.amount / 4000) * 100}px` }}
                    />
                    <div className="text-xs mt-2">${data.amount}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <div className="text-sm text-gray-400 mb-2">Top Categories</div>
                  <div className="space-y-2">
                    {Object.entries(summary.byCategory)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 3)
                      .map(([category, amount]) => (
                        <div key={category} className="flex justify-between text-sm">
                          <span>{category}</span>
                          <span className="font-medium">${amount}</span>
                        </div>
                      ))}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400 mb-2">Spending Insights</div>
                  <div className="text-sm space-y-1">
                    <div>• Average daily: ${Math.round(monthlySpent / 30)}</div>
                    <div>• Highest day: ${Math.round(monthlySpent * 0.4)}</div>
                    <div>• Transactions: {filteredExpenses.length}</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expense List */}
      <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredExpenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center">
                    ↑
                  </div>
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Badge variant="outline" className="text-xs">{expense.category}</Badge>
                      <span>{new Date(expense.date).toLocaleDateString()}</span>
                      {expense.mood && <span>{expense.mood}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-red-400">${expense.amount.toFixed(2)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteExpense(expense.id)}
                    className="text-gray-400 hover:text-red-400"
                  >
                    ×
                  </Button>
                </div>
              </div>
            ))}
            {filteredExpenses.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                No expenses found for this month
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}