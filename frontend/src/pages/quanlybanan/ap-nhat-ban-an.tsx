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

export default function CapNhatBanAn({ open, onClose, onSave, formData, setFormData } : any) {
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Thêm / Sửa Bàn</DialogTitle>
      <DialogContent className="space-y-4 mt-2">
        <TextField label="Mã bàn" name="code" value={formData.code} onChange={handleChange} fullWidth />
        <TextField label="Tên bàn" name="name" value={formData.name} onChange={handleChange} fullWidth />
        <TextField label="Vị trí" name="floor" value={formData.floor} onChange={handleChange} fullWidth />
        <TextField label="Số ghế" name="seats" type="number" value={formData.seats} onChange={handleChange} fullWidth />
        <TextField
          select
          label="Loại bàn"
          name="type"
          value={formData.type}
          onChange={handleChange}
          fullWidth
        >
          {["Bàn đôi", "Bàn tiệc nhỏ", "Bàn tiệc vừa"].map(type => (
            <MenuItem key={type} value={type}>{type}</MenuItem>
          ))}
        </TextField>
        <div className="flex gap-4">
          <FormControlLabel
            control={<Switch checked={formData.reserved} onChange={e => setFormData(p => ({ ...p, reserved: e.target.checked }))} />}
            label="Đặt trước"
          />
          <FormControlLabel
            control={<Switch checked={formData.status} onChange={e => setFormData(p => ({ ...p, status: e.target.checked }))} />}
            label="Trạng thái"
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Huỷ</Button>
        <Button onClick={onSave} variant="contained">Lưu</Button>
      </DialogActions>
    </Dialog>
  );
}
