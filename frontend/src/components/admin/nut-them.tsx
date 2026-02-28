import { Button } from "@mui/material";
import insert from "../../assets/insert.png"; // Bạn có thể thay bằng AddCircleIcon

type AddButtonProps = {
  onClick?: () => void; // Thêm onClick như bạn yêu cầu
};

export default function NutThem({ onClick }: AddButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant="contained"
      startIcon={
        <img
          src={insert}
          alt="Save"
          className="w-6 h-6"
        />
      }
      sx={{
        backgroundColor: "#0000FF",
        borderRadius: "8px",
        fontWeight: "bold",
        textTransform: "none",
        px: 3,
        py: 1,
        "&:hover": {
          backgroundColor: "#0000CC",
        },
      }}
    >
      Thêm
    </Button>
  );
}
