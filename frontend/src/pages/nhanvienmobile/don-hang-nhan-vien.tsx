import { SearchIcon } from 'lucide-react';
import React, { useState } from 'react';

// Dummy orders data
const ORDERS = [
  {
    id: 2011,
    table: 'B01',
    date: '13/06/2025',
    total: '700.000 vnd',
    items: [
      { name: 'Vịt quay', quantity: 1, price: '350.000 vnd', status: 'available' },
      { name: 'Phở bò', quantity: 2, price: '350.000 vnd', status: 'preparing' },

    ],
  },
  {
    id: 2012,
    table: 'B02',
    date: '13/06/2025',
    total: '700.000 vnd',
    items: [
      { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },

    ],
  },
  {
    id: 2012,
    table: 'B02',
    date: '13/06/2025',
    total: '700.000 vnd',
    items: [
      { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },

    ],
  },
  {
    id: 2012,
    table: 'B02',
    date: '13/06/2025',
    total: '700.000 vnd',
    items: [
      { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },

    ],
  },
  {
    id: 2012,
    table: 'B02',
    date: '13/06/2025',
    total: '700.000 vnd',
    items: [
      { name: 'Bún chả', quantity: 1, price: '200.000 vnd', status: 'sold_out' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },
      { name: 'Cơm tấm', quantity: 2, price: '500.000 vnd', status: 'available' },

    ],
  },
];


const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'main', label: 'Món chính' },
  { value: 'drink', label: 'Nước uống' },
  { value: 'dessert', label: 'Tráng miệng' },
];


