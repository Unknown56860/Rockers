"use client";

import { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import { UserProvider } from '@/contexts/user-context';
import { Sidebar } from '@/components/layout/sidebar';
import { Dashboard } from '@/components/dashboard/dashboard';
import { Expenses } from '@/components/expenses/expenses';
import { Budget } from '@/components/budget/budget';
import { CashFlow } from '@/components/cashflow/cashflow';
import { NetWorth } from '@/components/networth/networth';
import { Goals } from '@/components/goals/goals';
import { Investments } from '@/components/investments/investments';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

// This is a server component that checks authentication
export default async function AuraDashboard() {
  const session = await getServerSession(authOptions);

  // Redirect to sign in if not authenticated
  if (!session) {
    redirect("/auth/signin");
  }

  // If authenticated, render the dashboard
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
      <div className="text-center p-8 bg-slate-900 rounded-lg border border-slate-800 max-w-md">
        <h1 className="text-3xl font-bold text-white mb-4">Welcome to Aura Finance</h1>
        <p className="text-gray-400 mb-6">You are signed in as {session.user?.email}</p>
        <p className="text-gray-400 mb-6">Your financial dashboard is ready to use.</p>
        <a 
          href="/dashboard" 
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 inline-block"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}

// Placeholder components for other sections
const Subscriptions = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
    <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
      <CardContent className="p-8 text-center">
        <div className="text-6xl mb-4">📱</div>
        <h3 className="text-xl font-medium mb-2">Subscription Tracking</h3>
        <p className="text-gray-400">Manage and monitor all your subscriptions in one place</p>
        <p className="text-sm text-gray-500 mt-4">Track recurring payments, pause unused services, and optimize your subscription spending</p>
      </CardContent>
    </Card>
  </div>
);

const Bills = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold mb-2">Bill Management</h1>
    <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
      <CardContent className="p-8 text-center">
        <div className="text-6xl mb-4">📅</div>
        <h3 className="text-xl font-medium mb-2">Bill Tracking</h3>
        <p className="text-gray-400">Never miss a payment with smart bill reminders</p>
        <p className="text-sm text-gray-500 mt-4">Organize due dates, set up automatic payments, and avoid late fees</p>
      </CardContent>
    </Card>
  </div>
);

const Reports = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold mb-2">Financial Reports</h1>
    <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
      <CardContent className="p-8 text-center">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-xl font-medium mb-2">Analytics & Reports</h3>
        <p className="text-gray-400">Detailed insights into your financial patterns</p>
        <p className="text-sm text-gray-500 mt-4">Generate comprehensive reports, analyze spending trends, and export financial data</p>
      </CardContent>
    </Card>
  </div>
);

const Settings = () => (
  <div className="space-y-6">
    <h1 className="text-3xl font-bold mb-2">Settings</h1>
    <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
      <CardContent className="p-8 text-center">
        <div className="text-6xl mb-4">⚙️</div>
        <h3 className="text-xl font-medium mb-2">Preferences</h3>
        <p className="text-gray-400">Customize your Aura experience</p>
        <p className="text-sm text-gray-500 mt-4">Manage notifications, currency preferences, security settings, and data backup options</p>
      </CardContent>
    </Card>
  </div>
);

function AuraDashboardContent() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // If not authenticated, show login screen
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
        <div className="text-center p-8 bg-slate-900 rounded-lg border border-slate-800 max-w-md">
          <h1 className="text-3xl font-bold text-white mb-4">Aura Finance</h1>
          <p className="text-gray-400 mb-6">Sign in to access your financial dashboard</p>
          <Button 
            onClick={() => signIn()} 
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Sign in
          </Button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveTab} />;
      case 'expenses':
        return <Expenses />;
      case 'budget':
        return <Budget />;
      case 'cashflow':
        return <CashFlow />;
      case 'networth':
        return <NetWorth />;
      case 'investments':
        return <Investments />;
      case 'subscriptions':
        return <Subscriptions />;
      case 'bills':
        return <Bills />;
      case 'goals':
        return <Goals />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 relative z-20">
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </Button>
          </div>
          <h1 className="text-xl font-bold text-white">Aura Finance</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => signOut()}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            Sign out
          </Button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {session.user?.name?.charAt(0) || session.user?.email?.charAt(0) || 'U'}
            </div>
            <span className="text-sm text-slate-300 hidden md:block">
              {session.user?.name || session.user?.email}
            </span>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 bg-slate-900 border-r border-slate-800">
          <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Mobile Sidebar */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-30">
            <div 
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="relative w-64 h-full bg-slate-900 backdrop-blur-xl">
              <Sidebar activeTab={activeTab} onTabChange={(tab) => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-auto bg-slate-950">
          <div className="p-6 max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
