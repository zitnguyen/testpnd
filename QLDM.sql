-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th8 18, 2025 lúc 05:50 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `laravel_local2`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `ban_an`
--

CREATE TABLE `ban_an` (
  `id_ban_an` bigint(20) UNSIGNED NOT NULL,
  `ten_ban` varchar(255) NOT NULL,
  `url_ma_qr` varchar(255) NOT NULL,
  `suc_chua` int(11) NOT NULL,
  `trang_thai` varchar(255) NOT NULL,
  `ngay_tao` date NOT NULL,
  `ngay_cap_nhat` date NOT NULL,
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `hienthi` tinyint(4) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `ban_an`
--

INSERT INTO `ban_an` (`id_ban_an`, `ten_ban`, `url_ma_qr`, `suc_chua`, `trang_thai`, `ngay_tao`, `ngay_cap_nhat`, `id_cua_hang`, `created_at`, `updated_at`, `hienthi`) VALUES
(1, 'Bàn 1', 'http://example.com/qr1.png', 4, 'trong', '2025-07-12', '2025-07-29', 1, '2025-07-12 03:29:43', '2025-07-28 20:28:58', 0),
(2, 'Bàn 2', 'http://example.com/qr22.png', 10, 'trong', '2025-07-12', '2025-08-06', 1, '2025-07-12 03:29:43', '2025-08-06 10:38:10', 1),
(3, 'Bàn 3', 'http://example.com/qr3.png', 5, 'trống', '2025-07-12', '2025-08-06', 2, '2025-07-12 03:29:43', '2025-08-06 09:03:03', 1),
(4, 'Bàn 4', 'http://example.com/qr4.png', 8, 'trong', '2025-07-12', '2025-07-12', 2, '2025-07-12 03:29:43', '2025-07-12 03:29:43', 1),
(5, 'Bàn 5', 'http://example.com/qr5.png', 2, 'trống', '2025-07-12', '2025-07-12', 3, '2025-07-12 03:29:43', '2025-08-18 03:02:04', 1),
(6, 'Bàn 6', 'http://example.com/qr6.png', 4, 'trống', '2025-07-12', '2025-07-12', 3, '2025-07-12 03:29:43', '2025-08-18 02:25:39', 1),
(7, 'Bàn 7', 'http://example.com/qr7.png', 6, 'trống', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:29:43', '2025-08-18 03:03:00', 1),
(8, 'Bàn 8', 'http://example.com/qr8.png', 4, 'trống', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:29:43', '2025-08-18 03:30:59', 1),
(9, 'Bàn 9', 'http://example.com/qr9.png', 8, 'trong', '2025-07-12', '2025-07-12', 2, '2025-07-12 03:29:43', '2025-07-12 03:29:43', 1),
(10, 'Bàn 10', 'http://example.com/qr10.png', 2, 'da_dat', '2025-07-12', '2025-07-12', 3, '2025-07-12 03:29:43', '2025-07-12 03:29:43', 1),
(11, 'Bàn 11', 'http://example.com/qr11.png', 4, 'trống', '2025-07-12', '2025-08-04', 1, '2025-07-12 03:34:56', '2025-08-18 02:04:47', 1),
(12, 'Bàn 12', 'http://example.com/qr2.png', 6, 'da_dat', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(13, 'Bàn 13', 'http://example.com/qr3.png', 4, 'trong', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(14, 'Bàn 14', 'http://example.com/qr4.png', 8, 'trong', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(15, 'Bàn 15', 'http://example.com/qr5.png', 2, 'da_dat', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(16, 'Bàn 16', 'http://example.com/qr6.png', 4, 'trong', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(17, 'Bàn 17', 'http://example.com/qr7.png', 6, 'trong', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(18, 'Bàn 18', 'http://example.com/qr8.png', 4, 'da_dat', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(19, 'Bàn 19', 'http://example.com/qr9.png', 8, 'trong', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(20, 'Bàn 20', 'http://example.com/qr10.png', 2, 'da_dat', '2025-07-12', '2025-07-12', 1, '2025-07-12 03:34:56', '2025-07-12 03:34:56', 1),
(21, 'Bàn 21', 'http://example.com/qr21.png', 10, 'Trống', '2025-07-21', '2025-07-21', 1, '2025-07-21 08:56:23', '2025-07-21 08:56:52', 0),
(39, 'Bàn Vip 1', 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754503376/qrcodes/ban_39.svg', 12, 'trong', '2025-08-06', '2025-08-06', 1, '2025-08-06 11:02:54', '2025-08-06 11:03:06', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chi_tiet_don_hang`
--

CREATE TABLE `chi_tiet_don_hang` (
  `id_chi_tiet_don` bigint(20) UNSIGNED NOT NULL,
  `id_don_hang` bigint(20) UNSIGNED NOT NULL,
  `id_mon_an` bigint(20) UNSIGNED NOT NULL,
  `so_luong` int(10) UNSIGNED NOT NULL,
  `gia` decimal(10,0) NOT NULL,
  `ghi_chu` varchar(255) DEFAULT NULL,
  `trang_thai_che_bien` varchar(50) DEFAULT NULL,
  `thoi_gian_phuc_vu` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `chi_tiet_don_hang`
--

INSERT INTO `chi_tiet_don_hang` (`id_chi_tiet_don`, `id_don_hang`, `id_mon_an`, `so_luong`, `gia`, `ghi_chu`, `trang_thai_che_bien`, `thoi_gian_phuc_vu`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 2, 45000, 'Ít hành', '', '2025-07-12 12:30:00', '2025-07-12 09:22:25', '2025-07-12 09:22:25'),
(2, 2, 3, 1, 40000, NULL, '', NULL, '2025-07-12 09:22:25', '2025-07-12 09:22:25'),
(3, 3, 5, 1, 180000, 'Thêm cay', '', '2025-07-12 13:00:00', '2025-07-12 09:22:25', '2025-07-12 09:22:25'),
(4, 4, 2, 3, 25000, 'Không nước mắm', '', NULL, '2025-07-12 09:22:25', '2025-07-12 09:22:25'),
(27, 37, 10, 3, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 08:42:14', '2025-08-04 08:42:14'),
(28, 37, 10, 3, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 08:42:14', '2025-08-04 08:42:14'),
(29, 37, 8, 1, 50000, NULL, 'Đang chế biến', NULL, '2025-08-04 08:42:14', '2025-08-04 08:42:14'),
(30, 38, 10, 1, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 08:55:47', '2025-08-04 08:55:47'),
(31, 39, 12, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-04 20:10:45', '2025-08-04 20:10:45'),
(32, 40, 10, 1, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 20:21:21', '2025-08-04 20:21:21'),
(33, 40, 10, 2, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 20:21:21', '2025-08-04 20:21:21'),
(34, 40, 10, 1, 28000, NULL, 'Đang chế biến', NULL, '2025-08-04 20:21:21', '2025-08-04 20:21:21'),
(35, 41, 16, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-17 22:31:34', '2025-08-17 22:31:34'),
(36, 41, 6, 1, 40000, NULL, 'Đang chế biến', NULL, '2025-08-17 22:31:34', '2025-08-17 22:31:34'),
(37, 41, 5, 1, 180000, NULL, 'Đang chế biến', NULL, '2025-08-17 22:31:34', '2025-08-17 22:31:34'),
(38, 42, 16, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:24:48', '2025-08-18 02:24:48'),
(39, 42, 11, 1, 99000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:24:48', '2025-08-18 02:24:48'),
(40, 42, 7, 1, 45000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:24:48', '2025-08-18 02:24:48'),
(41, 43, 16, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:39:29', '2025-08-18 02:39:29'),
(42, 43, 12, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:39:29', '2025-08-18 02:39:29'),
(43, 43, 10, 1, 28000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:39:29', '2025-08-18 02:39:29'),
(44, 44, 10, 2, 28000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:40:08', '2025-08-18 02:40:08'),
(45, 44, 8, 1, 50000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:40:08', '2025-08-18 02:40:08'),
(46, 44, 5, 1, 180000, NULL, 'Đang chế biến', NULL, '2025-08-18 02:40:08', '2025-08-18 02:40:08'),
(47, 45, 16, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:00', '2025-08-18 03:23:00'),
(48, 45, 12, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:00', '2025-08-18 03:23:00'),
(49, 45, 11, 1, 99000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:00', '2025-08-18 03:23:00'),
(50, 46, 12, 1, 69000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:37', '2025-08-18 03:23:37'),
(51, 46, 7, 1, 45000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:37', '2025-08-18 03:23:37'),
(52, 46, 5, 1, 180000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:23:37', '2025-08-18 03:23:37'),
(53, 47, 10, 1, 28000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:24:10', '2025-08-18 03:24:10'),
(54, 47, 6, 4, 40000, NULL, 'Đang chế biến', NULL, '2025-08-18 03:24:10', '2025-08-18 03:24:10');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cua_hang`
--

CREATE TABLE `cua_hang` (
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `ten_cua_hang` varchar(255) NOT NULL,
  `dia_chi` varchar(255) NOT NULL,
  `hinh_dai_dien` varchar(255) DEFAULT NULL,
  `mo_ta` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `cua_hang`
--

INSERT INTO `cua_hang` (`id_cua_hang`, `ten_cua_hang`, `dia_chi`, `hinh_dai_dien`, `mo_ta`, `created_at`, `updated_at`) VALUES
(1, 'Cửa hàng A', '123 Đường A, Quận 1', NULL, 'Cửa hàng chuyên bán sản phẩm công nghệ', '2025-07-12 03:28:45', '2025-07-12 03:28:45'),
(2, 'Cửa hàng B', '456 Đường B, Quận 2', NULL, 'Cửa hàng chuyên bán đồ gia dụng', '2025-07-12 03:28:45', '2025-07-12 03:28:45'),
(3, 'Cửa hàng C', '789 Đường C, Quận 3', NULL, 'Cửa hàng chuyên bán thời trang', '2025-07-12 03:28:45', '2025-07-12 03:28:45');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `danh_muc`
--

CREATE TABLE `danh_muc` (
  `id_danh_muc` bigint(20) UNSIGNED NOT NULL,
  `ten_danh_muc` varchar(255) NOT NULL,
  `mo_ta` varchar(255) DEFAULT NULL,
  `ngay_tao` date NOT NULL,
  `ngay_cap_nhat` date NOT NULL,
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `hienthi` tinyint(4) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `danh_muc`
--

INSERT INTO `danh_muc` (`id_danh_muc`, `ten_danh_muc`, `mo_ta`, `ngay_tao`, `ngay_cap_nhat`, `id_cua_hang`, `created_at`, `updated_at`, `hienthi`) VALUES
(1, 'Đồ uống', 'Các loại nước giải khát', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(2, 'Món khai vị', 'Các món ăn nhẹ trước bữa chính', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(3, 'Món chính', 'Các món ăn chính trong bữa ăn', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(4, 'Tráng miệng', 'Các món ngọt sau bữa ăn', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(5, 'Combo tiết kiệm', 'Combo các món ăn kèm giảm giá', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(6, 'Đồ chay', 'Thức ăn chay cho người ăn kiêng', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(7, 'Món nướng', 'Thức ăn được nướng trên than hoặc lò', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(8, 'Món chiên', 'Thức ăn được chiên ngập dầu', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(9, 'Món hấp', 'Các món hấp giữ được vị tươi ngon', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(10, 'Món ăn đặc biệt', 'Món ăn độc quyền của nhà hàng', '2025-07-12', '2025-07-12', 1, '2025-07-12 09:18:57', '2025-07-12 09:18:57', 1),
(11, 'Món thêm', 'Các món ăn kèm hoặc tuỳ chọn thêm cho món chính', '2025-07-18', '2025-07-18', 1, '2025-07-18 06:00:00', '2025-07-18 06:00:00', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `don_hang`
--

CREATE TABLE `don_hang` (
  `id_don_hang` bigint(20) UNSIGNED NOT NULL,
  `id_ban_an` bigint(20) UNSIGNED NOT NULL,
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `tong_tien` decimal(10,2) NOT NULL DEFAULT 0.00,
  `phi_dich_vu` decimal(10,2) NOT NULL DEFAULT 0.00,
  `vat` decimal(10,2) NOT NULL DEFAULT 0.00,
  `trang_thai_don_hang` enum('Đang chế biến','Chờ xác nhận','Đang xử lý','Hoàn thành','Đã hủy') NOT NULL DEFAULT 'Chờ xác nhận',
  `trang_thai_thanh_toan` enum('Chưa thanh toán','Đã thanh toán','Đã hoàn tiền') NOT NULL DEFAULT 'Chưa thanh toán',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `tien_thua` decimal(10,2) DEFAULT 0.00,
  `so_tien_nhan` decimal(15,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `don_hang`
--

INSERT INTO `don_hang` (`id_don_hang`, `id_ban_an`, `id_cua_hang`, `tong_tien`, `phi_dich_vu`, `vat`, `trang_thai_don_hang`, `trang_thai_thanh_toan`, `created_at`, `updated_at`, `tien_thua`, `so_tien_nhan`) VALUES
(1, 1, 1, 250000.00, 10000.00, 25000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(2, 2, 1, 180000.00, 8000.00, 18000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(3, 3, 1, 320000.00, 12000.00, 32000.00, '', 'Đã thanh toán', '2025-07-12 09:22:25', '2025-08-04 08:47:56', 0.00, NULL),
(4, 4, 1, 150000.00, 5000.00, 15000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(6, 1, 1, 275000.00, 11000.00, 27500.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(7, 2, 1, 160000.00, 6000.00, 16000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(8, 3, 1, 300000.00, 10000.00, 30000.00, '', 'Đã thanh toán', '2025-07-12 09:22:25', '2025-08-04 08:47:56', 0.00, NULL),
(9, 4, 1, 220000.00, 9000.00, 22000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(11, 1, 1, 285000.00, 10000.00, 28500.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(12, 2, 1, 170000.00, 6000.00, 17000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(13, 3, 1, 310000.00, 11000.00, 31000.00, '', 'Đã thanh toán', '2025-07-12 09:22:25', '2025-08-04 08:47:56', 0.00, NULL),
(14, 4, 1, 230000.00, 8000.00, 23000.00, '', '', '2025-07-12 09:22:25', '2025-07-12 09:22:25', 0.00, NULL),
(37, 3, 1, 248000.00, 0.00, 0.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-04 08:42:14', '2025-08-18 03:45:33', 52000.00, 300000.00),
(38, 3, 1, 28000.00, 0.00, 0.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-04 08:55:47', '2025-08-04 08:59:39', 0.00, NULL),
(39, 3, 1, 69000.00, 0.00, 0.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-04 20:10:45', '2025-08-04 20:11:23', 0.00, NULL),
(40, 3, 1, 144000.00, 0.00, 0.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-04 20:21:21', '2025-08-04 20:21:48', 0.00, NULL),
(41, 11, 1, 333795.00, 14450.00, 30345.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-17 22:31:34', '2025-08-18 03:48:29', 21410.00, 400000.00),
(42, 6, 1, 246000.00, 10650.00, 22365.00, 'Đang chế biến', 'Chưa thanh toán', '2025-08-18 02:24:48', '2025-08-18 02:25:39', 0.00, NULL),
(43, 5, 1, 191730.00, 8300.00, 17430.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-18 02:39:29', '2025-08-18 03:02:04', 270.00, 200000.00),
(44, 7, 1, 330330.00, 14300.00, 30030.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-18 02:40:08', '2025-08-18 03:38:35', 25340.00, 400000.00),
(45, 11, 1, 273735.00, 11850.00, 24885.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-18 03:23:00', '2025-08-18 03:32:19', 26265.00, 300000.00),
(46, 8, 1, 339570.00, 14700.00, 30870.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-18 03:23:37', '2025-08-18 03:41:25', 14860.00, 400000.00),
(47, 7, 1, 217140.00, 9400.00, 19740.00, 'Đang chế biến', 'Đã thanh toán', '2025-08-18 03:24:10', '2025-08-18 03:46:52', 53720.00, 300000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_07_09_091057_create_cua_hang_table', 1),
(5, '2025_07_10_090827_create_danh_muc_table', 1),
(6, '2025_07_10_090827_create_mon_an_table', 1),
(7, '2025_07_10_091118_create_ban_an_table', 1),
(8, '2025_07_10_091136_create_don_hang_table', 1),
(9, '2025_07_10_091153_create_chi_tiet_don_hang_table', 1),
(10, '2025_07_10_091204_create_thanh_toan_table', 1),
(11, '2025_07_10_091215_create_vai_tro_table', 1),
(12, '2025_07_10_091237_create_tai_khoan_table', 1),
(13, '2025_07_10_091250_create_nhat_ky_hoat_dong_table', 1),
(14, '2025_07_10_091310_create_tuy_chon_mon_table', 1),
(15, '2025_07_10_091326_create_tuychinh_chitietdon_table', 1),
(16, '2025_01_20_000000_create_tien_thoi_nho_table', 2);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `mon_an`
--

CREATE TABLE `mon_an` (
  `id_mon_an` bigint(20) UNSIGNED NOT NULL,
  `id_danh_muc` bigint(20) UNSIGNED NOT NULL,
  `ten_mon_an` varchar(255) NOT NULL,
  `mo_ta` varchar(255) DEFAULT NULL,
  `gia` decimal(10,0) NOT NULL,
  `url_hinh` varchar(255) DEFAULT NULL,
  `kha_dung` tinyint(1) NOT NULL,
  `ngay_tao` date NOT NULL,
  `ngay_cap_nhat` date NOT NULL,
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `hienthi` tinyint(4) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `mon_an`
--

INSERT INTO `mon_an` (`id_mon_an`, `id_danh_muc`, `ten_mon_an`, `mo_ta`, `gia`, `url_hinh`, `kha_dung`, `ngay_tao`, `ngay_cap_nhat`, `id_cua_hang`, `created_at`, `updated_at`, `hienthi`) VALUES
(1, 1, 'Phở bò đặc biệt', 'Phở bò tái chín đặc biệt với nước dùng đậm đà', 45000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754236971/qgqk832jmaqmgqnqzjl4.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(2, 1, 'Gỏi cuốn tôm thịt', 'Gỏi cuốn tươi ngon, ăn kèm nước mắm chua ngọt', 25000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237011/vyn40muhqhsgnek7v71b.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(3, 3, 'Cơm tấm sườn trứng', 'Cơm tấm kèm sườn nướng và trứng ốp la', 40000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237045/lt8ypyyextfnjuhpwxxl.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(4, 4, 'Bánh xèo miền Tây', 'Bánh xèo giòn rụm nhân tôm thịt, ăn kèm rau sống', 30000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237078/rrdcohqwdmna4g53rlex.jpg', 0, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(5, 5, 'Lẩu thái hải sản', 'Lẩu thái chua cay với hải sản tươi ngon', 180000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237100/zyazbudfviyt6mn7fqxp.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(6, 6, 'Bún bò Huế', 'Món bún đậm đà hương vị miền Trung', 40000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237141/gvsl14vjkdprcca5tx9v.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(7, 7, 'Mì xào hải sản', 'Mì xào dai ngon với mực, tôm và rau củ', 45000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237164/qt3b4sjgn1yvdsrpegvr.jpg', 1, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(8, 8, 'Gà rán sốt cay', 'Gà rán Hàn Quốc giòn rụm sốt cay', 50000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237190/sjjycl00oinyr4swnduo.jpg', 1, '2025-07-12', '2025-07-29', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(9, 9, 'Salad trộn dầu giấm', 'Salad rau tươi với nước sốt dầu giấm thanh mát', 32000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237208/op9xcq1kaefj78avbngr.jpg', 0, '2025-07-12', '2025-07-12', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(10, 10, 'Súp cua trứng gà siêu cay', 'Súp nóng hổi với thịt cua và trứng gà', 28000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754237230/y8sk5r07f0qdagz7vgwc.jpg', 1, '2025-07-12', '2025-08-04', 1, '2025-07-12 09:21:09', '2025-07-12 09:21:09', 1),
(11, 10, 'Mực khìa', 'Món ăn siêu cay', 99000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754363216/grxpcp6xjqoguxtvtjst.jpg', 1, '2025-08-04', '2025-08-05', 1, NULL, NULL, 1),
(12, 3, 'Tôm chiên xù', 'Tôm lăn  bột chiên', 69000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754363331/l3uwu2tydaouun0j541g.jpg', 1, '2025-08-05', '2025-08-05', 1, NULL, NULL, 1),
(16, 3, 'Cơm chiên cá mặn', 'Cơm chiên với cá mặn', 69000, 'https://res.cloudinary.com/dsmvblqng/image/upload/v1754502835/mon-an/com-chien-ca-man-1754502832.jpg', 1, '2025-08-06', '2025-08-06', 1, NULL, NULL, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nhat_ky_hoat_dong`
--

CREATE TABLE `nhat_ky_hoat_dong` (
  `id_nhat_ky` bigint(20) UNSIGNED NOT NULL,
  `id_tai_khoan` bigint(20) UNSIGNED NOT NULL,
  `hanh_dong` varchar(255) NOT NULL,
  `chi_tiet` varchar(255) NOT NULL,
  `ngay_tao` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nhat_ky_hoat_dong`
--

INSERT INTO `nhat_ky_hoat_dong` (`id_nhat_ky`, `id_tai_khoan`, `hanh_dong`, `chi_tiet`, `ngay_tao`, `created_at`, `updated_at`) VALUES
(1, 1, 'Đăng nhập', 'Người dùng đăng nhập vào hệ thống', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(2, 2, 'Tạo đơn hàng', 'Người dùng tạo đơn hàng cho bàn số 4', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(3, 3, 'Chỉnh sửa món ăn', 'Người dùng cập nhật giá món “Phở bò đặc biệt”', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(4, 4, 'Xóa đơn hàng', 'Người dùng đã hủy đơn hàng #1024', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(5, 5, 'Đăng xuất', 'Người dùng đăng xuất khỏi hệ thống', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(6, 6, 'In hóa đơn', 'Người dùng in hóa đơn cho đơn hàng #2045', '2020-01-01', '2020-01-01 02:25:56', '2020-01-01 02:25:56'),
(7, 7, 'Đổi mật khẩu', 'Người dùng thay đổi mật khẩu cá nhân', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(8, 8, 'Tạo món ăn mới', 'Người dùng thêm món “Bánh tráng trộn”', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(9, 9, 'Cập nhật trạng thái bàn', 'Người dùng chuyển bàn số 3 sang trạng thái bận', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(10, 10, 'Thêm nhân viên', 'Người dùng thêm tài khoản mới cho nhân viên Thu Ngân', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(11, 1, 'Tạo danh mục', 'Người dùng tạo danh mục “Món lẩu”', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(12, 2, 'Xóa tài khoản', 'Người dùng xóa tài khoản id=9', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(13, 3, 'Khôi phục mật khẩu', 'Người dùng thực hiện reset mật khẩu', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(14, 4, 'Xem nhật ký', 'Người dùng xem lịch sử hoạt động của hệ thống', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(15, 5, 'Cập nhật thông tin cá nhân', 'Người dùng sửa thông tin email', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(16, 6, 'Thanh toán đơn hàng', 'Người dùng xác nhận thanh toán đơn hàng #1088', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(17, 7, 'Tạo voucher', 'Người dùng thêm voucher giảm 20%', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(18, 8, 'Tắt bàn ăn', 'Người dùng đặt bàn số 6 về trạng thái trống', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(19, 9, 'Thay đổi vai trò', 'Người dùng cập nhật vai trò từ Nhân Viên thành Quản Lý', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56'),
(20, 10, 'Tạo nhật ký test', 'Bản ghi test nhật ký hoạt động', '2025-07-12', '2025-07-12 02:25:56', '2025-07-12 02:25:56');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(37, 'App\\Models\\User', 1, 'Nguyễn Văn A', '7a40316a4a0801be62f7e388af77804b51c60671c9dd13f1bcaae6c1cb75de9f', '[\"*\"]', NULL, NULL, '2025-08-04 20:16:08', '2025-08-04 20:16:08'),
(43, 'App\\Models\\User', 3, 'Lê Văn C', 'b2abeb30eb231afe889476f21f7dfe9357b0f89c3d3ca5ce67e53ff3d125359e', '[\"*\"]', '2025-08-06 11:04:08', NULL, '2025-08-06 09:19:59', '2025-08-06 11:04:08');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('CN8MKXlvnrnejrkWzqTlTBM8wuOocyXFKf6tCdqP', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiV0oxUWxsbnZoNDVQeWRlN21WS0ZBVE42OW5pTDBTWXZKVzkwRGJqTiI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1754289235),
('CYArhmAoNviNAEEubXjoylIcRsXW52wyzY2KwNSf', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiVlRORlg1czRJOXZsempnNDVZSkhFNEVXQXdWa2E1V3pKYjRsTDgzQSI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1754235446),
('iP2umeaRcKyQVMZUPXjpQTcFbDuqzyUVyP3K7yE2', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiU3Z4a0N1dGdNaFNteDQzMGQ1S3l0bTBRbG1DMFRFNGFINkJYcVdyVyI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6Mjg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC91cGxvYWQiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19', 1754237230),
('lRHv6uGJ17SaVh5q2L8xqTZFDKTUJaisCxp6xr9u', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZFRRamp4NXFMcTh0cGhJQnpYOG96YWFDbE5YVGFmM1p5TlVhYzNxVCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1754330180),
('xBXU69NU6EueykJ36iJrMSURiQMq2017KICRwLHo', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiZE9FWm9wZTVCandRSjRiMndOWHpIV3V0UTN4UzluRWlmckEwTVdTTiI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=', 1754361704),
('xJnaji8APyMbxw5H0hZkCjiW5EhJLCOGO46EqJHH', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiTjZ4TWsxV3ZFbXR5RGpyVndqOVgyQk9ZV1pnajBVeXcxd2p5V3R5NyI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6Mjg6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9xcmNvZGUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19', 1754291874);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `tai_khoan`
--

CREATE TABLE `tai_khoan` (
  `id_tai_khoan` bigint(20) UNSIGNED NOT NULL,
  `ho_ten` varchar(255) NOT NULL,
  `sdt` varchar(10) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `mat_khau` varchar(255) NOT NULL,
  `id_cua_hang` bigint(20) UNSIGNED NOT NULL,
  `id_vai_tro` bigint(20) UNSIGNED NOT NULL,
  `hien_thi` tinyint(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `tai_khoan`
--

INSERT INTO `tai_khoan` (`id_tai_khoan`, `ho_ten`, `sdt`, `email`, `mat_khau`, `id_cua_hang`, `id_vai_tro`, `hien_thi`, `created_at`, `updated_at`) VALUES
(1, 'Nguyễn Văn A', '0901234561', 'a@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 1, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(2, 'Trần Thị B', '0901234562', 'b@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 2, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(3, 'Lê Văn C', '0901234563', 'c@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 3, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(4, 'Phạm Thị D', '0901234564', 'd@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 1, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(5, 'Hoàng Văn E', '0901234565', 'e@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 2, 0, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(6, 'Đỗ Thị F', '0901234566', 'f@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 3, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(7, 'Ngô Văn G', '0901234567', 'g@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 1, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(8, 'Võ Thị H', '0901234568', 'h@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 2, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(9, 'Bùi Văn I', '0901234569', 'i@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 3, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(10, 'Đặng Thị K', '0901234570', 'k@example.com', '$2y$12$Mdif/q2lEswOLaVHaUbC3uQD2udh9aUrL/YtAGqy0CmyTrFhS/BOu', 1, 1, 1, '2025-07-12 02:24:27', '2025-07-12 02:24:27'),
(11, 'Nguyễn Văn 11', '0312658749', 'van11@gmail.com', '$2y$12$BmqCaVVK13g3g0Usu3c29.CA2e95M6rZIDfZXu9nqM/1JXNTjOEma', 1, 2, 1, '2025-08-04 09:30:56', '2025-08-04 09:30:56');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `thanh_toan`
--

CREATE TABLE `thanh_toan` (
  `id_thanh_toan` bigint(20) UNSIGNED NOT NULL,
  `id_don_hang` bigint(20) UNSIGNED NOT NULL,
  `so_tien` decimal(10,0) NOT NULL,
  `phuong_thuc_thanh_toan` varchar(255) NOT NULL,
  `url_ma_qr` varchar(255) NOT NULL,
  `ngay_tao` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `tuychinh_chitietdon`
--

CREATE TABLE `tuychinh_chitietdon` (
  `id_tuychon_chitietdon` bigint(20) UNSIGNED NOT NULL,
  `id_chi_tiet_don` bigint(20) UNSIGNED NOT NULL,
  `id_tuy_chon` bigint(20) UNSIGNED NOT NULL,
  `so_luong` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `tuy_chon_mon`
--

CREATE TABLE `tuy_chon_mon` (
  `id_tuy_chon` bigint(20) UNSIGNED NOT NULL,
  `id_mon_an` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `id_danh_muc` int(11) NOT NULL DEFAULT 11,
  `ten_tuy_chon` varchar(255) NOT NULL DEFAULT '',
  `gia_tuy_chon` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `tuy_chon_mon`
--

INSERT INTO `tuy_chon_mon` (`id_tuy_chon`, `id_mon_an`, `created_at`, `updated_at`, `id_danh_muc`, `ten_tuy_chon`, `gia_tuy_chon`) VALUES
(1, 1, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Hành ngò', 2000),
(2, 1, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Chanh ớt', 1000),
(3, 1, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Bò viên', 10000),
(4, 1, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Trứng non', 8000),
(5, 1, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Bánh phở thêm', 5000),
(6, 2, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Bún thêm', 3000),
(7, 2, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Rau sống', 2000),
(8, 2, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Nước mắm chua ngọt', 1000),
(9, 2, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Chả lụa', 7000),
(10, 2, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Đậu phộng rang', 2000),
(11, 3, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Trứng chiên', 5000),
(12, 3, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Cà chua', 2000),
(13, 3, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Dưa leo', 2000),
(14, 3, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Cơm thêm', 4000),
(15, 3, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Tóp mỡ', 3000),
(16, 4, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Giá sống', 1000),
(17, 4, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Tôm thêm', 10000),
(18, 4, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Thịt thêm', 8000),
(19, 4, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Rau sống', 2000),
(20, 4, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Nước mắm chua ngọt', 1000),
(21, 5, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Tôm', 15000),
(22, 5, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Mực', 12000),
(23, 5, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Nấm kim châm', 10000),
(24, 5, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Mì gói', 5000),
(25, 5, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Rau muống', 3000),
(26, 6, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Chả Huế', 6000),
(27, 6, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Hành lá', 2000),
(28, 6, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Giò heo', 12000),
(29, 6, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Rau sống', 2000),
(30, 6, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Ớt sa tế', 1000),
(31, 7, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Mực thêm', 10000),
(32, 7, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Tôm thêm', 10000),
(33, 7, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Ớt chuông', 3000),
(34, 7, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Trứng gà', 5000),
(35, 7, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Hành tây', 2000),
(36, 8, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Khoai tây chiên', 8000),
(37, 8, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Kim chi', 5000),
(38, 8, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Cơm trắng', 5000),
(39, 8, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Salad bắp cải', 4000),
(40, 8, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Sốt cay thêm', 2000),
(41, 9, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Trứng luộc', 4000),
(42, 9, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Phô mai', 7000),
(43, 9, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Sốt mè rang', 3000),
(44, 9, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Bơ', 5000),
(45, 9, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Hạt chia', 6000),
(46, 10, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Thịt cua thêm', 15000),
(47, 10, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Trứng bắc thảo', 8000),
(48, 10, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Ngò rí', 2000),
(49, 10, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Bánh mì giòn', 3000),
(50, 10, '2025-07-18 06:48:44', '2025-07-18 06:48:44', 11, 'Tiêu', 1000);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Test User', 'test@example.com', '2025-07-11 20:24:53', '$2y$12$gsyo.lPRCUTNmk9W1V02He8AL86MjScBftTPRCJclvNGA/ZpxhDcu', 'Vddew1alxO', '2025-07-11 20:24:54', '2025-07-11 20:24:54');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `vai_tro`
--

CREATE TABLE `vai_tro` (
  `id_vai_tro` bigint(20) UNSIGNED NOT NULL,
  `ten_vai_tro` varchar(255) NOT NULL,
  `ghi_chu` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `vai_tro`
--

INSERT INTO `vai_tro` (`id_vai_tro`, `ten_vai_tro`, `ghi_chu`, `created_at`, `updated_at`) VALUES
(1, 'Nhân Viên', 'Thực hiện các tác vụ phục vụ, nhận order', '2025-07-12 09:23:39', '2025-07-12 09:23:39'),
(2, 'Quản Lý', 'Quản lý nhà hàng, phân quyền, theo dõi hoạt động', '2025-07-12 09:23:39', '2025-07-12 09:23:39'),
(3, 'Thu Ngân', 'Xử lý thanh toán, in hóa đơn, hoàn tiền', '2025-07-12 09:23:39', '2025-07-12 09:23:39');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `ban_an`
--
ALTER TABLE `ban_an`
  ADD PRIMARY KEY (`id_ban_an`),
  ADD KEY `ban_an_id_cua_hang_foreign` (`id_cua_hang`);

--
-- Chỉ mục cho bảng `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Chỉ mục cho bảng `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  ADD PRIMARY KEY (`id_chi_tiet_don`),
  ADD KEY `chi_tiet_don_hang_id_don_hang_foreign` (`id_don_hang`),
  ADD KEY `chi_tiet_don_hang_id_mon_an_foreign` (`id_mon_an`);

--
-- Chỉ mục cho bảng `cua_hang`
--
ALTER TABLE `cua_hang`
  ADD PRIMARY KEY (`id_cua_hang`);

--
-- Chỉ mục cho bảng `danh_muc`
--
ALTER TABLE `danh_muc`
  ADD PRIMARY KEY (`id_danh_muc`),
  ADD KEY `danh_muc_id_cua_hang_foreign` (`id_cua_hang`);

--
-- Chỉ mục cho bảng `don_hang`
--
ALTER TABLE `don_hang`
  ADD PRIMARY KEY (`id_don_hang`),
  ADD KEY `don_hang_id_ban_an_foreign` (`id_ban_an`),
  ADD KEY `don_hang_id_cua_hang_foreign` (`id_cua_hang`);

--
-- Chỉ mục cho bảng `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Chỉ mục cho bảng `mon_an`
--
ALTER TABLE `mon_an`
  ADD PRIMARY KEY (`id_mon_an`),
  ADD KEY `mon_an_id_danh_muc_foreign` (`id_danh_muc`),
  ADD KEY `mon_an_id_cua_hang_foreign` (`id_cua_hang`);

--
-- Chỉ mục cho bảng `nhat_ky_hoat_dong`
--
ALTER TABLE `nhat_ky_hoat_dong`
  ADD PRIMARY KEY (`id_nhat_ky`),
  ADD KEY `nhat_ky_hoat_dong_id_tai_khoan_foreign` (`id_tai_khoan`);

--
-- Chỉ mục cho bảng `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Chỉ mục cho bảng `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Chỉ mục cho bảng `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Chỉ mục cho bảng `tai_khoan`
--
ALTER TABLE `tai_khoan`
  ADD PRIMARY KEY (`id_tai_khoan`),
  ADD UNIQUE KEY `sdt` (`sdt`),
  ADD KEY `tai_khoan_id_cua_hang_foreign` (`id_cua_hang`),
  ADD KEY `tai_khoan_id_vai_tro_foreign` (`id_vai_tro`);

--
-- Chỉ mục cho bảng `thanh_toan`
--
ALTER TABLE `thanh_toan`
  ADD PRIMARY KEY (`id_thanh_toan`),
  ADD KEY `thanh_toan_id_don_hang_foreign` (`id_don_hang`);

--
-- Chỉ mục cho bảng `tuychinh_chitietdon`
--
ALTER TABLE `tuychinh_chitietdon`
  ADD PRIMARY KEY (`id_tuychon_chitietdon`),
  ADD KEY `tuychinh_chitietdon_id_chi_tiet_don_foreign` (`id_chi_tiet_don`),
  ADD KEY `tuychinh_chitietdon_id_tuy_chon_foreign` (`id_tuy_chon`);

--
-- Chỉ mục cho bảng `tuy_chon_mon`
--
ALTER TABLE `tuy_chon_mon`
  ADD PRIMARY KEY (`id_tuy_chon`),
  ADD KEY `tuy_chon_mon_id_mon_an_foreign` (`id_mon_an`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Chỉ mục cho bảng `vai_tro`
--
ALTER TABLE `vai_tro`
  ADD PRIMARY KEY (`id_vai_tro`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `ban_an`
--
ALTER TABLE `ban_an`
  MODIFY `id_ban_an` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT cho bảng `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  MODIFY `id_chi_tiet_don` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT cho bảng `cua_hang`
--
ALTER TABLE `cua_hang`
  MODIFY `id_cua_hang` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `danh_muc`
--
ALTER TABLE `danh_muc`
  MODIFY `id_danh_muc` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT cho bảng `don_hang`
--
ALTER TABLE `don_hang`
  MODIFY `id_don_hang` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT cho bảng `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT cho bảng `mon_an`
--
ALTER TABLE `mon_an`
  MODIFY `id_mon_an` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT cho bảng `nhat_ky_hoat_dong`
--
ALTER TABLE `nhat_ky_hoat_dong`
  MODIFY `id_nhat_ky` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT cho bảng `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT cho bảng `tai_khoan`
--
ALTER TABLE `tai_khoan`
  MODIFY `id_tai_khoan` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT cho bảng `thanh_toan`
--
ALTER TABLE `thanh_toan`
  MODIFY `id_thanh_toan` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `tuychinh_chitietdon`
--
ALTER TABLE `tuychinh_chitietdon`
  MODIFY `id_tuychon_chitietdon` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `tuy_chon_mon`
--
ALTER TABLE `tuy_chon_mon`
  MODIFY `id_tuy_chon` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `vai_tro`
--
ALTER TABLE `vai_tro`
  MODIFY `id_vai_tro` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `ban_an`
--
ALTER TABLE `ban_an`
  ADD CONSTRAINT `ban_an_id_cua_hang_foreign` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `chi_tiet_don_hang`
--
ALTER TABLE `chi_tiet_don_hang`
  ADD CONSTRAINT `chi_tiet_don_hang_id_don_hang_foreign` FOREIGN KEY (`id_don_hang`) REFERENCES `don_hang` (`id_don_hang`) ON DELETE CASCADE,
  ADD CONSTRAINT `chi_tiet_don_hang_id_mon_an_foreign` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `danh_muc`
--
ALTER TABLE `danh_muc`
  ADD CONSTRAINT `danh_muc_id_cua_hang_foreign` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `don_hang`
--
ALTER TABLE `don_hang`
  ADD CONSTRAINT `don_hang_id_ban_an_foreign` FOREIGN KEY (`id_ban_an`) REFERENCES `ban_an` (`id_ban_an`) ON DELETE CASCADE,
  ADD CONSTRAINT `don_hang_id_cua_hang_foreign` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `mon_an`
--
ALTER TABLE `mon_an`
  ADD CONSTRAINT `mon_an_id_cua_hang_foreign` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
  ADD CONSTRAINT `mon_an_id_danh_muc_foreign` FOREIGN KEY (`id_danh_muc`) REFERENCES `danh_muc` (`id_danh_muc`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `nhat_ky_hoat_dong`
--
ALTER TABLE `nhat_ky_hoat_dong`
  ADD CONSTRAINT `nhat_ky_hoat_dong_id_tai_khoan_foreign` FOREIGN KEY (`id_tai_khoan`) REFERENCES `tai_khoan` (`id_tai_khoan`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `tai_khoan`
--
ALTER TABLE `tai_khoan`
  ADD CONSTRAINT `tai_khoan_id_cua_hang_foreign` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
  ADD CONSTRAINT `tai_khoan_id_vai_tro_foreign` FOREIGN KEY (`id_vai_tro`) REFERENCES `vai_tro` (`id_vai_tro`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `thanh_toan`
--
ALTER TABLE `thanh_toan`
  ADD CONSTRAINT `thanh_toan_id_don_hang_foreign` FOREIGN KEY (`id_don_hang`) REFERENCES `don_hang` (`id_don_hang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `tuychinh_chitietdon`
--
ALTER TABLE `tuychinh_chitietdon`
  ADD CONSTRAINT `tuychinh_chitietdon_id_chi_tiet_don_foreign` FOREIGN KEY (`id_chi_tiet_don`) REFERENCES `chi_tiet_don_hang` (`id_chi_tiet_don`) ON DELETE CASCADE,
  ADD CONSTRAINT `tuychinh_chitietdon_id_tuy_chon_foreign` FOREIGN KEY (`id_tuy_chon`) REFERENCES `tuy_chon_mon` (`id_tuy_chon`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `tuy_chon_mon`
--
ALTER TABLE `tuy_chon_mon`
  ADD CONSTRAINT `tuy_chon_mon_id_mon_an_foreign` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
