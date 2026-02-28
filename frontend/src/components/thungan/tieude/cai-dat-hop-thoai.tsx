import * as React from "react";

interface CaiDatHopThoaiProps {
  onClose: () => void;
}

const CaiDatHopThoai: React.FC<CaiDatHopThoaiProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded shadow-lg p-6 min-w-[320px] relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-4">Cài đặt hệ thống</h2>
        {/* Nội dung cài đặt ở đây */}
        <div className="mb-4 text-gray-600">
          Nội dung cài đặt hệ thống sẽ được đặt ở đây.
        </div>
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl font-bold"
          aria-label="Đóng"
        >
          ×
        </button>
        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#DE6604] text-white rounded hover:bg-orange-600 transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default CaiDatHopThoai;
