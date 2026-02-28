<!DOCTYPE html>
<html>
<head>
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <style>
        .switch {
            position: relative;
            display: inline-block;
            width: 60px;
            height: 34px;
        }

        .switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }

        .slider {
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: #f44336; /* Màu đỏ khi tắt */
            transition: 0.4s;
            border-radius: 34px;
        }

        .slider:before {
            position: absolute;
            content: "";
            height: 26px;
            width: 26px;
            left: 4px;
            bottom: 4px;
            background-color: white;
            transition: 0.4s;
            border-radius: 50%;
        }

        input:checked + .slider {
            background-color: #4CAF50; /* Màu xanh khi bật */
        }

        input:focus + .slider {
            box-shadow: 0 0 1px #2196F3;
        }

        input:checked + .slider:before {
            transform: translateX(26px);
        }
    </style>
</head>
<body>
    <form id="FormTrangThai">
        <label class="switch">
            <input type="checkbox" id="khadung">
            <span class="slider"></span>
        </label>
    </form>
    <script>
        $(document).ready(function(){
            const khadung = $('#khadung');
            const idmonan = 2;
            khadung.on('change', function(){
                const status = this.checked ? 1:0;
                $.ajax({
                    url: "http://127.0.0.1:8000/api/mon-an/"+idmonan,
                    method: "PUT",
                    contentType: "application/json",
                    data: JSON.stringify({ kha_dung: status === 1 ? 1 : 0 }),
                    success: function(response) {
                        console.log('Success:', response);
                    },
                    error: function(xhr, status, error) {
                        console.error('Error:', error);
                    }
                });
            });
        });
    </script>
</body>
</html>