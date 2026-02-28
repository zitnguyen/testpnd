import { Button } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";

export default function NutCapNhat() {
  return (
    <Button
      variant="contained"
      startIcon={<SettingsIcon />}
      sx={{
        backgroundColor: "#00D5FF",
        borderRadius: "8px",
        fontWeight: "bold",
        textTransform: "none",
        px: 3,
        py: 1,
        color: "#fff",
        "&:hover": {
          backgroundColor: "#00B5E0",
        },
      }}
    >
      Sửa
    </Button>
  );
}
