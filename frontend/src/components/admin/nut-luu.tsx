import isave from "../../assets/isave.png";
import { CircularProgress } from "@mui/material";
import React from "react";

// Cho phép truyền thêm các props như form, type, onClick, disabled,...
type SaveButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export default function NutLuu({ loading = false, ...props }: SaveButtonProps) {
  return (
    <button
      {...props} // Truyền các props như type, form, onClick, ...
      className={`bg-[#2ecc40] hover:bg-[#27ae3b] text-white font-bold px-6 py-3 rounded-[15px] flex items-center gap-3 text-lg disabled:opacity-50 ${
        props.className || ""
      }`}
      disabled={loading || props.disabled}
    >
      <img src={isave} alt="Save" className="w-6 h-6" />
      {loading ? (
        <CircularProgress size={16} sx={{ color: "white" }} />
      ) : (
        <span className="text-white">Lưu</span>
      )}
    </button>
  );
}
