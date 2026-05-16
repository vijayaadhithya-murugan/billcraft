
export interface MenuItem {
  id: string;
  itemCode: string;
  itemName: string;
  price: number;
  remarks: string;
}

export interface BillItem extends MenuItem {
  quantity: number;
  subtotal: number;
}

export interface Bill {
  billId: string;
  date: string;
  time: string;
  items: BillItem[];
  tax: number;
  discount: number;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
}

export interface AppState {
  menu: MenuItem[];
  bills: Bill[];
  setMenu: (menu: MenuItem[]) => void;
  addItem: (item: MenuItem) => void;
  updateItem: (item: MenuItem) => void;
  deleteItem: (id: string) => void;
  addBill: (bill: Bill) => void;
  deleteBill: (id: string) => void;
  importMenu: (items: MenuItem[]) => void;
}
