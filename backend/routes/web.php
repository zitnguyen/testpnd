<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Ctaikhoan;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\QrCodeController;

// Route::get('/qrcode', [QrCodeController::class, 'taoQRCode']);


Route::get('/upload', [UploadController::class, 'hienthiform']);
Route::post('/upload', [UploadController::class, 'taianh']);

Route::get('/', function () {
    return view('welcome');
});

// Route::get('/admin-page', function () {
//     return view('auth.admin');
// })->name('admin');

// Route::get('/staff-page', function () {
//     return view('auth.staff');
// })->name('staff');
// Route::get('/BtnTrangThai', function () {
//     return view('BtnTrangThai');
// });

// Qrcode
Route::get('/get-qrcode', [QrCodeController::class, 'taoQRCode']);

// Upload
Route::get('/get-upload-form', [UploadController::class, 'hienthiform']);
Route::post('/post-upload', [UploadController::class, 'taianh']);

// Admin
Route::get('/get-admin', function () {
    return view('auth.admin');
})->name('admin');

// Staff
Route::get('/get-staff', function () {
    return view('auth.staff');
})->name('staff');

// Trạng thái bàn
Route::get('/get-btn-trang-thai', function () {
    return view('BtnTrangThai');
});