const DonHangNhanVien: React.FC = () => {
  const [filter, setFilter] = useState('');
  const [tableFilter, setTableFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<typeof ORDERS[0] | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
    const [category, setCategory] = useState('all');
    const [sortPrice, setSortPrice] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');
  const STATUS_OPTIONS = [
    { value: '1', label: 'Chờ chế biến' },
    { value: '3', label: 'Đang phục vụ' },
    { value: '4', label: 'Đã phục vụ' },
    { value: '5', label: 'Đã hủy' },
  ];

  // Get unique tables for filter
  const tables = Array.from(new Set(ORDERS.map(o => o.table)));

  // Filter orders by search and table
  const filteredOrders = ORDERS.filter(o =>
    o.id.toString().includes(filter) && (tableFilter === '' || o.table === tableFilter)
  );

  return (
    <main className="max-w-7xl mx-auto px-2 w-full flex-1">
      <div className="relative w-full mb-4 md:my-6 flex items-center justify-center overflow-hidden select-none">
        <span className="animate-marquee mt-2 font-extrabold text-xl md:text-3xl text-orange-500 tracking-wider" style={{
          letterSpacing: '0.12em',
          filter: 'brightness(1.15)'
        }}>
          Danh sách đơn
        </span>
        <style>{`
          .animate-marquee {
            display: inline-block;
            white-space: nowrap;
            animation: marqueeGlow 2.2s cubic-bezier(.4,0,.2,1) infinite alternate;
          }
          @keyframes marqueeGlow {
            0% { transform: scale(1) translateY(0px) rotateY(0deg); filter: brightness(1.15) drop-shadow(0 0 8px #fbbf24); }
            50% { transform: scale(1.08) translateY(-2px) rotateY(6deg); filter: brightness(1.25) drop-shadow(0 0 16px #fb923c); }
            100% { transform: scale(1) translateY(0px) rotateY(0deg); filter: brightness(1.15) drop-shadow(0 0 8px #fbbf24); }
          }
        `}</style>
      </div>
       <div className="flex flex-col md:flex-row md:items-center md:gap-4 gap-2 mb-4 mt-4">
        <div className="flex items-center bg-white rounded-xl px-3 py-2 flex-1 shadow border border-gray-200">
          <SearchIcon className="text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Nhập thông tin tìm kiếm"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 outline-none bg-transparent text-base placeholder-gray-400"
          />
      </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full text-center text-gray-400 py-10 text-lg">Không có đơn hàng nào.</div>
        ) : (
          filteredOrders.map(order => (
            <div
              key={order.id}
              className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl col-span-1 p-4 md:p-6 border-2 border-orange-200 hover:shadow-orange-400 transition group relative overflow-visible cursor-pointer animate-fade-in flex flex-col justify-between gap-2 md:gap-4"
              onClick={() => setSelectedOrder(order)}
            >
              <span className="absolute -top-5 mt-2 z-[100] px-3 py-1 rounded-full text-xs font-bold shadow bg-gradient-to-r from-orange-200 via-yellow-100 to-orange-100 text-orange-700 border border-orange-300">#{order.id}</span>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center shadow-lg border-2 border-orange-300 animate-spin-slow">
                  <svg width="20" height="20" fill="none" stroke="orange" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-base md:text-lg text-orange-700 mb-1 tracking-wide">Bàn: {order.table}</div>
                  <div className="text-xs text-gray-500">Ngày đặt: {order.date}</div>
                </div>
              </div>
              <div className="flex items-center justify-between mb-1">
                <div className="font-semibold text-gray-700 text-xs md:text-sm">Tổng tiền:</div>
                <div className="font-bold text-orange-600 text-sm md:text-base">{order.total}</div>
              </div>
            </div>
          ))
        )}
      </div>
      {/* Modal chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
          <div className="m-5 bg-white rounded-3xl shadow-2xl px-4 py-6 w-[98vw] max-w-lg md:max-w-xl lg:max-w-2xl relative max-h-[92vh] flex flex-col">
            <button className="absolute top-3 right-3 text-orange-500 font-bold text-lg" onClick={() => setSelectedOrder(null)}>&times;</button>
            <h3 className="text-xl md:text-2xl font-bold text-orange-600 mb-2">Chi tiết đơn hàng #{selectedOrder.id}</h3>
            <div className="mb-4 text-gray-700 text-lg md:text-xl font-semibold">Bàn: <span className="font-bold">{selectedOrder.table}</span></div>
            <div className="mb-4 text-gray-700 text-lg md:text-xl font-semibold">Ngày đặt: <span className="font-bold">{selectedOrder.date}</span></div>
            <div className="mb-4 text-gray-700 text-lg md:text-xl font-semibold">Tổng tiền: <span className="font-bold text-orange-600">{selectedOrder.total}</span></div>
            <div className="mb-4 text-gray-700 font-bold text-lg md:text-xl">Danh sách món ăn:</div>
            <div className="overflow-y-auto mb-2 rounded-xl border border-orange-100 bg-orange-50/40 p-2" style={{ maxHeight: '44vh' }}>
              <ul>
                {selectedOrder.items.map((item, idx) => (
                  <li key={idx} className="flex flex-col md:flex-row justify-between items-center py-3 border-b border-dashed last:border-none gap-3 md:gap-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 w-full">
                      <span className="font-bold text-orange-700 text-lg md:text-xl">{item.name}</span>
                      <span className="text-gray-600 text-base">x{item.quantity}</span>
                      <span className="text-orange-500 font-semibold text-base">{item.price}</span>
                    </div>
                    <select
                      className="border-2 border-orange-300 rounded-xl px-3 py-2 text-base md:text-lg bg-white w-full md:w-auto focus:ring-2 focus:ring-orange-400"
                      value={item.status}
                      onChange={e => {
                        const newStatus = e.target.value;
                        setSelectedOrder(prev => {
                          if (!prev) return prev;
                          const newItems = prev.items.map((it, i) =>
                            i === idx ? { ...it, status: newStatus } : it
                          );
                          return { ...prev, items: newItems };
                        });
                      }}
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
            </div>
            {/* Đã bỏ nút In hóa đơn và Gọi món thêm theo yêu cầu */}
          </div>
        </div>
      )}
    </main>
  );
};

export default DonHangNhanVien;
