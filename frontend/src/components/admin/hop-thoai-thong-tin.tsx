import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { AxiosError } from "axios";
import SaveButton from "./nut-luu";
import { enqueueSnackbar } from "notistack";

import danhMucApi from "@/api/danh-muc-api";
import monAnApi from "@/api/mon-an-api";

interface Props {
  open: boolean;
  onClose: () => void;
  monAn: {
    id_mon_an: number;
    ten_mon_an: string;
    mo_ta: string;
    gia: number | string;
    id_danh_muc?: number;
    danh_muc?: { id_danh_muc: number; ten_danh_muc: string };
    kha_dung?: boolean | number;
  } | null;
  onSaved?: (updated: {
    id_mon_an: number;
    ten_mon_an: string;
    mo_ta: string;
    gia: number;
    id_danh_muc?: number;
    kha_dung?: boolean;
  }) => void;
}

export default function HopThoaiThongTin({
  open,
  onClose,
  monAn,
  onSaved,
}: Props) {
  const [tenMonAn, setTenMonAn] = useState("");
  const [moTa, setMoTa] = useState("");
  const [gia, setGia] = useState("");
  const [danhMuc, setDanhMuc] = useState("");
  const [danhMucOptions, setDanhMucOptions] = useState<
    { id_danh_muc: number; ten_danh_muc: string }[]
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [khaDung] = useState(true);

  // Lấy danh mục
  useEffect(() => {
    danhMucApi
      .layTatCaDanhMuc()
      .then((res) => {
        setDanhMucOptions(res.data?.du_lieu ?? res.data?.data ?? []);
      })
      .catch((err) => {
        console.error(
          "Lỗi khi lấy danh mục:",
          err.response?.data || err.message
        );
      });
  }, []);

  // Fill form từ props
  useEffect(() => {
    if (monAn) {
      setTenMonAn(monAn.ten_mon_an || "");
      setMoTa(monAn.mo_ta || "");
      setGia(monAn.gia?.toString() || "");
      const idDM = monAn.id_danh_muc ?? monAn.danh_muc?.id_danh_muc; // ❗ dùng idDM
      setDanhMuc(idDM ? String(idDM) : "");
    }
  }, [monAn]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!monAn || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const payload = {
        ten_mon_an: tenMonAn,
        mo_ta: moTa,
        gia: gia ? parseFloat(gia) : undefined,
        id_danh_muc: danhMuc ? parseInt(danhMuc) : undefined,
        kha_dung: !!khaDung,
      };

      // ❗ LẤY response vào biến res
      const res = await monAnApi.capNhatMonAn(monAn.id_mon_an, payload);

      // Lấy item đã cập nhật từ API nếu có, hoặc gộp local payload
      const serverItem = (res as any)?.data?.data;
      const updated = serverItem ?? {
        id_mon_an: monAn.id_mon_an,
        ten_mon_an: payload.ten_mon_an!,
        mo_ta: payload.mo_ta!,
        gia: (payload.gia ??
          (typeof monAn.gia === "string"
            ? parseFloat(monAn.gia)
            : monAn.gia)) as number,
        id_danh_muc:
          payload.id_danh_muc ??
          monAn.id_danh_muc ??
          monAn.danh_muc?.id_danh_muc,
        kha_dung: payload.kha_dung,
      };

      enqueueSnackbar("Cập nhật thành công", { variant: "success" });
      onSaved?.(updated);
      onClose();
    } catch (error) {
      const err = error as AxiosError;
      enqueueSnackbar("Không thể cập nhật món ăn", { variant: "error" });
      console.error("Lỗi khi cập nhật:", err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!monAn) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <div className="border-2 border-gray-300 rounded-md m-2 bg-white">
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center px-4 pt-3">
            <Button
              type="button"
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={onClose}
            >
              Quay lại
            </Button>
            <SaveButton loading={isSubmitting} type="submit" />
          </div>

          <DialogTitle className="text-center font-bold">
            Thông tin món ăn
          </DialogTitle>

          <DialogContent dividers>
            <div className="grid grid-cols-5 gap-4 items-center">
              <label className="col-span-1 font-bold">Tên món ăn</label>
              <input
                value={tenMonAn}
                onChange={(e) => setTenMonAn(e.target.value)}
                className="col-span-4 border px-4 py-2 w-full rounded-[15px] bg-white"
                required
              />

              <label className="col-span-1 font-bold">Mô tả</label>
              <textarea
                value={moTa}
                onChange={(e) => setMoTa(e.target.value)}
                className="col-span-4 border rounded-[15px] px-4 py-2 w-full min-h-[60px] bg-white"
              />

              <label className="col-span-1 font-bold">Giá</label>
              <input
                type="number"
                value={gia}
                onChange={(e) => setGia(e.target.value)}
                className="col-span-4 border px-4 py-2 w-full rounded-[15px] bg-white"
                required
              />

              <label className="col-span-1 font-bold">Danh mục</label>
              <select
                value={danhMuc}
                onChange={(e) => setDanhMuc(e.target.value)}
                className="col-span-4 border px-4 py-2 w-full rounded-[15px]"
                required
              >
                <option value="">-- Chọn danh mục --</option>
                {danhMucOptions.map((dm) => (
                  <option key={dm.id_danh_muc} value={dm.id_danh_muc}>
                    {dm.ten_danh_muc}
                  </option>
                ))}
              </select>

              <input type="hidden" value={khaDung ? 1 : 0} name="kha_dung" />
            </div>
          </DialogContent>

          <DialogActions />
        </form>
      </div>
    </Dialog>
  );
}
