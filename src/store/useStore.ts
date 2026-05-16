
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppState, MenuItem, Bill } from '../types';

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      menu: [
        { id: '1', itemCode: 'ITM001', itemName: 'Chicken Burger', price: 120, remarks: 'Spicy' },
        { id: '2', itemCode: 'ITM002', itemName: 'Veggie Pizza', price: 250, remarks: 'Large' },
        { id: '3', itemCode: 'ITM003', itemName: 'Coke', price: 40, remarks: 'Chilled' },
      ],
      bills: [],
      setMenu: (menu) => set({ menu }),
      addItem: (item) => set((state) => ({ menu: [...state.menu, item] })),
      updateItem: (updatedItem) =>
        set((state) => ({
          menu: state.menu.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
        })),
      deleteItem: (id) =>
        set((state) => ({
          menu: state.menu.filter((item) => item.id !== id),
        })),
      addBill: (bill) => set((state) => ({ bills: [bill, ...state.bills] })),
      deleteBill: (id) =>
        set((state) => ({
          bills: state.bills.filter((bill) => bill.billId !== id),
        })),
      importMenu: (items) =>
        set((state) => {
          const newMenu = [...state.menu];
          items.forEach((item) => {
            const index = newMenu.findIndex((i) => i.itemCode === item.itemCode);
            if (index !== -1) {
              newMenu[index] = { ...item, id: newMenu[index].id };
            } else {
              newMenu.push({ ...item, id: Math.random().toString(36).substr(2, 9) });
            }
          });
          return { menu: newMenu };
        }),
    }),
    {
      name: 'bill-craft-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
