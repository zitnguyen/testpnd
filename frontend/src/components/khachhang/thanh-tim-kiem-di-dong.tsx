// import { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import SearchIcon from '@mui/icons-material/Search';
// import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
// import MenuIcon from '@mui/icons-material/Menu';
// import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
// import { layTatCaDanhMuc } from '../../api/danh-muc-api';

// interface Category {
//     id_danh_muc: number;
//     ten_danh_muc: string;
// }

// const ThanhTimKiemDiDong = () => {
//     const [isMenuOpen, setIsMenuOpen] = useState(false);
//     const [categories, setCategories] = useState<Category[]>([]);
//     const [searchTerm, setSearchTerm] = useState('');
//     const navigate = useNavigate();

//     useEffect(() => {
//         layTatCaDanhMuc()
//             .then((data) => setCategories(data || []))
//             .catch((err) => console.error('Lỗi khi tải danh mục:', err));
//     }, []);

//     useEffect(() => {
//         const timer = setTimeout(() => {
//             const query = searchTerm.trim();
//             if (query) {
//                 navigate(`/khachhang/mon-an?q=${encodeURIComponent(query)}`);
//             } else {
//                 navigate(`/khachhang/mon-an`);
//             }
//         }, 300);
//         return () => clearTimeout(timer);
//     }, [searchTerm, navigate]);

//     return (
//         <>
//             {/* Header */}
//             <div className="relative flex items-center justify-between px-4 py-2 bg-white z-10">
//                 <div className="flex items-center gap-2">
//                     <MenuIcon
//                         className="text-3xl text-gray-600 hover:text-orange-600 cursor-pointer transition duration-200"
//                         onClick={() => setIsMenuOpen(!isMenuOpen)}
//                     />
//                 </div>
//                 <h1 className="absolute left-1/2 transform -translate-x-1/2 text-xl font-bold">MENU</h1>
//                 <div className="flex items-center gap-4">
//                     <Link to="/hoa-don">
//                         <ReceiptLongIcon className="text-xl text-gray-700 hover:text-orange-600 cursor-pointer transition duration-200" />
//                     </Link>
//                     <Link to="/gio-hang">
//                         <ShoppingCartIcon className="text-xl text-gray-700 hover:text-orange-600 cursor-pointer transition duration-200" />
//                     </Link>
//                 </div>
//             </div>

//             {/* Side Menu */}
//             <div className={`fixed top-0 left-0 h-full w-64 bg-black text-white z-40 transform transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
//                 <div className="p-4 flex flex-col gap-0 mt-10">
//                     <button onClick={() => setIsMenuOpen(false)} className="text-right mb-4">✕</button>
//                     {categories.map((category) => {
//                         console.log("✅ Danh mục:", category); // Kiểm tra id_danh_muc
//                         return (
//                             <Link
//                                 key={category.id_danh_muc}
//                                 to={`/khachhang/mon-an/loc-theo-danh-muc/${category.id_danh_muc}`}
//                                 className="hover:bg-orange-600 px-3 py-2 border-white border-opacity-20"
//                                 onClick={() => setIsMenuOpen(false)}
//                             >
//                                 {category.ten_danh_muc}
//                             </Link>
//                         );
//                     })}

//                 </div>
//             </div>

//             {/* Overlay */}
//             {isMenuOpen && (
//                 <div
//                     className="fixed inset-0 bg-black opacity-30 z-30"
//                     onClick={() => setIsMenuOpen(false)}
//                 ></div>
//             )}

//             {/* Search Bar */}
//             <div className="px-4 mt-4 flex items-center gap-2 relative z-20">
//                 <div className="flex items-center gap-2 bg-white rounded-full shadow-md px-3 py-1 flex-1 border border-gray-300 h-8">
//                     <input
//                         type="text"
//                         placeholder="Nhập thông tin tìm kiếm"
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                         className="w-full text-sm px-2 py-0.5 border-none outline-none bg-transparent"
//                     />
//                     <SearchIcon className="text-xl text-gray-600" />
//                 </div>
//             </div>
//         </>
//     );
// };

// export default ThanhTimKiemDiDong;
