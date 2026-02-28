import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
} from "@mui/material";

export default function TaoBanAnMoi({ open, onClose, onSave, formData, setFormData } : any) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Thêm Bàn</DialogTitle>
      <DialogContent className="space-y-4 mt-2">
        <TextField sx={{ marginBottom: "20px", marginTop: "10px"}} label="Tên bàn" name="name" value={formData.name} onChange={handleChange} fullWidth />
        <TextField sx={{ marginBottom: "20px"}} label="URL QR" name="url_qr" value={formData.url_qr} onChange={handleChange} fullWidth />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Huỷ</Button>
        <Button onClick={onSave} variant="contained">Lưu</Button>
      </DialogActions>
    </Dialog>
  );
}
