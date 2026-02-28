import React, { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import banApi from "@/api/ban-api";
import { toast } from "react-toastify";
import BangDanhSachDon from "../../components/thungan/bang-danh-sach-don";
import SoDoBan from "../../components/thungan/so-do-ban";
import ThanhTacVu from "../../components/thungan/thanh-tac-vu";
import CuaSoDoiMatKhau from "../../components/chung/cua-so-doi-mat-khau";
import ThanhToanHopThoai from "../../components/thungan/hopthoai/thanh-toan-hop-thoai";
import type { OrderItem as PanelItem } from "../../components/thungan/bang-danh-sach-don";

import ChiTietHopThoai from "../../components/thungan/hopthoai/chi-tiet-hop-thoai";
import InHopThoai from "../../components/thungan/hopthoai/in-hop-thoai";
import LuuHopThoai from "../../components/thungan/hopthoai/luu-hop-thoai";
import ChuyenBanHopThoai from "../../components/thungan/hopthoai/chuyen-ban-hop-thoai";
import HuyDonModal from "../../components/thungan/hopthoai/HuyDonModal";
import { AnimatePresence } from "framer-motion";
import orderApi, { Order } from "../../api/don-hang-api";
import AdminHeader from "@/components/admin/tieu-de-quan-tri";
import { useSearch } from "@/contexts/SearchContext";

// --- CUSTOM HOOKS ---
function useTableSelection() {
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  return { selectedTable, setSelectedTable };
}

function useMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  return { menuOpen, setMenuOpen, menuRef };
}

function useChangePassword() {
  const [changePassOpen, setChangePassOpen] = useState(false);
  return { changePassOpen, setChangePassOpen };
}

function useModal() {
  const [activeModal, setActiveModal] = useState<
    null | "pay" | "detail" | "print" | "save" | "transfer" | "cancel"
  >(null);
  const closeModal = () => setActiveModal(null);
  return { activeModal, setActiveModal, closeModal };
}

