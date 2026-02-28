<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Cloudinary\Configuration\Configuration;
use Cloudinary\Api\Upload\UploadApi;

class UploadController extends Controller
{
    public function hienthiform()
    {
        return view('upload');
    }

    public function taianh(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:5120'
        ]);

        Configuration::instance([
            'cloud' => [
                'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                'api_key'    => env('CLOUDINARY_API_KEY'),
                'api_secret' => env('CLOUDINARY_API_SECRET'),
            ],
            'url' => [
                'secure' => true,
            ],
        ]);

        $uploadApi = new UploadApi();
        $uploaded = $uploadApi->upload($request->file('image')->getRealPath());

        $uploadedFileUrl = $uploaded['secure_url'] ?? null;

        return back()->with('success', 'Upload thành công!')->with('url', $uploadedFileUrl);
    }
}
