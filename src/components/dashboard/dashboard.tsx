"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CountUp } from '@/components/ui/count-up';
import BeamGridBackground from '@/components/ui/beam-grid-background';
import { RealTimeStock, StockPortfolio } from '@/components/ui/real-time-stock';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, PiggyBank, Target, BarChart3, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const monthlyStats = {
    income: 4500,
    expenses: 3266,
    savings: 1234,
    budgetUsed: 68,
  };

  const recentTransactions = [
    { id: 1, description: 'Grocery Store', amount: -85.50, category: 'Food', date: 'Today' },
    { id: 2, description: 'Salary Deposit', amount: 4500.00, category: 'Income', date: 'Yesterday' },
    { id: 3, description: 'Gas Station', amount: -45.20, category: 'Transport', date: '2 days ago' },
    { id: 4, description: 'Netflix', amount: -15.99, category: 'Entertainment', date: '3 days ago' },
    { id: 5, description: 'Freelance Project', amount: 800.00, category: 'Income', date: '4 days ago' },
  ];

  const upcomingBills = [
    { name: 'Electricity', amount: 65, dueDate: 'Oct 18', status: 'covered' },
    { name: 'Rent', amount: 800, dueDate: 'Oct 25', status: 'review' },
    { name: 'Internet', amount: 45, dueDate: 'Oct 20', status: 'covered' },
  ];

  const budgetCategories = [
    { name: 'Food', spent: 420, budget: 600, percentage: 70 },
    { name: 'Transport', spent: 180, budget: 300, percentage: 60 },
    { name: 'Entertainment', spent: 95, budget: 200, percentage: 48 },
    { name: 'Shopping', spent: 320, budget: 400, percentage: 80 },
    { name: 'Utilities', spent: 210, budget: 250, percentage: 84 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Dashboard</h1>
            <p className="text-slate-400">Welcome back! Here's your financial overview for October.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Transaction
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Key Metrics Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {/* Income Card */}
        <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <div className="text-green-400 text-sm font-medium bg-green-500/10 px-2 py-1 rounded">
                +12%
              </div>
            </div>
            <p className="text-slate-400 text-sm mb-2">Monthly Income</p>
            <CountUp 
              value={monthlyStats.income}
              prefix="$"
              duration={1.5}
              className="text-2xl font-bold text-white"
              animationStyle="spring"
            />
            <p className="text-xs text-slate-500 mt-1">from last month</p>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-400" />
              </div>
              <div className="text-green-400 text-sm font-medium bg-green-500/10 px-2 py-1 rounded">
                -5%
              </div>
            </div>
            <p className="text-slate-400 text-sm mb-2">Monthly Expenses</p>
            <CountUp 
              value={monthlyStats.expenses}
              prefix="$"
              duration={1.5}
              className="text-2xl font-bold text-white"
              animationStyle="gentle"
            />
            <p className="text-xs text-slate-500 mt-1">from last month</p>
          </CardContent>
        </Card>

        {/* Savings Card */}
        <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <PiggyBank className="w-6 h-6 text-blue-400" />
              </div>
              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                23%
              </Badge>
            </div>
            <p className="text-slate-400 text-sm mb-2">Net Savings</p>
            <CountUp 
              value={monthlyStats.savings}
              prefix="$"
              duration={1.5}
              className="text-2xl font-bold text-white"
              animationStyle="bounce"
            />
            <p className="text-xs text-slate-500 mt-1">savings rate</p>
          </CardContent>
        </Card>

        {/* Budget Card */}
        <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-purple-400" />
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">$1,342</p>
                <p className="text-xs text-slate-600">remaining</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm mb-2">Budget Used</p>
            <CountUp 
              value={monthlyStats.budgetUsed}
              suffix="%"
              duration={1.5}
              className="text-2xl font-bold text-white"
              animationStyle="energetic"
            />
            <div className="mt-3">
              <Progress 
                value={monthlyStats.budgetUsed} 
                className="h-2 bg-slate-800"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <motion.div 
          className="lg:col-span-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="bg-slate-900 border-slate-800 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                Recent Transactions
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('expenses')}
                className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {recentTransactions.map((transaction, index) => (
                  <motion.div 
                    key={transaction.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-200"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 * index }}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        transaction.amount > 0 
                          ? 'bg-green-500/10 border border-green-500/20' 
                          : 'bg-red-500/10 border border-red-500/20'
                      }`}>
                        {transaction.amount > 0 ? (
                          <ArrowDownRight className="w-5 h-5 text-green-400" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-white">{transaction.description}</p>
                        <p className="text-sm text-slate-400">
                          {transaction.category} • {transaction.date}
                        </p>
                      </div>
                    </div>
                    <div className={`font-semibold ${
                      transaction.amount > 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {transaction.amount > 0 ? '+' : ''}{transaction.amount.toFixed(2)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Real-time Stock Portfolio */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="bg-slate-900 border-slate-800 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                Stock Portfolio
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('investments')}
                className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Manage
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <StockPortfolio />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bills */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card className="bg-slate-900 border-slate-800 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-400" />
                Upcoming Bills
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('bills')}
                className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {upcomingBills.map((bill, index) => (
                  <motion.div 
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-200"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 * index }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{bill.name}</p>
                        <p className="text-sm text-slate-400">Due {bill.dueDate}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-white">${bill.amount}</p>
                      <div className="mt-1">
                        {bill.status === 'covered' ? (
                          <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Covered
                          </Badge>
                        ) : bill.status === 'review' ? (
                          <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Review
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Overdue
                          </Badge>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Budget Overview */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="bg-slate-900 border-slate-800 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" />
                Budget Overview
              </CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('budget')}
                className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Manage Budget
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                {budgetCategories.map((category, index) => (
                  <motion.div 
                    key={category.name}
                    className="p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-200"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 * index }}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-white">{category.name}</span>
                      <span className="text-sm text-slate-400">
                        ${category.spent} / ${category.budget}
                      </span>
                    </div>
                    <Progress 
                      value={category.percentage} 
                      className="h-2 bg-slate-800"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-slate-400">
                        {category.percentage}% used
                      </span>
                      <span className="text-xs text-slate-500">
                        ${category.budget - category.spent} left
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}