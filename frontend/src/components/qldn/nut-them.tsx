import Button, { ButtonProps } from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";

export default function AddButton(props: ButtonProps) {
  return (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      {...props} // <-- rất quan trọng để nhận onClick, className, id...
    >
      Thêm
    </Button>
  );
}
