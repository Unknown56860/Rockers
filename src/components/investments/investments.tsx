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

interface Investment {
  id: string;
  name: string;
  symbol: string;
  type: 'stock' | 'bond' | 'etf' | 'crypto' | 'retirement' | 'other';
  account: string;
  shares: number;
  purchasePrice: number;
  currentPrice: number;
  purchaseDate: string;
  category: string;
}

interface Account {
  id: string;
  name: string;
  type: 'brokerage' | 'retirement' | 'crypto' | 'savings';
  totalValue: number;
}

interface ProjectionYear {
  year: number;
  totalValue: number;
  growth: number;
}

export function Investments() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [projections, setProjections] = useState<ProjectionYear[]>([]);
  const [isAddingInvestment, setIsAddingInvestment] = useState(false);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [newInvestment, setNewInvestment] = useState<Partial<Investment>>({
    name: '',
    symbol: '',
    type: 'stock',
    account: '',
    shares: 0,
    purchasePrice: 0,
    currentPrice: 0,
    purchaseDate: new Date().toISOString().split('T')[0],
    category: ''
  });
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    name: '',
    type: 'brokerage',
    totalValue: 0
  });
  const { toast } = useToast();

  const investmentTypes = {
    stock: ['Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer', 'Industrial', 'Real Estate', 'Utilities'],
    bond: ['Government', 'Corporate', 'Municipal', 'International'],
    etf: ['Index', 'Sector', 'International', 'Commodity', 'Bond'],
    crypto: ['Bitcoin', 'Ethereum', 'Altcoins', 'DeFi', 'NFT'],
    retirement: ['401k', 'IRA', 'Roth IRA', 'Pension'],
    other: ['Real Estate', 'Commodities', 'Collectibles', 'Other']
  };

  const accountTypes = ['brokerage', 'retirement', 'crypto', 'savings'];

  useEffect(() => {
    const savedInvestments = localStorage.getItem('investments');
    const savedAccounts = localStorage.getItem('investment-accounts');
    
    if (savedInvestments) {
      setInvestments(JSON.parse(savedInvestments));
    }
    if (savedAccounts) {
      setAccounts(JSON.parse(savedAccounts));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('investments', JSON.stringify(investments));
    localStorage.setItem('investment-accounts', JSON.stringify(accounts));
    calculateProjections();
    updateAccountValues();
  }, [investments, accounts]);

  const updateAccountValues = () => {
    const updatedAccounts = accounts.map(account => {
      const accountInvestments = investments.filter(inv => inv.account === account.name);
      const totalValue = accountInvestments.reduce((sum, inv) => sum + (inv.shares * inv.currentPrice), 0);
      return { ...account, totalValue };
    });
    setAccounts(updatedAccounts);
  };

  const calculateProjections = () => {
    const totalValue = investments.reduce((sum, inv) => sum + (inv.shares * inv.currentPrice), 0);
    const projections: ProjectionYear[] = [];
    
    // Assume 7% annual growth for projections
    const annualGrowthRate = 0.07;
    let currentValue = totalValue;
    
    for (let year = 0; year <= 6; year++) {
      projections.push({
        year: new Date().getFullYear() + year,
        totalValue: currentValue,
        growth: year === 0 ? 0 : currentValue - (currentValue / (1 + annualGrowthRate))
      });
      currentValue *= (1 + annualGrowthRate);
    }
    
    setProjections(projections);
  };

  const addInvestment = () => {
    if (!newInvestment.name || !newInvestment.symbol || !newInvestment.account || !newInvestment.shares || !newInvestment.purchasePrice) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const investment: Investment = {
      id: Date.now().toString(),
      name: newInvestment.name!,
      symbol: newInvestment.symbol!,
      type: newInvestment.type!,
      account: newInvestment.account!,
      shares: newInvestment.shares!,
      purchasePrice: newInvestment.purchasePrice!,
      currentPrice: newInvestment.currentPrice || newInvestment.purchasePrice!,
      purchaseDate: newInvestment.purchaseDate!,
      category: newInvestment.category || ''
    };

    setInvestments([...investments, investment]);
    setNewInvestment({
      name: '',
      symbol: '',
      type: 'stock',
      account: '',
      shares: 0,
      purchasePrice: 0,
      currentPrice: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
      category: ''
    });
    setIsAddingInvestment(false);
    
    toast({
      title: "Investment Added",
      description: `${investment.name} has been added to your portfolio`
    });
  };

  const addAccount = () => {
    if (!newAccount.name) {
      toast({
        title: "Missing Information",
        description: "Please enter an account name",
        variant: "destructive"
      });
      return;
    }

    const account: Account = {
      id: Date.now().toString(),
      name: newAccount.name!,
      type: newAccount.type!,
      totalValue: 0
    };

    setAccounts([...accounts, account]);
    setNewAccount({
      name: '',
      type: 'brokerage',
      totalValue: 0
    });
    setIsAddingAccount(false);
    
    toast({
      title: "Account Added",
      description: `${account.name} has been added to your accounts`
    });
  };

  const removeInvestment = (id: string) => {
    setInvestments(investments.filter(inv => inv.id !== id));
    toast({
      title: "Investment Removed",
      description: "Investment has been removed from your portfolio"
    });
  };

  const removeAccount = (id: string) => {
    const account = accounts.find(acc => acc.id === id);
    if (account && investments.some(inv => inv.account === account.name)) {
      toast({
        title: "Cannot Remove Account",
        description: "This account contains investments. Please remove them first.",
        variant: "destructive"
      });
      return;
    }
    
    setAccounts(accounts.filter(acc => acc.id !== id));
    toast({
      title: "Account Removed",
      description: "Account has been removed"
    });
  };

  const updatePrice = (id: string, newPrice: number) => {
    setInvestments(investments.map(inv => 
      inv.id === id ? { ...inv, currentPrice: newPrice } : inv
    ));
  };

  const totalPortfolioValue = investments.reduce((sum, inv) => sum + (inv.shares * inv.currentPrice), 0);
  const totalCost = investments.reduce((sum, inv) => sum + (inv.shares * inv.purchasePrice), 0);
  const totalGain = totalPortfolioValue - totalCost;
  const totalGainPercent = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Investment Portfolio</h1>
        <div className="flex gap-2">
          <Button onClick={() => setIsAddingAccount(true)} variant="outline">
            Add Account
          </Button>
          <Button onClick={() => setIsAddingInvestment(true)} className="bg-purple-600 hover:bg-purple-700">
            Add Investment
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-purple-400">
              ${totalPortfolioValue.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Portfolio Value</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-gray-400">
              ${totalCost.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Total Cost</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className={`text-2xl font-bold ${totalGain >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalGain >= 0 ? '+' : ''}${totalGain.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Total Gain/Loss</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className={`text-2xl font-bold ${totalGainPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalGainPercent >= 0 ? '+' : ''}{totalGainPercent.toFixed(2)}%
            </div>
            <p className="text-sm text-gray-400">Return %</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="investments">Investments</TabsTrigger>
          <TabsTrigger value="projections">6-Year Projection</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Portfolio by Account</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accounts.map(account => {
                    const percentage = totalPortfolioValue > 0 ? (account.totalValue / totalPortfolioValue) * 100 : 0;
                    return (
                      <div key={account.id}>
                        <div className="flex justify-between text-sm">
                          <span>{account.name}</span>
                          <span>${account.totalValue.toLocaleString()} ({percentage.toFixed(1)}%)</span>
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
                <CardTitle>Portfolio by Asset Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.keys(investmentTypes).map(type => {
                    const typeTotal = investments
                      .filter(inv => inv.type === type)
                      .reduce((sum, inv) => sum + (inv.shares * inv.currentPrice), 0);
                    
                    if (typeTotal === 0) return null;
                    
                    const percentage = totalPortfolioValue > 0 ? (typeTotal / totalPortfolioValue) * 100 : 0;
                    
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-sm">
                          <span className="capitalize">{type}</span>
                          <span>${typeTotal.toLocaleString()} ({percentage.toFixed(1)}%)</span>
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
              <CardTitle>Top Performers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {investments
                  .map(inv => ({
                    ...inv,
                    gainPercent: ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100,
                    gainAmount: (inv.currentPrice - inv.purchasePrice) * inv.shares
                  }))
                  .sort((a, b) => b.gainPercent - a.gainPercent)
                  .slice(0, 5)
                  .map(inv => (
                    <div key={inv.id} className="flex justify-between items-center p-4 bg-gray-800/30 rounded-lg">
                      <div>
                        <div className="font-medium">{inv.name} ({inv.symbol})</div>
                        <div className="text-sm text-gray-400">{inv.account}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${inv.gainPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {inv.gainPercent >= 0 ? '+' : ''}{inv.gainPercent.toFixed(2)}%
                        </div>
                        <div className="text-sm text-gray-400">
                          {inv.gainAmount >= 0 ? '+' : ''}${inv.gainAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accounts" className="space-y-4">
          {isAddingAccount && (
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Add New Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="accountName">Account Name</Label>
                    <Input
                      id="accountName"
                      value={newAccount.name}
                      onChange={(e) => setNewAccount({...newAccount, name: e.target.value})}
                      placeholder="e.g., Vanguard Brokerage"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="accountType">Account Type</Label>
                    <Select value={newAccount.type} onValueChange={(value) => setNewAccount({...newAccount, type: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {accountTypes.map(type => (
                          <SelectItem key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={addAccount} className="bg-purple-600 hover:bg-purple-700">
                    Add Account
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddingAccount(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map(account => (
              <Card key={account.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    {account.name}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAccount(account.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Remove
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-400">Type</span>
                      <Badge variant="outline">{account.type}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-400">Value</span>
                      <span className="font-bold text-purple-400">${account.totalValue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-400">Investments</span>
                      <span>{investments.filter(inv => inv.account === account.name).length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="investments" className="space-y-4">
          {isAddingInvestment && (
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Add New Investment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="investmentName">Investment Name</Label>
                    <Input
                      id="investmentName"
                      value={newInvestment.name}
                      onChange={(e) => setNewInvestment({...newInvestment, name: e.target.value})}
                      placeholder="e.g., Apple Inc."
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="symbol">Symbol</Label>
                    <Input
                      id="symbol"
                      value={newInvestment.symbol}
                      onChange={(e) => setNewInvestment({...newInvestment, symbol: e.target.value.toUpperCase()})}
                      placeholder="e.g., AAPL"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="investmentType">Type</Label>
                    <Select value={newInvestment.type} onValueChange={(value) => setNewInvestment({...newInvestment, type: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(investmentTypes).map(type => (
                          <SelectItem key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="account">Account</Label>
                    <Select value={newInvestment.account} onValueChange={(value) => setNewInvestment({...newInvestment, account: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map(account => (
                          <SelectItem key={account.id} value={account.name}>{account.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="shares">Shares</Label>
                    <Input
                      id="shares"
                      type="number"
                      step="0.01"
                      value={newInvestment.shares}
                      onChange={(e) => setNewInvestment({...newInvestment, shares: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="purchasePrice">Purchase Price</Label>
                    <Input
                      id="purchasePrice"
                      type="number"
                      step="0.01"
                      value={newInvestment.purchasePrice}
                      onChange={(e) => setNewInvestment({...newInvestment, purchasePrice: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="currentPrice">Current Price</Label>
                    <Input
                      id="currentPrice"
                      type="number"
                      step="0.01"
                      value={newInvestment.currentPrice}
                      onChange={(e) => setNewInvestment({...newInvestment, currentPrice: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="purchaseDate">Purchase Date</Label>
                    <Input
                      id="purchaseDate"
                      type="date"
                      value={newInvestment.purchaseDate}
                      onChange={(e) => setNewInvestment({...newInvestment, purchaseDate: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={addInvestment} className="bg-purple-600 hover:bg-purple-700">
                    Add Investment
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddingInvestment(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {investments.length === 0 ? (
              <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">📈</div>
                  <h3 className="text-xl font-medium mb-2">No Investments</h3>
                  <p className="text-gray-400">Add your investments to track your portfolio performance</p>
                </CardContent>
              </Card>
            ) : (
              investments.map(investment => {
                const currentValue = investment.shares * investment.currentPrice;
                const cost = investment.shares * investment.purchasePrice;
                const gain = currentValue - cost;
                const gainPercent = (gain / cost) * 100;
                
                return (
                  <Card key={investment.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{investment.name}</h3>
                            <Badge variant="outline">{investment.symbol}</Badge>
                            <Badge variant="outline">{investment.type}</Badge>
                          </div>
                          <p className="text-sm text-gray-400">{investment.account}</p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <span>Shares: {investment.shares}</span>
                            <span>Purchase: ${investment.purchasePrice.toFixed(2)}</span>
                            <span>Current: ${investment.currentPrice.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">${currentValue.toLocaleString()}</div>
                          <div className={`text-sm ${gain >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {gain >= 0 ? '+' : ''}${gain.toLocaleString()} ({gainPercent >= 0 ? '+' : ''}{gainPercent.toFixed(2)}%)
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Input
                              type="number"
                              step="0.01"
                              defaultValue={investment.currentPrice}
                              onBlur={(e) => updatePrice(investment.id, parseFloat(e.target.value) || 0)}
                              className="w-20 text-xs"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeInvestment(investment.id)}
                              className="text-red-400 hover:text-red-300"
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="projections" className="space-y-4">
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>6-Year Portfolio Projection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projections.map((projection, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-800/30 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{projection.year}</div>
                      <div className="text-sm text-gray-400">
                        {index === 0 ? 'Current Value' : `Annual Growth: $${projection.growth.toLocaleString()}`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-400">
                        ${projection.totalValue.toLocaleString()}
                      </div>
                      {index > 0 && (
                        <div className="text-sm text-gray-400">
                          +{((projection.totalValue - projections[index - 1].totalValue) / projections[index - 1].totalValue * 100).toFixed(1)}%
                        </div>
                      )}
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