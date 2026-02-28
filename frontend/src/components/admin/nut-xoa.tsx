import { Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function NutXoa() {
  return (
    <Button
      variant="contained"
      startIcon={<DeleteIcon />}
      sx={{
        backgroundColor: "#F50000", // Màu đỏ đậm
        borderRadius: "8px",      // Bo tròn full
        fontWeight: "bold",         // In đậm
        textTransform: "none",      // Không viết hoa
        px: 3,
        py: 1,
        color: "#fff",              // Màu chữ trắng
        "&:hover": {
          backgroundColor: "#cc0000", // Màu khi hover
        },
      }}
    >
      Xóa
    </Button>
  );
}