// --- COMPONENT CHÍNH ---
const ManHinhThanhToan = () => {
  const { selectedTable, setSelectedTable } = useTableSelection();
  const { menuOpen, setMenuOpen, menuRef } = useMenu(); // eslint-disable-line
  const [searchTerm, setSearchTerm] = useState("");
  const { changePassOpen, setChangePassOpen } = useChangePassword();
  const { activeModal, setActiveModal, closeModal } = useModal();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { searchQuery, setCurrentSection } = useSearch();

  // State dữ liệu
  const [orderItems, setOrderItems] = useState<PanelItem[]>([]);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [orderDetail, setOrderDetail] = useState<Order | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false); // eslint-disable-line
  
  // State xóa món
  const [itemToDelete, setItemToDelete] = useState<string | number | null>(null);
  
  // State danh sách bàn (để chuyển bàn)
  const [allTables, setAllTables] = useState<{ id: number; name: string }[]>([]);

  const idDonHang = currentOrder ? currentOrder.id_don_hang : null;

  useEffect(() => {
    setCurrentSection("cashier");
  }, [setCurrentSection]);

  useEffect(() => {
    setSearchTerm(searchQuery);
  }, [searchQuery]);

  // --- 1. LẤY CHI TIẾT ĐƠN HÀNG CỦA BÀN ĐANG CHỌN ---
  useEffect(() => {
    if (!selectedTable) {
      setOrderItems([]);
      setCurrentOrder(null);
      setOrderDetail(null);
      return;
    }
    setLoadingOrder(true);

    (async () => {
      try {
        const { id_don_hang, items } = await banApi.layDonTheoBan(selectedTable);

        if (id_don_hang) {
          const order = await orderApi.layChiTietDonNormalized(id_don_hang);
          setCurrentOrder(order);

          const o: any = order || {};
          const rawDetails =
            (Array.isArray(o?.chi_tiet_don_hangs) && o.chi_tiet_don_hangs) ||
            (Array.isArray(o?.chi_tiet_don_hang) && o.chi_tiet_don_hang) ||
            (Array.isArray(o?.chiTietDonHangs) && o.chiTietDonHangs) ||
            [];

          // 🔥 QUAN TRỌNG: Map đúng ID từ database (id_chi_tiet_don)
          const chiTiet: PanelItem[] = rawDetails.map((it: any) => ({
            id: it.id_chi_tiet_don, 
            ten_mon_an: it.ten_mon_an ?? it?.mon_an?.ten_mon_an ?? "Món ăn",
            url_hinh: it.url_hinh ?? it?.mon_an?.url_hinh ?? "",
            so_luong: Number(it.so_luong ?? 1),
            gia: Number(it.gia ?? it.don_gia ?? 0),
          }));

          setOrderItems(chiTiet.length > 0 ? chiTiet : (items ?? []).map((it: any) => ({
             id: it.id_chi_tiet_don || it.id || Math.random(),
             ten_mon_an: it.ten_mon_an ?? "Món ăn",
             url_hinh: it.url_hinh ?? "",
             so_luong: Number(it.so_luong ?? 1),
             gia: Number(it.don_gia ?? it.gia ?? 0),
          })));
        } else {
          // Fallback
          const mapped: PanelItem[] = (items ?? []).map((it: any) => ({
            id: it.id || Math.random(),
            ten_mon_an: it.ten_mon_an ?? "Món ăn",
            url_hinh: it.url_hinh ?? "",
            so_luong: Number(it.so_luong ?? 1),
            gia: Number(it.don_gia ?? it.gia ?? 0),
          }));
          setOrderItems(mapped);
          setCurrentOrder(null);
        }
      } catch (err) {
        console.error("Lỗi lấy đơn theo bàn:", err);
        setOrderItems([]);
        setCurrentOrder(null);
      } finally {
        setLoadingOrder(false);
      }
    })();
  }, [selectedTable, refreshTrigger]);

  // --- 2. LẤY DANH SÁCH BÀN TRỐNG (ĐỂ CHUYỂN BÀN) ---
  useEffect(() => {
    (async () => {
      try {
        const res = await banApi.layTatCaBan(1, 100);
        const ax = res?.data;
        const rawList =
          (Array.isArray(ax?.data?.data) && ax.data.data) ||
          (Array.isArray(ax?.data) && ax.data) ||
          (Array.isArray(ax?.du_lieu) && ax.du_lieu) ||
          [];

        const next = rawList
          .filter(
            (t: any) =>
              t.id_ban_an !== selectedTable &&
              (String(t.trang_thai).toLowerCase().includes("trống") ||
               String(t.trang_thai).toLowerCase().includes("empty"))
          )
          .map((t: any) => ({ id: t.id_ban_an, name: t.ten_ban }));

        setAllTables(next);
      } catch (err) {
        console.error("Lỗi tải danh sách bàn:", err);
        setAllTables([]);
      }
    })();
  }, [selectedTable, refreshTrigger]);

  // --- CÁC HÀM XỬ LÝ (ACTION HANDLERS) ---

  // A. Cập nhật số lượng
  const handleUpdateQuantity = async (itemId: string | number, newQuantity: number) => {
    const oldItems = [...orderItems];
    setOrderItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId ? { ...item, so_luong: newQuantity } : item
      )
    );

    try {
      await orderApi.capNhatSoLuong(itemId, newQuantity);
    } catch (err) {
      console.error("Lỗi API cập nhật số lượng:", err);
      // setOrderItems(oldItems); // Uncomment nếu muốn hoàn tác khi lỗi
    }
  };

  // B. Xóa món (Mở Modal)
  const handleRemoveItem = (itemId: string | number) => {
    setItemToDelete(itemId);
  };

  // C. Xác nhận Xóa (Gọi API)
  const confirmDeleteItem = async () => {
    if (!itemToDelete) return;
    const oldItems = [...orderItems];
    
    setOrderItems((prev) => prev.filter((item) => item.id !== itemToDelete));
    setItemToDelete(null);

    try {
      await orderApi.xoaMon(itemToDelete);
      toast.success("Đã xóa món ăn");
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error("Lỗi xóa món:", error);
      toast.error("Không thể xóa món này!");
      setOrderItems(oldItems);
    }
  };

  // 4. Hủy Đơn (Đã sửa lại để gọi đúng API lưu lý do & active=0)
  const handleConfirmCancel = async (reason: string) => {
    if (!idDonHang) {
      toast.error("Không tìm thấy đơn hàng!");
      return;
    }
    try {
      await orderApi.huyDon(idDonHang, reason);
      
      toast.success("Đã hủy đơn thành công!");
      closeModal();
      
      // Reset giao diện
      setOrderItems([]);
      setCurrentOrder(null);
      setOrderDetail(null);
      setRefreshTrigger((prev) => prev + 1); // Refresh sơ đồ bàn
    } catch (error) {
      console.error("Lỗi hủy đơn:", error);
      toast.error("Lỗi! Không thể hủy đơn hàng.");
    }
  };

  // --- CÁC HÀM PHỤ TRỢ ---
  const fetchOrderDetail = async (id: number | null) => {
    if (!id) return;
    setLoadingDetail(true);
    try {
      const order = await orderApi.layChiTietDonNormalized(id);
      setOrderDetail(order || null);
    } catch (err) {
      console.error(err);
      setOrderDetail(null);
    } finally {
        setLoadingDetail(false);
    }
  };

  const handleOpenModalActions = async (modalType: "detail" | "print" | "pay") => {
    if (!currentOrder && !orderDetail) {
      toast.error("Không có đơn hàng!");
      return;
    }
    if (!orderDetail && idDonHang) {
       await fetchOrderDetail(idDonHang);
    } else if (currentOrder) {
       setOrderDetail(currentOrder);
    }
    setActiveModal(modalType);
  };

  const tamTinh = orderItems.reduce((sum, it) => sum + Number(it.so_luong) * Number(it.gia), 0);
  const tongThanhToan = tamTinh;
  const formatCurrency = (v: number) => (Number.isFinite(v) ? v : 0).toLocaleString("vi-VN") + " ₫";

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="sticky top-0 z-30">
        <AdminHeader />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Panel Trái */}
        {selectedTable && (
          <div className="w-80 bg-orange-50 p-3 flex flex-col relative z-10 flex-shrink-0">
            <BangDanhSachDon
              items={orderItems}
              tableName={`Bàn ${selectedTable}`}
              onClose={() => setSelectedTable(null)}
              loading={loadingOrder}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
            />
          </div>
        )}

        {/* Sơ đồ bàn */}
        <div className="flex-1 min-w-0">
          <SoDoBan
            onSelectTable={(id) => setSelectedTable(id)}
            selectedTableId={selectedTable ?? undefined}
            searchTerm={searchTerm}
            refreshTrigger={refreshTrigger}
          />
        </div>
      </div>

      {/* Footer */}
      {selectedTable && currentOrder && (
        <ThanhTacVu
          tamTinh={formatCurrency(tamTinh)}
          tongThanhToan={formatCurrency(tongThanhToan)}
          onOpenModal={(modal) => {
            if (["detail", "print", "pay"].includes(modal)) {
                handleOpenModalActions(modal as any);
            } else {
                setActiveModal(modal as any);
            }
          }}
        />
      )}

      {/* --- MODALS --- */}
      <AnimatePresence>
        {changePassOpen && <CuaSoDoiMatKhau open={changePassOpen} onClose={() => setChangePassOpen(false)} onSubmit={() => {}} />}
        
        {activeModal === "pay" && (
          <ThanhToanHopThoai
            onClose={closeModal}
            tableName={`Bàn ${selectedTable}`}
            orderDetail={orderDetail}
            onPaySuccess={() => setActiveModal("print")}
            onRefresh={() => setRefreshTrigger((prev) => prev + 1)}
          />
        )}

        {activeModal === "detail" && <ChiTietHopThoai onClose={closeModal} tableName={`Bàn ${selectedTable}`} orderDetail={orderDetail} />}

        {activeModal === "print" && (
          <InHopThoai
            onClose={() => {
              if (currentOrder?.trang_thai_thanh_toan === "Đã thanh toán" || currentOrder?.trang_thai_thanh_toan === "paid") {
                setOrderItems([]);
                setCurrentOrder(null);
                setRefreshTrigger((prev) => prev + 1);
              }
              setActiveModal(null);
            }}
            tableName={`Bàn ${selectedTable}`}
            orderDetail={orderDetail}
          />
        )}

        {activeModal === "save" && <LuuHopThoai onClose={closeModal} orderDetail={orderDetail} />}

        {/* --- MODAL HỦY ĐƠN (Giao diện bạn cung cấp) --- */}
        {activeModal === "cancel" && idDonHang && (
          <HuyDonModal
            open={true}
            onClose={closeModal}
            onSubmit={handleConfirmCancel} // Truyền hàm xử lý vào đây
            idDonHang={idDonHang}
          />
        )}

        {activeModal === "transfer" && selectedTable && idDonHang && (
          <ChuyenBanHopThoai
            onClose={closeModal}
            tables={allTables} // Đã fix lỗi: truyền đúng danh sách bàn
            idBanCu={selectedTable}
            idDonHang={idDonHang}
            onTransferSuccess={(newId) => {
              toast.success("Chuyển bàn thành công!");
              setSelectedTable(newId);
              setRefreshTrigger((prev) => prev + 1);
            }}
          />
        )}

        {/* Modal Xóa Món */}
        {itemToDelete && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/20 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-[400px] border border-gray-100 animate-fade-in-up">
              <h3 className="text-xl font-bold text-gray-800 mb-3">Xác nhận xóa món</h3>
              <p className="text-gray-600 mb-8 text-base">
                Bạn có chắc chắn muốn xóa món này khỏi đơn hàng không?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setItemToDelete(null)}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={confirmDeleteItem}
                  className="px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium shadow-md transition-colors"
                >
                  Đồng ý xóa
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default ManHinhThanhToan;