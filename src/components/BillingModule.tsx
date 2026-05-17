
import React, { useState, useMemo, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { 
  Search, 
  Plus, 
  Trash2, 
  Printer, 
  Save,
  ShoppingCart,
  Minus,
  Download,
  FileJson,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MenuItem, BillItem, Bill } from '@/types';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useReactToPrint } from 'react-to-print';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export function BillingModule() {
  const { menu, addBill } = useStore();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<BillItem[]>([]);
  const [tax, setTax] = useState(5); // Default 5% tax
  const [discount, setDiscount] = useState(0);
  const [isPrinting, setIsPrinting] = useState(false);
  
  const printRef = useRef<HTMLDivElement>(null);

  const filteredMenu = useMemo(() => {
    if (!search) return [];
    return menu.filter(item => 
      item.itemName.toLowerCase().includes(search.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, menu]);

  const addToCart = (item: MenuItem) => {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.price } : i));
    } else {
      setCart([...cart, { ...item, quantity: 1, subtotal: item.price }]);
    }
    setSearch('');
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty, subtotal: newQty * item.price };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
    const taxAmount = (subtotal * tax) / 100;
    const discountAmount = (subtotal * discount) / 100;
    const totalAmount = subtotal + taxAmount - discountAmount;
    return { subtotal, taxAmount, discountAmount, totalAmount };
  }, [cart, tax, discount]);

  const handleSaveBill = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const billId = `BILL-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    
    const newBill: Bill = {
      billId,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString(),
      items: [...cart],
      tax,
      discount,
      subtotal: totals.subtotal,
      taxAmount: totals.taxAmount,
      discountAmount: totals.discountAmount,
      totalAmount: totals.totalAmount,
    };

    addBill(newBill);
    toast.success(`Bill ${billId} saved successfully`);
    setCart([]);
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Bill-${new Date().getTime()}`,
  });

  const generatePDF = async () => {
    if (!printRef.current) return;
    const canvas = await html2canvas(printRef.current);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`bill-${new Date().getTime()}.pdf`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Billing Module</h1>
          <p className="text-muted-foreground font-sans">Quickly generate and manage customer bills.</p>
        </div>

        <Card className="border-2 border-primary/5 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Add Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search items by name or code..." 
                className="pl-9 h-12 text-lg"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <AnimatePresence>
                {search && filteredMenu.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute z-50 top-full left-0 right-0 mt-1 bg-card border rounded-md shadow-lg overflow-hidden flex flex-col max-h-[300px]"
                  >
                    <ScrollArea>
                      {filteredMenu.map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center justify-between p-4 hover:bg-accent cursor-pointer transition-colors border-b last:border-b-0"
                          onClick={() => addToCart(item)}
                        >
                          <div>
                            <p className="font-semibold">{item.itemName}</p>
                            <p className="text-xs text-muted-foreground">{item.itemCode}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <p className="font-bold text-primary">₹{item.price.toFixed(2)}</p>
                            <Button size="sm" variant="outline" className="rounded-full w-8 h-8 p-0">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </ScrollArea>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="rounded-xl border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-center w-[150px]">Quantity</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {cart.map(item => (
                      <TableRow key={item.id} component={motion.tr} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.itemName}</p>
                            <p className="text-xs text-muted-foreground">{item.itemCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-3">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7 rounded-md"
                              onClick={() => updateQuantity(item.id, -1)}
                            >
                              <Minus size={12} />
                            </Button>
                            <span className="w-8 text-center font-mono font-medium">{item.quantity}</span>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-7 w-7 rounded-md"
                              onClick={() => updateQuantity(item.id, 1)}
                            >
                              <Plus size={12} />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono">₹{item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-bold">₹{item.subtotal.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </AnimatePresence>
                  {cart.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-48 text-center py-10">
                        <div className="flex flex-col items-center justify-center text-muted-foreground space-y-2">
                          <ShoppingCart size={40} strokeWidth={1} />
                          <p>Your cart is empty.</p>
                          <p className="text-xs">Search and add items to start billing.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="sticky top-6 border-2 border-primary/5">
          <CardHeader>
            <CardTitle>Bill Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{totals.subtotal.toFixed(2)}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  Tax (%)
                </span>
                <span className="font-medium text-destructive">
                  +₹{totals.taxAmount.toFixed(2)}
                </span>
              </div>
              <Input 
                type="number" 
                value={tax} 
                onChange={(e) => setTax(Number(e.target.value))}
                className="h-8 text-right bg-muted/50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Discount (%)</span>
                <span className="font-medium text-emerald-500">
                  -₹{totals.discountAmount.toFixed(2)}
                </span>
              </div>
              <Input 
                type="number" 
                value={discount} 
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="h-8 text-right bg-muted/50"
              />
            </div>

            <Separator />
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span className="text-primary text-2xl font-mono">₹{totals.totalAmount.toFixed(2)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full h-12 text-lg font-semibold shadow-emerald-500/10 shadow-lg" onClick={handleSaveBill} disabled={cart.length === 0}>
              <Save className="w-5 h-5 mr-2" />
              Save Bill
            </Button>
            <div className="grid grid-cols-2 gap-2 w-full">
              <Button variant="outline" className="w-full" onClick={handlePrint} disabled={cart.length === 0}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button variant="outline" className="w-full" onClick={generatePDF} disabled={cart.length === 0}>
                <FileText className="w-4 h-4 mr-2" />
                PDF
              </Button>
            </div>
          </CardFooter>
        </Card>

        {/* Hidden Printable Component */}
        <div className="hidden">
          <div ref={printRef} className="p-8 bg-white text-black font-sans leading-relaxed">
            <div className="text-center space-y-2 mb-8">
              <h1 className="text-4xl font-bold uppercase tracking-widest">BillCraft Pro</h1>
              <p className="text-sm font-medium opacity-70">123 Business Street, Tech City, 560001</p>
              <p className="text-sm font-medium opacity-70">Phone: +1 234 567 890 | Email: hello@billcraft.app</p>
            </div>

            <Separator className="bg-black/20 my-4" />

            <div className="flex justify-between text-sm mb-8">
              <div className="space-y-1">
                <p><span className="font-bold">Bill ID:</span> #BILL-{Math.floor(Math.random() * 10000)}</p>
                <p><span className="font-bold">Customer:</span> Cash Customer</p>
              </div>
              <div className="text-right space-y-1">
                <p><span className="font-bold">Date:</span> {new Date().toLocaleDateString()}</p>
                <p><span className="font-bold">Time:</span> {new Date().toLocaleTimeString()}</p>
              </div>
            </div>

            <table className="w-full text-left border-collapse mb-8">
              <thead>
                <tr className="border-y-2 border-black text-sm">
                  <th className="py-3 px-1">Item Details</th>
                  <th className="py-3 text-center">Qty</th>
                  <th className="py-3 text-right">Price</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.id} className="border-b border-black/10 text-sm">
                    <td className="py-4">
                      <p className="font-bold">{item.itemName}</p>
                      <p className="text-[10px] opacity-60 uppercase tracking-tighter">{item.itemCode}</p>
                    </td>
                    <td className="py-4 text-center">{item.quantity}</td>
                    <td className="py-4 text-right">{item.price.toFixed(2)}</td>
                    <td className="py-4 text-right font-bold">{item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="opacity-70 font-medium">Subtotal</span>
                  <span className="font-bold">₹{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-70 font-medium">Tax ({tax}%)</span>
                  <span className="font-bold text-rose-600">+₹{totals.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-70 font-medium">Discount ({discount}%)</span>
                  <span className="font-bold text-emerald-600">-₹{totals.discountAmount.toFixed(2)}</span>
                </div>
                <Separator className="bg-black my-2" />
                <div className="flex justify-between text-xl font-black italic">
                  <span>GROSS TOTAL</span>
                  <span>₹{totals.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mt-20 pt-8 border-t border-dashed border-black/20 text-center">
              <p className="text-xl font-serif italic mb-2">Thank you for your business!</p>
              <p className="text-[10px] opacity-50 uppercase tracking-[0.3em]">www.billcraft.app</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
