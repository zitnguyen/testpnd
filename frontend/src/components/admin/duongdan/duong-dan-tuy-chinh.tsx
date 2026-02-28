import { Breadcrumbs, Typography } from "@mui/material";
import { Home } from "@mui/icons-material";
import { Link } from "react-router-dom";

export default function DuongDanTuyChinh({children} : {children: {item: string}}) {
  return (
    <div className="mb-4">
      <Breadcrumbs separator="›" aria-label="breadcrumb" className="text-sm">
        <Link to="/admin" className="flex items-center gap-1 text-gray-600 hover:underline">
            <Home fontSize="small" /> Trang chủ
        </Link>
        <Typography className="flex items-center gap-1 text-gray-600 hover:underline">
          {children.item}
        </Typography>
      </Breadcrumbs>
    </div>
  );
}
