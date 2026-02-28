import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
} from "@mui/material";
import * as React from "react";
import { useForm, Controller } from "react-hook-form";

export default function HopThoaiBanAn({ open, onClose, onSave, initialData }: any) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      ten_ban: "",
      suc_chua: "",
      trang_thai: "",
    },
  });

  React.useEffect(() => {
    if (initialData) {
      reset({
        ten_ban: initialData.ten_ban || "",
        suc_chua: initialData.suc_chua || "",
        trang_thai: initialData.trang_thai || "",
      });
    } else {
      reset(); // reset hoàn toàn khi tạo mới
    }
  }, [initialData, reset]);

  const onSubmit = (data: any) => {
    onSave(data);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>
          {initialData?.id_ban_an ? "Cập nhật Bàn Ăn" : "Thêm Bàn Ăn"}
        </DialogTitle>
        <DialogContent className="space-y-4 mt-2">
          {/* Tên bàn */}
          <Controller
            name="ten_ban"
            control={control}
            rules={{ required: "Tên bàn là bắt buộc" }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Tên Bàn"
                fullWidth
                sx={{ marginBottom: "20px", marginTop: "10px" }}
                error={!!errors.ten_ban}
                helperText={errors.ten_ban?.message?.toString()}
              />
            )}
          />

          {/* Sức chứa */}
          <Controller
            name="suc_chua"
            control={control}
            rules={{
              required: "Sức chứa là bắt buộc",
              validate: (value) =>
                Number(value) > 0 || "Sức chứa phải lớn hơn 0",
            }}
            render={({ field }) => (
              <TextField
                {...field}
                label="Sức Chứa"
                type="number"
                fullWidth
                sx={{ marginBottom: "20px" }}
                error={!!errors.suc_chua}
                helperText={errors.suc_chua?.message?.toString()}
              />
            )}
          />

          {/* Trạng thái */}
          <Controller
            name="trang_thai"
            control={control}
            rules={{ required: "Vui lòng chọn trạng thái" }}
            render={({ field }) => (
              <FormControl fullWidth sx={{ marginBottom: "20px" }} error={!!errors.trang_thai}>
                <InputLabel id="trang-thai-label">Trạng Thái</InputLabel>
                <Select
                  {...field}
                  labelId="trang-thai-label"
                  label="Trạng Thái"
                >
                  <MenuItem value="trong">Trống</MenuItem>
                  <MenuItem value="da_dat">Đã đặt</MenuItem>
                </Select>
                <FormHelperText>{errors.trang_thai?.message?.toString()}</FormHelperText>
              </FormControl>
            )}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Huỷ</Button>
          {!initialData?.id_ban_an && (
            <Button
              onClick={() => reset()}
              sx={{ backgroundColor: "red", color: "white" }}
            >
              Reset
            </Button>
          )}
          <Button type="submit" variant="contained">
            Lưu
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
