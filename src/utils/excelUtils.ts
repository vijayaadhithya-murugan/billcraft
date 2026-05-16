
import * as XLSX from 'xlsx';
import { MenuItem, Bill } from '../types';

export const exportMenuToExcel = (menu: MenuItem[]) => {
  const data = menu.map((item) => ({
    'Item Code': item.itemCode,
    'Item Name': item.itemName,
    'Price': item.price,
    'Remarks': item.remarks,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Menu');

  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `menu-list-${date}.xlsx`);
};

export const exportBillsToExcel = (bills: Bill[]) => {
  const data = bills.map((bill) => ({
    'Bill ID': bill.billId,
    'Date': bill.date,
    'Time': bill.time,
    'Items Count': bill.items.length,
    'Subtotal': bill.subtotal,
    'Tax (%)': bill.tax,
    'Discount (%)': bill.discount,
    'Total Amount': bill.totalAmount,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bills');

  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `all-bills-${date}.xlsx`);
};

export const importMenuFromExcel = (file: File): Promise<Partial<MenuItem>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];

        const items: Partial<MenuItem>[] = json.map((row) => ({
          itemCode: String(row['Item Code'] || row['itemCode'] || ''),
          itemName: String(row['Item Name'] || row['itemName'] || ''),
          price: Number(row['Price'] || row['price'] || 0),
          remarks: String(row['Remarks'] || row['remarks'] || ''),
        })).filter(item => item.itemCode && item.itemName);

        resolve(items);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};

export const downloadJSON = (data: any, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
