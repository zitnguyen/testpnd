import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';

const CuoiTrangDiDong = () => {
    return (
        <div className="bg-[#DE6604] text-white px-4 py-4 mt-4">
            <div className="flex items-start gap-4">
                {/* Cột trái: Logo + Icon */}
                <div className="flex flex-col items-center gap-2">
                    <img
                        src="/logo.jpg"
                        alt="logo"
                        className="w-24 h-18 object-cover rounded-md"
                    />
                    <div className="flex gap-3">
                        <FacebookIcon style={{ fontSize: 30 }} />
                        <InstagramIcon style={{ fontSize: 30 }} />
                    </div>
                </div>

                {/* Cột phải: Thông tin */}
                <div className="flex flex-col justify-start">
                    <span className="font-bold text-lg mb-1">Thông tin nhà hàng</span>
                    <p><strong>Địa chỉ:</strong> 880 Phan Văn Trị, Phường 5, Quận Gò Vấp</p>

                    <p><strong>Điện thoại: </strong>1900 6677</p>
                    <p><strong>Email:</strong> Restaurant@gmail.com</p>
                </div>
            </div>
        </div>
    );
};

export default CuoiTrangDiDong;
