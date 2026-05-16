
import React from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  Users, 
  Package, 
  Receipt,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function Dashboard() {
  const { menu, bills } = useStore();

  const totalSales = bills.reduce((acc, bill) => acc + bill.totalAmount, 0);
  const totalBills = bills.length;
  const totalItems = menu.length;
  
  // Calculate today's sales
  const today = new Date().toISOString().split('T')[0];
  const todaySales = bills
    .filter(bill => bill.date === today)
    .reduce((acc, bill) => acc + bill.totalAmount, 0);

  // Group sales by date for chart
  const salesByDate = bills.reduce((acc: any[], bill) => {
    const existing = acc.find(item => item.date === bill.date);
    if (existing) {
      existing.amount += bill.totalAmount;
    } else {
      acc.push({ date: bill.date, amount: bill.totalAmount });
    }
    return acc;
  }, []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7);

  const stats = [
    { 
      label: 'Total Sales', 
      value: `$${totalSales.toLocaleString()}`, 
      icon: TrendingUp, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10',
      trend: '+12.5%',
      trendUp: true
    },
    { 
      label: 'Total Bills', 
      value: totalBills.toString(), 
      icon: Receipt, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10',
      trend: '+5.2%',
      trendUp: true
    },
    { 
      label: 'Today Sales', 
      value: `$${todaySales.toLocaleString()}`, 
      icon: ArrowUpRight, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/10',
      trend: '-2.1%',
      trendUp: false
    },
    { 
      label: 'Menu Items', 
      value: totalItems.toString(), 
      icon: Package, 
      color: 'text-purple-500', 
      bg: 'bg-purple-500/10',
      trend: '+2 new',
      trendUp: true
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your billing activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={cn("p-2 rounded-lg", stat.bg)}>
                    <stat.icon className={cn("w-6 h-6", stat.color)} />
                  </div>
                  <div className={cn(
                    "flex items-center text-xs font-medium",
                    stat.trendUp ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {stat.trendUp ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                    {stat.trend}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sales Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesByDate}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#6B7280' }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#6B7280' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bills.slice(0, 5).map((bill) => (
                <div key={bill.billId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary p-2 rounded-full">
                      <Receipt size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{bill.billId}</p>
                      <p className="text-xs text-muted-foreground">{bill.date}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold">${bill.totalAmount.toFixed(2)}</p>
                </div>
              ))}
              {bills.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No recent activity.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Add cn helper inside for isolated copy if needed or import
import { cn } from "@/lib/utils";
