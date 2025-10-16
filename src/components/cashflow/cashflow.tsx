"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface CashFlowItem {
  id: string;
  name: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  frequency: 'one-time' | 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'yearly';
  date: string;
}

interface MonthlyProjection {
  month: string;
  income: number;
  expenses: number;
  netFlow: number;
  cumulativeBalance: number;
}

export function CashFlow() {
  const [cashFlowItems, setCashFlowItems] = useState<CashFlowItem[]>([]);
  const [projections, setProjections] = useState<MonthlyProjection[]>([]);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItem, setNewItem] = useState<Partial<CashFlowItem>>({
    name: '',
    amount: 0,
    type: 'income',
    category: '',
    frequency: 'monthly',
    date: new Date().toISOString().split('T')[0]
  });
  const { toast } = useToast();

  const categories = {
    income: ['Salary', 'Freelance', 'Investment', 'Business', 'Rental', 'Other Income'],
    expense: ['Housing', 'Food', 'Transportation', 'Utilities', 'Healthcare', 'Entertainment', 'Shopping', 'Other Expenses']
  };

  useEffect(() => {
    const saved = localStorage.getItem('cashflow-items');
    if (saved) {
      setCashFlowItems(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cashflow-items', JSON.stringify(cashFlowItems));
    calculateProjections();
  }, [cashFlowItems]);

  const calculateProjections = () => {
    const projections: MonthlyProjection[] = [];
    let cumulativeBalance = 0;
    
    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() + i);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      let monthlyIncome = 0;
      let monthlyExpenses = 0;
      
      cashFlowItems.forEach(item => {
        let monthlyAmount = 0;
        switch (item.frequency) {
          case 'one-time':
            if (new Date(item.date).getMonth() === date.getMonth() && 
                new Date(item.date).getFullYear() === date.getFullYear()) {
              monthlyAmount = item.amount;
            }
            break;
          case 'weekly':
            monthlyAmount = item.amount * 4.33;
            break;
          case 'bi-weekly':
            monthlyAmount = item.amount * 2.17;
            break;
          case 'monthly':
            monthlyAmount = item.amount;
            break;
          case 'quarterly':
            monthlyAmount = item.amount / 3;
            break;
          case 'yearly':
            monthlyAmount = item.amount / 12;
            break;
        }
        
        if (item.type === 'income') {
          monthlyIncome += monthlyAmount;
        } else {
          monthlyExpenses += monthlyAmount;
        }
      });
      
      const netFlow = monthlyIncome - monthlyExpenses;
      cumulativeBalance += netFlow;
      
      projections.push({
        month: monthName,
        income: monthlyIncome,
        expenses: monthlyExpenses,
        netFlow,
        cumulativeBalance
      });
    }
    
    setProjections(projections);
  };

  const addItem = () => {
    if (!newItem.name || !newItem.amount || !newItem.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    const item: CashFlowItem = {
      id: Date.now().toString(),
      name: newItem.name!,
      amount: newItem.amount!,
      type: newItem.type!,
      category: newItem.category!,
      frequency: newItem.frequency!,
      date: newItem.date!
    };

    setCashFlowItems([...cashFlowItems, item]);
    setNewItem({
      name: '',
      amount: 0,
      type: 'income',
      category: '',
      frequency: 'monthly',
      date: new Date().toISOString().split('T')[0]
    });
    setIsAddingItem(false);
    
    toast({
      title: "Item Added",
      description: `${item.name} has been added to your cash flow`
    });
  };

  const removeItem = (id: string) => {
    setCashFlowItems(cashFlowItems.filter(item => item.id !== id));
    toast({
      title: "Item Removed",
      description: "Cash flow item has been removed"
    });
  };

  const totalMonthlyIncome = cashFlowItems
    .filter(item => item.type === 'income')
    .reduce((sum, item) => {
      switch (item.frequency) {
        case 'weekly': return sum + item.amount * 4.33;
        case 'bi-weekly': return sum + item.amount * 2.17;
        case 'monthly': return sum + item.amount;
        case 'quarterly': return sum + item.amount / 3;
        case 'yearly': return sum + item.amount / 12;
        default: return sum;
      }
    }, 0);

  const totalMonthlyExpenses = cashFlowItems
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => {
      switch (item.frequency) {
        case 'weekly': return sum + item.amount * 4.33;
        case 'bi-weekly': return sum + item.amount * 2.17;
        case 'monthly': return sum + item.amount;
        case 'quarterly': return sum + item.amount / 3;
        case 'yearly': return sum + item.amount / 12;
        default: return sum;
      }
    }, 0);

  const monthlyNetFlow = totalMonthlyIncome - totalMonthlyExpenses;
  const savingsRate = totalMonthlyIncome > 0 ? (monthlyNetFlow / totalMonthlyIncome) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Cash Flow Analysis</h1>
        <Button onClick={() => setIsAddingItem(true)} className="bg-green-600 hover:bg-green-700">
          Add Cash Flow Item
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-400">
              ${totalMonthlyIncome.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Monthly Income</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-red-400">
              ${totalMonthlyExpenses.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Monthly Expenses</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className={`text-2xl font-bold ${monthlyNetFlow >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ${monthlyNetFlow.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Monthly Net Flow</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className={`text-2xl font-bold ${savingsRate >= 20 ? 'text-green-400' : savingsRate >= 10 ? 'text-yellow-400' : 'text-red-400'}`}>
              {savingsRate.toFixed(1)}%
            </div>
            <p className="text-sm text-gray-400">Savings Rate</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="items">Cash Flow Items</TabsTrigger>
          <TabsTrigger value="projections">12-Month Projection</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Income Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.income.map(category => {
                    const categoryTotal = cashFlowItems
                      .filter(item => item.type === 'income' && item.category === category)
                      .reduce((sum, item) => {
                        switch (item.frequency) {
                          case 'weekly': return sum + item.amount * 4.33;
                          case 'bi-weekly': return sum + item.amount * 2.17;
                          case 'monthly': return sum + item.amount;
                          case 'quarterly': return sum + item.amount / 3;
                          case 'yearly': return sum + item.amount / 12;
                          default: return sum;
                        }
                      }, 0);
                    
                    if (categoryTotal === 0) return null;
                    
                    const percentage = totalMonthlyIncome > 0 ? (categoryTotal / totalMonthlyIncome) * 100 : 0;
                    
                    return (
                      <div key={category}>
                        <div className="flex justify-between text-sm">
                          <span>{category}</span>
                          <span>${categoryTotal.toLocaleString()} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2 mt-1" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.expense.map(category => {
                    const categoryTotal = cashFlowItems
                      .filter(item => item.type === 'expense' && item.category === category)
                      .reduce((sum, item) => {
                        switch (item.frequency) {
                          case 'weekly': return sum + item.amount * 4.33;
                          case 'bi-weekly': return sum + item.amount * 2.17;
                          case 'monthly': return sum + item.amount;
                          case 'quarterly': return sum + item.amount / 3;
                          case 'yearly': return sum + item.amount / 12;
                          default: return sum;
                        }
                      }, 0);
                    
                    if (categoryTotal === 0) return null;
                    
                    const percentage = totalMonthlyExpenses > 0 ? (categoryTotal / totalMonthlyExpenses) * 100 : 0;
                    
                    return (
                      <div key={category}>
                        <div className="flex justify-between text-sm">
                          <span>{category}</span>
                          <span>${categoryTotal.toLocaleString()} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2 mt-1" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>Financial Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {savingsRate >= 20 && (
                  <div className="p-4 bg-green-900/20 border border-green-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">✓</span>
                      <span className="text-green-400 font-medium">Excellent Savings Rate</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Your savings rate of {savingsRate.toFixed(1)}% is excellent! You're on track to build wealth quickly.
                    </p>
                  </div>
                )}
                
                {savingsRate < 20 && savingsRate >= 10 && (
                  <div className="p-4 bg-yellow-900/20 border border-yellow-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-400">⚠</span>
                      <span className="text-yellow-400 font-medium">Good Savings Rate</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Your savings rate of {savingsRate.toFixed(1)}% is good, but consider aiming for 20% for faster wealth building.
                    </p>
                  </div>
                )}
                
                {savingsRate < 10 && (
                  <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">⚠</span>
                      <span className="text-red-400 font-medium">Low Savings Rate</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Your savings rate of {savingsRate.toFixed(1)}% is below recommended levels. Consider reducing expenses or increasing income.
                    </p>
                  </div>
                )}
                
                {monthlyNetFlow < 0 && (
                  <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">⚠</span>
                      <span className="text-red-400 font-medium">Negative Cash Flow</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      You're spending more than you earn each month. This is unsustainable and needs immediate attention.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items" className="space-y-4">
          {isAddingItem && (
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Add New Cash Flow Item</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                      placeholder="e.g., Monthly Salary"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={newItem.amount}
                      onChange={(e) => setNewItem({...newItem, amount: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={newItem.type} onValueChange={(value) => setNewItem({...newItem, type: value as 'income' | 'expense'})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={newItem.category} onValueChange={(value) => setNewItem({...newItem, category: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories[newItem.type || 'income'].map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select value={newItem.frequency} onValueChange={(value) => setNewItem({...newItem, frequency: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="one-time">One-time</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="date">Start Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newItem.date}
                      onChange={(e) => setNewItem({...newItem, date: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={addItem} className="bg-green-600 hover:bg-green-700">
                    Add Item
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddingItem(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {cashFlowItems.length === 0 ? (
              <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">💰</div>
                  <h3 className="text-xl font-medium mb-2">No Cash Flow Items</h3>
                  <p className="text-gray-400">Add your income and expenses to see your cash flow analysis</p>
                </CardContent>
              </Card>
            ) : (
              cashFlowItems.map(item => (
                <Card key={item.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{item.name}</h3>
                          <Badge variant={item.type === 'income' ? 'default' : 'destructive'}>
                            {item.type}
                          </Badge>
                          <Badge variant="outline">{item.frequency}</Badge>
                        </div>
                        <p className="text-sm text-gray-400">{item.category}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${item.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                          {item.type === 'income' ? '+' : '-'}${item.amount.toLocaleString()}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-red-400 hover:text-red-300"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="projections" className="space-y-4">
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>12-Month Cash Flow Projection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projections.map((projection, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-800/30 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{projection.month}</div>
                      <div className="text-sm text-gray-400">
                        Income: ${projection.income.toLocaleString()} | Expenses: ${projection.expenses.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${projection.netFlow >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {projection.netFlow >= 0 ? '+' : ''}${projection.netFlow.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-400">
                        Balance: ${projection.cumulativeBalance.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}