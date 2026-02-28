import PaymentIcon from "@mui/icons-material/Payment";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CancelIcon from "@mui/icons-material/Cancel";
import ListAltIcon from "@mui/icons-material/ListAlt";

interface ThanhTacVuProps {
  tamTinh: number | string;
  tongThanhToan: number | string;
  onOpenModal: (
    modal: "pay" | "detail" | "print" | "save" | "transfer" | "cancel"
  ) => void;
  onPay?: () => void; // thêm prop onPay
}

const iconClass =
  "transition-colors duration-200 group-hover:text-white text-black";

const ThanhTacVu = ({
  tamTinh,
  tongThanhToan,
  onOpenModal,
  onPay,
}: ThanhTacVuProps) => {
  const actions = [
    {
      label: "Thanh toán",
      icon: <PaymentIcon fontSize="large" className={iconClass} />,
      modal: "pay",
      isPay: true,
    },
    {
      label: "Chi tiết",
      icon: <ListAltIcon fontSize="large" className={iconClass} />,
      modal: "detail",
    },
    {
      label: "In hóa đơn",
      icon: <PrintIcon fontSize="large" className={iconClass} />,
      modal: "print",
    },
    {
      label: "Lưu h.đơn",
      icon: <SaveIcon fontSize="large" className={iconClass} />,
      modal: "save",
    },
    {
      label: "Chuyển bàn",
      icon: <SwapHorizIcon fontSize="large" className={iconClass} />,
      modal: "transfer",
    },
    {
      label: "Hủy đơn",
      icon: <CancelIcon fontSize="large" className={iconClass} />,
      modal: "cancel", // Đặt tên modal là 'cancel'
      isDanger: true,
    },
  ];

  return (
    <div className="flex justify-between items-center py-3 bg-white border-t px-6">
      {/* Bên trái: Tạm tính & Tổng thanh toán */}
      <div className="flex flex-col gap-2 min-w-[200px]">
        <div className="flex items-center justify-between">
          <span className="text-sm min-w-[100px]">Tạm tính:</span>
          <span className="font-semibold text-sm pl-6">{tamTinh}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm min-w-[100px]">Tổng thanh toán:</span>
          <span className="font-bold text-[#DE6604] text-base pl-6">
            {tongThanhToan}
          </span>
        </div>
      </div>

      {/* Bên phải: Các nút thao tác */}
      <div className="flex gap-8">
        {actions.map(({ label, icon, modal, isPay }) => (
          <button
            key={label}
            onClick={() => {
              if (isPay) {
                // Nếu có onPay, dùng thanh toán nhanh, không thì mở modal
                if (onPay) {
                  onPay();
                } else {
                  onOpenModal(
                    modal as "pay" | "detail" | "print" | "save" | "transfer" | "cancel"
                  );
                }
              } else {
                onOpenModal(
                  modal as "pay" | "detail" | "print" | "save" | "transfer" | "cancel"
                );
              }
            }}
            className="flex flex-col items-center w-24 px-4 py-2 rounded shadow bg-white text-black group transition-colors duration-200 hover:bg-[#DE6604] hover:text-white hover:shadow-lg hover:-translate-y-1"
          >
            {icon}
            <span className="text-xs mt-1 transition-colors duration-200 group-hover:text-white">
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThanhTacVu;
