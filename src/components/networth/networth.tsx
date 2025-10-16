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

interface NetWorthItem {
  id: string;
  name: string;
  value: number;
  type: 'asset' | 'liability';
  category: string;
  dateAdded: string;
  growthRate?: number;
}

interface ProjectionYear {
  year: number;
  assets: number;
  liabilities: number;
  netWorth: number;
}

export function NetWorth() {
  const [netWorthItems, setNetWorthItems] = useState<NetWorthItem[]>([]);
  const [projections, setProjections] = useState<ProjectionYear[]>([]);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItem, setNewItem] = useState<Partial<NetWorthItem>>({
    name: '',
    value: 0,
    type: 'asset',
    category: '',
    growthRate: 0
  });
  const { toast } = useToast();

  const categories = {
    asset: ['Cash & Savings', 'Investments', 'Real Estate', 'Vehicles', 'Retirement Accounts', 'Business', 'Other Assets'],
    liability: ['Mortgage', 'Car Loans', 'Student Loans', 'Credit Card Debt', 'Personal Loans', 'Other Liabilities']
  };

  useEffect(() => {
    const saved = localStorage.getItem('networth-items');
    if (saved) {
      setNetWorthItems(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('networth-items', JSON.stringify(netWorthItems));
    calculateProjections();
  }, [netWorthItems]);

  const calculateProjections = () => {
    const currentAssets = netWorthItems
      .filter(item => item.type === 'asset')
      .reduce((sum, item) => sum + item.value, 0);
    
    const currentLiabilities = netWorthItems
      .filter(item => item.type === 'liability')
      .reduce((sum, item) => sum + item.value, 0);
    
    const projections: ProjectionYear[] = [];
    let assets = currentAssets;
    let liabilities = currentLiabilities;
    
    for (let year = 0; year <= 6; year++) {
      projections.push({
        year: new Date().getFullYear() + year,
        assets,
        liabilities,
        netWorth: assets - liabilities
      });
      
      // Apply growth rates
      assets = netWorthItems
        .filter(item => item.type === 'asset')
        .reduce((sum, item) => {
          const growthRate = (item.growthRate || 0) / 100;
          return sum + (item.value * Math.pow(1 + growthRate, year + 1));
        }, 0);
      
      liabilities = netWorthItems
        .filter(item => item.type === 'liability')
        .reduce((sum, item) => {
          // Liabilities typically decrease over time (being paid off)
          const decayRate = 0.05; // 5% annual reduction assumption
          return sum + (item.value * Math.pow(1 - decayRate, year + 1));
        }, 0);
    }
    
    setProjections(projections);
  };

  const addItem = () => {
    if (!newItem.name || !newItem.value || !newItem.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    const item: NetWorthItem = {
      id: Date.now().toString(),
      name: newItem.name!,
      value: newItem.value!,
      type: newItem.type!,
      category: newItem.category!,
      dateAdded: new Date().toISOString(),
      growthRate: newItem.growthRate || 0
    };

    setNetWorthItems([...netWorthItems, item]);
    setNewItem({
      name: '',
      value: 0,
      type: 'asset',
      category: '',
      growthRate: 0
    });
    setIsAddingItem(false);
    
    toast({
      title: "Item Added",
      description: `${item.name} has been added to your net worth`
    });
  };

  const removeItem = (id: string) => {
    setNetWorthItems(netWorthItems.filter(item => item.id !== id));
    toast({
      title: "Item Removed",
      description: "Net worth item has been removed"
    });
  };

  const totalAssets = netWorthItems
    .filter(item => item.type === 'asset')
    .reduce((sum, item) => sum + item.value, 0);

  const totalLiabilities = netWorthItems
    .filter(item => item.type === 'liability')
    .reduce((sum, item) => sum + item.value, 0);

  const netWorth = totalAssets - totalLiabilities;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Net Worth Tracker</h1>
        <Button onClick={() => setIsAddingItem(true)} className="bg-blue-600 hover:bg-blue-700">
          Add Asset/Liability
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-400">
              ${totalAssets.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Total Assets</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-red-400">
              ${totalLiabilities.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Total Liabilities</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
          <CardContent className="p-6">
            <div className={`text-2xl font-bold ${netWorth >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
              ${netWorth.toLocaleString()}
            </div>
            <p className="text-sm text-gray-400">Net Worth</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="items">Assets & Liabilities</TabsTrigger>
          <TabsTrigger value="projections">6-Year Projection</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
              <CardHeader>
                <CardTitle>Asset Allocation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.asset.map(category => {
                    const categoryTotal = netWorthItems
                      .filter(item => item.type === 'asset' && item.category === category)
                      .reduce((sum, item) => sum + item.value, 0);
                    
                    if (categoryTotal === 0) return null;
                    
                    const percentage = totalAssets > 0 ? (categoryTotal / totalAssets) * 100 : 0;
                    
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
                <CardTitle>Liability Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.liability.map(category => {
                    const categoryTotal = netWorthItems
                      .filter(item => item.type === 'liability' && item.category === category)
                      .reduce((sum, item) => sum + item.value, 0);
                    
                    if (categoryTotal === 0) return null;
                    
                    const percentage = totalLiabilities > 0 ? (categoryTotal / totalLiabilities) * 100 : 0;
                    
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
              <CardTitle>Financial Health Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {netWorth >= 0 && (
                  <div className="p-4 bg-green-900/20 border border-green-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">✓</span>
                      <span className="text-green-400 font-medium">Positive Net Worth</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Congratulations! You have a positive net worth of ${netWorth.toLocaleString()}. Keep building your assets and reducing liabilities.
                    </p>
                  </div>
                )}
                
                {netWorth < 0 && (
                  <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">⚠</span>
                      <span className="text-red-400 font-medium">Negative Net Worth</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Your net worth is negative. Focus on paying down debt and building assets to improve your financial position.
                    </p>
                  </div>
                )}
                
                {totalLiabilities > 0 && totalAssets > 0 && (
                  <div className="p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-400">ℹ</span>
                      <span className="text-blue-400 font-medium">Debt-to-Asset Ratio</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Your debt-to-asset ratio is {((totalLiabilities / totalAssets) * 100).toFixed(1)}%. 
                      {totalLiabilities / totalAssets < 0.5 ? ' This is a healthy level of debt.' : ' Consider reducing your debt burden.'}
                    </p>
                  </div>
                )}
                
                {projections.length > 1 && (
                  <div className="p-4 bg-purple-900/20 border border-purple-800 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-purple-400">📈</span>
                      <span className="text-purple-400 font-medium">Growth Projection</span>
                    </div>
                    <p className="text-sm text-gray-300 mt-1">
                      Based on current assets and growth rates, your projected net worth in 6 years is ${projections[6]?.netWorth.toLocaleString() || '0'}.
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
                <CardTitle>Add New Asset or Liability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                      placeholder="e.g., Primary Residence"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="value">Value</Label>
                    <Input
                      id="value"
                      type="number"
                      value={newItem.value}
                      onChange={(e) => setNewItem({...newItem, value: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={newItem.type} onValueChange={(value) => setNewItem({...newItem, type: value as 'asset' | 'liability'})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asset">Asset</SelectItem>
                        <SelectItem value="liability">Liability</SelectItem>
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
                        {categories[newItem.type || 'asset'].map(category => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {newItem.type === 'asset' && (
                    <div>
                      <Label htmlFor="growthRate">Annual Growth Rate (%)</Label>
                      <Input
                        id="growthRate"
                        type="number"
                        step="0.1"
                        value={newItem.growthRate}
                        onChange={(e) => setNewItem({...newItem, growthRate: parseFloat(e.target.value) || 0})}
                        placeholder="0.0"
                      />
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={addItem} className="bg-blue-600 hover:bg-blue-700">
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
            {netWorthItems.length === 0 ? (
              <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
                <CardContent className="p-8 text-center">
                  <div className="text-6xl mb-4">🏦</div>
                  <h3 className="text-xl font-medium mb-2">No Assets or Liabilities</h3>
                  <p className="text-gray-400">Add your assets and liabilities to track your net worth</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-medium mb-4 text-green-400">Assets</h3>
                  {netWorthItems.filter(item => item.type === 'asset').map(item => (
                    <Card key={item.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800 mb-4">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{item.name}</h3>
                              <Badge variant="outline">{item.category}</Badge>
                            </div>
                            {item.growthRate !== undefined && item.growthRate > 0 && (
                              <p className="text-sm text-green-400">+{item.growthRate}% annual growth</p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-400">
                              ${item.value.toLocaleString()}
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
                  ))}
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-4 text-red-400">Liabilities</h3>
                  {netWorthItems.filter(item => item.type === 'liability').map(item => (
                    <Card key={item.id} className="bg-gray-900/40 backdrop-blur-sm border border-gray-800 mb-4">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{item.name}</h3>
                              <Badge variant="outline">{item.category}</Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-red-400">
                              ${item.value.toLocaleString()}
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
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="projections" className="space-y-4">
          <Card className="bg-gray-900/40 backdrop-blur-sm border border-gray-800">
            <CardHeader>
              <CardTitle>6-Year Net Worth Projection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projections.map((projection, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-800/30 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{projection.year}</div>
                      <div className="text-sm text-gray-400">
                        Assets: ${projection.assets.toLocaleString()} | Liabilities: ${projection.liabilities.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${projection.netWorth >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
                        ${projection.netWorth.toLocaleString()}
                      </div>
                      {index > 0 && (
                        <div className="text-sm text-gray-400">
                          {projection.netWorth >= projections[index - 1].netWorth ? '+' : ''}
                          {((projection.netWorth - projections[index - 1].netWorth) / projections[index - 1].netWorth * 100).toFixed(1)}% from previous year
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