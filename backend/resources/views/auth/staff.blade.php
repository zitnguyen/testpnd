<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard</title>
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; background-color: #f0f2f5; }
        .dashboard { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        .logout-btn { padding: 10px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .logout-btn:hover { background: #c82333; }
    </style>
</head>
<body>
    <div class="dashboard">
        <h1>Trang nhân viên</h1>
        <h2>Chào mừng bạn, <span id="user-name"></span>!</h2>
        <p>Email: <span id="user-email"></span></p>
        <p>Số điện thoại: <span id="user-sdt"></span></p>
        <p>Cửa hàng ID: <span id="user-cuahang"></span></p>
        <p>Vai trò ID: <span id="user-vaitro"></span></p>
        <button class="logout-btn" onclick="logout()">Đăng xuất</button>
    </div>

    <script>
        
        $(document).ready(function() {
            // Lấy thông tin người dùng từ localStorage
            // console.log('Token stored:', localStorage.getItem('token'));
            const user = JSON.parse(localStorage.getItem('user'));
            

            if (user) {
                $('#user-name').text(user.ho_ten);
                $('#user-email').text(user.email);
                $('#user-sdt').text(user.sdt);
                $('#user-cuahang').text(user.id_cua_hang);
                $('#user-vaitro').text(user.id_vai_tro);
            } else {
                // Nếu không có thông tin người dùng, chuyển hướng về đăng nhập
                window.location.href = '{{ route("dangnhap") }}';
                // html("helo");
            }
        });

        function logout() {
            const token = localStorage.getItem('token');
            $.ajax({
                url: '{{ route("dangxuat") }}',
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + token,
                    'X-CSRF-TOKEN': '{{ csrf_token() }}'
                },
                success: function(response) {
                    // Xóa token và thông tin người dùng
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    // Chuyển hướng về trang đăng nhập
                    window.location.href = '{{ route("dangnhap") }}';
                },
                error: function(xhr) {
                    alert('Đăng xuất thất bại: ' + (xhr.responseJSON?.message || 'Lỗi không xác định'));
                }
            });
        }
    </script>
</body>
</html>