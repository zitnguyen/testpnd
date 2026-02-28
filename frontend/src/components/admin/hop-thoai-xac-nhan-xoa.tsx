import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  ten?: string;
  loai?: "món ăn" | "danh mục";
}

export default function HopThoaiXacNhanXoa({
  open,
  onClose,
  onConfirm,
  ten,
  loai = "món ăn",
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      BackdropProps={{
        sx: { backgroundColor: "rgba(0, 0, 0, 0.2)" },
      }}
      PaperProps={{ sx: { borderRadius: 2.5 } }}
    >
      <DialogContent sx={{ textAlign: "center", pt: 4 }}>
        <WarningAmberIcon sx={{ fontSize: 50, color: "#FFA000", mb: 2 }} />
        <Typography variant="h6" fontWeight="bold">
          Bạn có chắc muốn xóa {loai} "{ten}" không?
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "center", pb: 3 }}>
        <Button
          onClick={onClose}
          startIcon={<CancelIcon sx={{ color: "red", fontSize: 26 }} />}
          variant="outlined"
          sx={{ color: "black", borderColor: "black", fontWeight: "bold" }}
        >
          Hủy
        </Button>
        <Button
          onClick={onConfirm}
          startIcon={<CheckCircleIcon sx={{ color: "green", fontSize: 26 }} />}
          variant="outlined"
          sx={{ color: "black", borderColor: "black", fontWeight: "bold" }}
        >
          Xác Nhận
        </Button>
      </DialogActions>
    </Dialog>
  );
}

 
