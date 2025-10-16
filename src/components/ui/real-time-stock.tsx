"use client";

import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/count-up";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface StockUpdate {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: string;
}

interface RealTimeStockProps {
  symbol: string;
  name: string;
  className?: string;
}

export function RealTimeStock({ symbol, name, className }: RealTimeStockProps) {
  const [stockData, setStockData] = useState<StockUpdate | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io({
      path: '/api/socketio',
    });

    const socket = socketRef.current;

    // Connection handlers
    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to stock updates');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from stock updates');
    });

    // Stock update handler
    socket.on('stock-update', (update: StockUpdate) => {
      if (update.symbol === symbol) {
        setStockData(update);
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [symbol]);

  const subscribeToStock = () => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('subscribe-stock', symbol);
      setIsSubscribed(true);
    }
  };

  const unsubscribeFromStock = () => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('unsubscribe-stock', symbol);
      setIsSubscribed(false);
      setStockData(null);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <Card className={`bg-slate-800/50 backdrop-blur-sm border border-slate-700 hover:border-slate-600 transition-all duration-300 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-medium text-white">
          <div className="flex items-center gap-2">
            <span className="text-white/80">{name}</span>
            <Badge variant="outline" className="text-xs bg-slate-700/50 border-slate-600 text-white/70">
              {symbol}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded-full backdrop-blur-sm ${
              isConnected 
                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
              }`}></div>
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {stockData ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-bold text-white">
                  <CountUp
                    value={stockData.price}
                    duration={0.5}
                    decimals={2}
                    prefix="$"
                    colorScheme="custom"
                    customColor={stockData.change >= 0 ? "#10b981" : "#ef4444"}
                  />
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-sm font-medium ${
                    stockData.change >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {stockData.change >= 0 ? '+' : ''}{stockData.change.toFixed(2)} ({stockData.changePercent >= 0 ? '+' : ''}{stockData.changePercent.toFixed(2)}%)
                  </span>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    stockData.change >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'
                  }`}>
                    {stockData.change >= 0 ? (
                      <ArrowDownRight className="w-3 h-3 text-green-400" />
                    ) : (
                      <ArrowUpRight className="w-3 h-3 text-red-400" />
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/60">
                  Last Update
                </div>
                <div className="text-xs text-white/80">
                  {new Date(stockData.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="text-white/60 text-sm mb-2">
              {isConnected ? 'Click Subscribe to see real-time prices' : 'Connecting to server...'}
            </div>
          </div>
        )}
        <div className="mt-3 pt-3 border-t border-slate-700">
          {isSubscribed ? (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={unsubscribeFromStock}
              className="w-full bg-slate-700/50 border-slate-600 hover:bg-slate-700 text-white hover:text-white text-xs"
            >
              Unsubscribe
            </Button>
          ) : (
            <Button 
              size="sm" 
              onClick={subscribeToStock} 
              disabled={!isConnected}
              className="w-full bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-400 hover:text-blue-300 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Subscribe
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface StockPortfolioProps {
  stocks?: Array<{ symbol: string; name: string }>;
  className?: string;
}

export function StockPortfolio({ stocks = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc." },
  { symbol: "MSFT", name: "Microsoft Corp." },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "NVDA", name: "NVIDIA Corp." }
], className }: StockPortfolioProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid grid-cols-1 gap-3 max-h-80 overflow-y-auto">
        {stocks.slice(0, 3).map((stock) => (
          <RealTimeStock
            key={stock.symbol}
            symbol={stock.symbol}
            name={stock.name}
            className="border border-slate-700 rounded-lg"
          />
        ))}
      </div>
      <div className="pt-3 border-t border-slate-700">
        <Button variant="outline" size="sm" className="w-full bg-slate-700/50 border-slate-600 hover:bg-slate-700 text-white hover:text-white">
          View Full Portfolio
        </Button>
      </div>
    </div>
  );
}

// Default export for the portfolio component
export default StockPortfolio;