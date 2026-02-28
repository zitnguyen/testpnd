-- ========================================
-- Tài khoản TEST cho đăng nhập
-- Mật khẩu đã được hash bằng bcrypt ($2y$12$...)
-- ========================================

-- Tài khoản 1: Admin/Quản lý (id_vai_tro = 1)
-- Email: admin@test.com
-- Password: admin123
-- Hash: $2y$12$/cbedsgKGNgSH2x9r5UWdeXuY/rmGQ0sFo.4HU1qb7Fg.ZByJ5KUC
INSERT INTO `tai_khoan` (
    `id_cua_hang`, 
    `id_vai_tro`, 
    `id_doanh_nghiep`, 
    `ho_ten`, 
    `sdt`, 
    `email`, 
    `mat_khau`, 
    `active`, 
    `created_at`, 
    `updated_at`
) VALUES (
    1,                          -- id_cua_hang
    1,                          -- id_vai_tro (Quản lý)
    1,                          -- id_doanh_nghiep
    'Admin Test',               -- ho_ten
    '0911111111',               -- sdt
    'admin@test.com',           -- email
    '$2y$12$/cbedsgKGNgSH2x9r5UWdeXuY/rmGQ0sFo.4HU1qb7Fg.ZByJ5KUC',  -- mat_khau (admin123)
    1,                          -- active
    NOW(),                      -- created_at
    NOW()                       -- updated_at
);

-- Tài khoản 2: Nhân viên phục vụ (id_vai_tro = 2)
-- Email: nhanvien@test.com
-- Password: 123456
-- Hash: $2y$12$tMJUQDzY7kd3a9wvJmIBzOJ6AF2k4Xeafkct66D9dZtdpjbLwXSPO
INSERT INTO `tai_khoan` (
    `id_cua_hang`, 
    `id_vai_tro`, 
    `id_doanh_nghiep`, 
    `ho_ten`, 
    `sdt`, 
    `email`, 
    `mat_khau`, 
    `active`, 
    `created_at`, 
    `updated_at`
) VALUES (
    1,                          -- id_cua_hang
    2,                          -- id_vai_tro (Nhân viên phục vụ)
    1,                          -- id_doanh_nghiep
    'Nhân Viên Test',           -- ho_ten
    '0922222222',               -- sdt
    'nhanvien@test.com',        -- email
    '$2y$12$tMJUQDzY7kd3a9wvJmIBzOJ6AF2k4Xeafkct66D9dZtdpjbLwXSPO',  -- mat_khau (123456)
    1,                          -- active
    NOW(),                      -- created_at
    NOW()                       -- updated_at
);

-- Tài khoản 3: Thu ngân (id_vai_tro = 3)
-- Email: thungan@test.com
-- Password: test123
-- Hash: $2y$12$LcWg9Q3dAon8TPrkV2qmROcExmba8cE/f4MVuJ0RohNRjur4puNLa
INSERT INTO `tai_khoan` (
    `id_cua_hang`, 
    `id_vai_tro`, 
    `id_doanh_nghiep`, 
    `ho_ten`, 
    `sdt`, 
    `email`, 
    `mat_khau`, 
    `active`, 
    `created_at`, 
    `updated_at`
) VALUES (
    1,                          -- id_cua_hang
    3,                          -- id_vai_tro (Thu ngân)
    1,                          -- id_doanh_nghiep
    'Thu Ngân Test',             -- ho_ten
    '0933333333',               -- sdt
    'thungan@test.com',         -- email
    '$2y$12$LcWg9Q3dAon8TPrkV2qmROcExmba8cE/f4MVuJ0RohNRjur4puNLa',  -- mat_khau (test123)
    1,                          -- active
    NOW(),                      -- created_at
    NOW()                       -- updated_at
);

-- ========================================
-- THÔNG TIN ĐĂNG NHẬP TEST:
-- ========================================
-- 1. Email: admin@test.com | Password: admin123 | Vai trò: Quản lý (id_vai_tro = 1)
-- 2. Email: nhanvien@test.com | Password: 123456 | Vai trò: Nhân viên phục vụ (id_vai_tro = 2)
-- 3. Email: thungan@test.com | Password: test123 | Vai trò: Thu ngân (id_vai_tro = 3)
--
-- Hoặc có thể đăng nhập bằng số điện thoại:
-- 1. SDT: 0911111111 | Password: admin123
-- 2. SDT: 0922222222 | Password: 123456
-- 3. SDT: 0933333333 | Password: test123
-- ========================================

