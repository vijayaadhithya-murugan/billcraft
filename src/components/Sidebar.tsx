
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  PlusCircle, 
  History, 
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'menu', label: 'Menu Items', icon: UtensilsCrossed },
    { id: 'billing', label: 'Create Bill', icon: PlusCircle },
    { id: 'history', label: 'Bill History', icon: History },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? '80px' : '260px' }}
      className="h-screen bg-card border-r flex flex-col transition-all duration-300 relative"
    >
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 font-bold text-xl text-primary"
          >
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
              <PlusCircle size={24} />
            </div>
            <span>BillCraft</span>
          </motion.div>
        )}
        {isCollapsed && (
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg mx-auto">
            <PlusCircle size={24} />
          </div>
        )}
      </div>

      <div className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <Button
            key={item.id}
            variant={activeTab === item.id ? 'secondary' : 'ghost'}
            className={cn(
              "w-full justify-start gap-4 h-12 transition-all",
              activeTab === item.id && "bg-secondary font-medium",
              isCollapsed && "justify-center px-0"
            )}
            onClick={() => setActiveTab(item.id)}
          >
            <item.icon size={22} className={cn(activeTab === item.id ? "text-primary" : "text-muted-foreground")} />
            {!isCollapsed && <span>{item.label}</span>}
          </Button>
        ))}
      </div>

      <div className="p-4 border-t space-y-2">
        <Button 
          variant="ghost" 
          className={cn("w-full justify-start gap-4", isCollapsed && "justify-center px-0")}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!isCollapsed && <span>Collapse</span>}
        </Button>
        <Button variant="ghost" className={cn("w-full justify-start gap-4 text-destructive hover:text-destructive hover:bg-destructive/10", isCollapsed && "justify-center px-0")}>
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </Button>
      </div>
    </motion.div>
  );
}
