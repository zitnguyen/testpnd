import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Snackbar,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useEffect } from "react";
import SaveButton from "./nut-luu";
import { enqueueSnackbar } from "notistack";
import { capNhatMonAn } from "@/api/mon-an-api";

interface ImageDialogProps {
  open: boolean;
  onClose: () => void;
  tenMon: string;
  urlHinh: string;
  idMonAn: number;
  onImageUpdated?: (newUrl: string) => void;
  // khaDung: boolean;
}

export default function HopThoaiHinhAnh({
  open,
  onClose,
  tenMon,
  urlHinh,
  idMonAn,
  onImageUpdated,
}: ImageDialogProps) {
  const [preview, setPreview] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentUrl, setCurrentUrl] = useState<string>(urlHinh);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  useEffect(() => {
    // Mỗi lần mở dialog lại thì reset
    setPreview("");
    setFile(null);
    setErrorMsg("");
    setCurrentUrl(urlHinh); // đồng bộ ảnh hiện tại theo prop
  }, [open, urlHinh]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("url_hinh", file);
    formData.append("_method", "PUT");
    formData.append("kha_dung", "1");

    try {
      setLoading(true);
      const response = await capNhatMonAn(idMonAn, formData);
      if (response.data?.error) {
        enqueueSnackbar("Không thể cập nhật hình ảnh", { variant: "error" });
        return;
      }
      const apiUrl =
        response.data?.data?.url_hinh ||
        response.data?.url_hinh ||
        response.data?.data?.url ||
        "";
      const newUrl = apiUrl
        ? `${apiUrl}${apiUrl.includes("?") ? "&" : "?"}t=${Date.now()}`
        : "";
      if (newUrl) setCurrentUrl(newUrl);
      // Báo cho cha biết để update list/bảng
      onImageUpdated?.(newUrl);
      enqueueSnackbar(" Cập nhật thành công", { variant: "success" });

      onClose();
    } catch (err: any) {
      console.error("Upload error", err.response?.data || err.message);
      enqueueSnackbar("Không thể cập nhật hình ảnh", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle className="font-bold text-center">
          {tenMon}
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSubmit}>
          <DialogContent>
            <img
              key={currentUrl}
              src={currentUrl || "/no-image.png"}
              alt="Ảnh hiện tại"
              className="max-h-80 w-full object-contain rounded-md border border-gray-300 shadow-sm mb-4"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/no-image.png";
              }}
            />

            <Button variant="outlined" component="label" className="mb-4">
              Tải ảnh mới
              <input
                type="file"
                hidden
                onChange={handleFileChange}
                accept="image/*"
              />
            </Button>

            <div className="border-2 border-dashed border-gray-400 rounded-md w-full h-60 flex flex-col items-center justify-center text-gray-500 cursor-pointer hover:border-blue-400 transition">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-full max-w-full object-contain rounded-md"
                />
              ) : (
                <>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/724/724933.png"
                    alt="upload"
                    className="w-10 h-10 mb-2"
                  />
                  <p>Ảnh mới sẽ hiển thị tại đây</p>
                </>
              )}
            </div>
          </DialogContent>

          <DialogActions>
            <Button onClick={onClose}>Đóng</Button>
            <SaveButton loading={loading} type="submit" />
          </DialogActions>
        </form>
      </Dialog>

      <Snackbar
        open={!!errorMsg}
        autoHideDuration={4000}
        onClose={() => setErrorMsg("")}
        message={errorMsg}
      />
    </>
  );
}
