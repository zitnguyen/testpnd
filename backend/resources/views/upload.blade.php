<!DOCTYPE html>
<html>
<head>
    <title>Upload Ảnh với Cloudinary</title>
</head>
<body>
    @if(session('success'))
        <p style="color: green;">{{ session('success') }}</p>
        <img src="{{ session('url') }}" alt="Uploaded Image" width="300">
    @endif

    <form method="POST" action="{{ route('upload.image') }}" enctype="multipart/form-data">
        @csrf
        <input type="file" name="image" required>
        <button type="submit">Upload nha</button>
    </form>
</body>
</html>
