
import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { 
  Search, 
  Eye, 
  Trash2, 
  Download, 
  FileJson, 
  FileDown,
  Printer,
  Calendar as CalendarIcon,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Bill } from '@/types';
import { exportBillsToExcel, downloadJSON } from '@/utils/excelUtils';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Separator } from '@/components/ui/separator';

export function BillHistory() {
  const { bills, deleteBill } = useStore();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.billId.toLowerCase().includes(search.toLowerCase());
    const matchesDate = dateFilter ? bill.date === dateFilter : true;
    return matchesSearch && matchesDate;
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this bill record?')) {
      deleteBill(id);
      toast.success('Bill deleted successfully');
    }
  };

  const handleDownloadSingle = (bill: Bill, format: 'json' | 'excel') => {
    if (format === 'json') {
      downloadJSON(bill, `bill-${bill.billId}.json`);
    } else {
      // Export as single bill excel
      exportBillsToExcel([bill]);
    }
    toast.success(`Bill downloaded as ${format.toUpperCase()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bill History</h1>
          <p className="text-muted-foreground">View and manage your past billing records.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => downloadJSON(bills, `all-bills-${new Date().toISOString().split('T')[0]}.json`)}>
            <FileJson className="w-4 h-4 mr-2" />
            Export JSON
          </Button>
          <Button variant="outline" onClick={() => exportBillsToExcel(bills)}>
            <FileDown className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>History ({filteredBills.length})</CardTitle>
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search Bill ID..." 
                  className="pl-9 h-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="relative w-full md:w-48">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="date" 
                  className="pl-9 h-10"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
              </div>
              {(search || dateFilter) && (
                <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setDateFilter(''); }}>
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill ID</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence initial={false}>
                  {filteredBills.map((bill) => (
                    <TableRow 
                      key={bill.billId} 
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => setSelectedBill(bill)}
                      component={motion.tr}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <TableCell className="font-bold text-primary">{bill.billId}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{bill.date}</span>
                          <span className="text-xs text-muted-foreground">{bill.time}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal font-sans">
                          {bill.items.length} items
                        </Badge>
                      </TableCell>
                      <TableCell className="font-bold text-lg font-mono">${bill.totalAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedBill(bill); }}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                                <Download className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleDownloadSingle(bill, 'json')}>
                                <FileJson className="w-4 h-4 mr-2" />
                                Save JSON
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDownloadSingle(bill, 'excel')}>
                                <FileDown className="w-4 h-4 mr-2" />
                                Save Excel
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={(e) => handleDelete(bill.billId, e)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </AnimatePresence>
                {filteredBills.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Filter className="w-10 h-10 opacity-20" />
                        <p>No bills found matching your criteria.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Bill Detail Modal */}
      <Dialog open={!!selectedBill} onOpenChange={(open) => !open && setSelectedBill(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0">
          {selectedBill && (
            <>
              <DialogHeader className="p-6 pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <DialogTitle className="text-2xl font-black">Bill Details</DialogTitle>
                    <p className="text-muted-foreground font-mono text-sm">{selectedBill.billId}</p>
                  </div>
                  <Badge variant="outline" className="text-emerald-500 border-emerald-500 bg-emerald-500/5 text-sm py-1 font-bold">
                    PAID
                  </Badge>
                </div>
              </DialogHeader>
              <Separator />
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="grid grid-cols-2 gap-8 text-sm">
                  <div>
                    <h4 className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] mb-2">Customer Details</h4>
                    <p className="font-medium">Cash Customer</p>
                    <p className="text-muted-foreground">Counter Sale</p>
                  </div>
                  <div className="text-right">
                    <h4 className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] mb-2">Billing Time</h4>
                    <p className="font-medium">{selectedBill.date}</p>
                    <p className="text-muted-foreground">{selectedBill.time}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Itemized Details</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="text-center">Qty</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedBill.items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="font-medium">{item.itemName}</div>
                              <div className="text-[10px] text-muted-foreground">{item.itemCode}</div>
                            </TableCell>
                            <TableCell className="text-center font-mono">{item.quantity}</TableCell>
                            <TableCell className="text-right font-mono">${item.price.toFixed(2)}</TableCell>
                            <TableCell className="text-right font-bold font-mono">${item.subtotal.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="w-full sm:w-72 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">${selectedBill.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax ({selectedBill.tax}%)</span>
                      <span className="font-medium text-rose-500">+${selectedBill.taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount ({selectedBill.discount}%)</span>
                      <span className="font-medium text-emerald-500">-${selectedBill.discountAmount.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-xl font-black italic">
                      <span>GROSS TOTAL</span>
                      <span className="text-primary font-mono">${selectedBill.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
              <DialogFooter className="p-6">
                <Button variant="outline" onClick={() => setSelectedBill(null)}>Close</Button>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Printer className="w-4 h-4 mr-2" />
                    Print
                  </Button>
                  <Button onClick={() => handleDownloadSingle(selectedBill, 'json')}>
                    <Download className="w-4 h-4 mr-2" />
                    Download JSON
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
