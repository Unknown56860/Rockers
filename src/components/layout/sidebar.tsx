"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'expenses', label: 'Expenses', icon: '💸' },
  { id: 'budget', label: 'Budget', icon: '📋' },
  { id: 'cashflow', label: 'Cash Flow', icon: '💧' },
  { id: 'networth', label: 'Net Worth', icon: '💰' },
  { id: 'investments', label: 'Investments', icon: '📈' },
  { id: 'subscriptions', label: 'Subscriptions', icon: '📱' },
  { id: 'bills', label: 'Bills', icon: '📅' },
  { id: 'goals', label: 'Goals', icon: '🎯' },
  { id: 'reports', label: 'Reports', icon: '📊' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-6">
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start h-10",
                activeTab === item.id 
                  ? "bg-blue-600 text-white hover:bg-blue-700" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
              onClick={() => onTabChange(item.id)}
            >
              <span className="text-lg mr-3">{item.icon}</span>
              {item.label}
              {item.id === 'bills' && (
                <Badge variant="destructive" className="ml-auto text-xs bg-red-500/20 text-red-400 border-red-500/30">
                  2
                </Badge>
              )}
            </Button>
          ))}
        </nav>
      </div>
      
      <div className="mt-auto p-6">
        <div className="bg-slate-800/50 rounded-lg p-4">
          <div className="text-sm text-slate-400 mb-3">Quick Stats</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">This Month</span>
              <span className="text-green-400">+$1,234</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Savings Rate</span>
              <span className="text-blue-400">23%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Budget Used</span>
              <span className="text-yellow-400">68%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}