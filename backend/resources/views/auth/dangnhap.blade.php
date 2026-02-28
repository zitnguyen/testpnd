<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Đăng nhập</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <style>
        #LoadTrang { display: none; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); }
        #LoadTrang::after { content: 'Đang tải...'; color: white; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
    </style>
</head>
<body>
    
    <div class="container mt-5">
        <div class="row justify-content-center">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h3 class="text-center">Đăng nhập hệ thống</h3>
                    </div>
                    <div class="card-body">
                        
                        <div id="LoadTrang"></div>
                        <form id="FDangnhap">
                            @csrf
                            <div class="mb-3">
                                <label for="email" class="form-label">Email</label>
                                <input type="email" class="form-control" id="email" name="email" 
                                       value="{{ old('email') }}" required autofocus>
                            </div>
                            <div class="mb-3">
                                <label for="password" class="form-label">Mật khẩu</label>
                                <input type="password" class="form-control" id="password" name="password" required>
                            </div>
                            
                            <div class="mb-3 form-check">
                                <input type="checkbox" class="form-check-input" id="remember" name="remember">
                                <label class="form-check-label" for="remember">Ghi nhớ đăng nhập</label>
                            </div>
                            <div class="error text-danger mb-1" id="error-message"></div>
                            <button type="submit" class="btn btn-primary w-100">Đăng nhập</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(document).ready(function() {
            $('#FDangnhap').on('submit', function(e) {
                e.preventDefault();
                const email = $('#email').val();
                const password = $('#password').val();
                const csrfToken = $('input[name="_token"]').val();
                $('#LoadTrang').show();
                $('#FDangnhap button').text('Đang xử lý...').prop('disabled', true);
                $.ajax({
                    url: '{{ route("postdangnhap") }}',
                    method: 'POST',
                    data: { email, password, _token: csrfToken },
                    // headers: { 'Authorization': 'Bearer ' + token },
                    success: function(response) {
                        if (response.access_token) {
                            $('#error-message').html('');
                            localStorage.setItem('token', response.access_token);
                            localStorage.setItem('user', JSON.stringify(response.user));

                            const vaitro = response.user.id_vai_tro; //Lấy ra id vai trò để phân trang
                            $.ajax({
                                url: '{{ route("phanquyen") }}',
                                method: 'GET',
                                headers: {
                                    'Authorization': 'Bearer ' + localStorage.getItem('token')
                                },
                                success: function(response) {
                                    // console.log(response.message);
                                    // alert(response.message);
                                    if (vaitro == 1) {
                                        window.location.href = '{{ route("staff") }}'; // nhân viên
                                    } else if (vaitro == 2 || vaitro == 3) {
                                        window.location.href = '{{ route("admin") }}'; // admin
                                    } else {
                                        alert('Không xác định vai trò người dùng');
                                    }
                                    // window.location.href = '{{ route("admin") }}';
                                },
                                error: function(xhr) {
                                    $('#LoadTrang').hide();
                                    $('#FDangnhap button').text('Đăng nhập').prop('disabled', false);
                                    alert('Không có quyền truy cập: ' + (xhr.responseJSON?.message || 'Lỗi'));
                                }
                            });
                        }
                    },
                    error: function(xhr) {
                        $('#LoadTrang').hide();
                        $('#FDangnhap button').text('Đăng nhập').prop('disabled', false);
                        const errorMessage = xhr.responseJSON?.message || 'Đăng nhập thất bại';
                        $('#error-message').text(errorMessage).show();
                    }
                });
            });
        });

    </script>
</body>
</html>
