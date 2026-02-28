<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class QrCodeController extends Controller
{
 
    public function taoQRCode()
    {
        $data = 'http://localhost:5173/khachhang/mon-an?&page=1'; // gắn thêm số bàn

        $svg = QrCode::format('svg')
            ->size(300) // lớn hơn để in
            ->margin(2)
            ->errorCorrection('H')
            ->generate($data);

        return response($svg)->header('Content-Type', 'image/svg+xml');
    }

    /**
     * Tạo QR code thanh toán VietQR
     */
    public function taoQRCodeThanhToan(Request $request): JsonResponse
    {
        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'amount' => 'required|numeric|min:1000',
            'order_id' => 'required|string|max:50',
            'bank_id' => 'nullable|string|max:10',
            'account_no' => 'nullable|string|max:20',
            'account_name' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $bankId = $request->bank_id ?? env('VIETQR_BANK_ID', 'VCB');
            $accountNo = $request->account_no ?? env('VIETQR_ACCOUNT_NO', '0123456789');
            $accountName = $request->account_name ?? env('VIETQR_ACCOUNT_NAME', 'CONG TY ABC');
            $amount = $request->amount;
            $orderId = $request->order_id;
            $transferInfo = "DH{$orderId}";

            $baseUrl = "https://img.vietqr.io/image/{$bankId}-{$accountNo}-compact2.png";
            $params = http_build_query([
                'amount' => $amount,
                'addInfo' => $transferInfo,
                'acqId' => $bankId,
                'accountNo' => $accountNo,
                'accountName' => $accountName,
                'format' => 'compact2',
                'template' => 'compact2'
            ]);
            
            $qrUrl = "{$baseUrl}?{$params}";

            $qrData = "https://api.vietqr.io/image/{$bankId}-{$accountNo}?amount={$amount}&addInfo=" . urlencode($transferInfo);
            $svg = QrCode::format('svg')
                ->size(300)
                ->margin(2)
                ->errorCorrection('H')
                ->generate($qrData);

            Log::info('QR Code thanh toán được tạo', [
                'order_id' => $orderId,
                'amount' => $amount,
                'qr_url' => $qrUrl
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Tạo QR code thanh toán thành công',
                'data' => [
                    'qr_url' => $qrUrl,
                    'qr_svg' => $svg,
                    'bank_info' => [
                        'bank_id' => $bankId,
                        'account_no' => $accountNo,
                        'account_name' => $accountName
                    ],
                    'payment_info' => [
                        'amount' => $amount,
                        'order_id' => $orderId,
                        'transfer_info' => $transferInfo
                    ]
                ]
            ], 200);

        } catch (\Exception $e) {
            Log::error('Lỗi tạo QR code thanh toán: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Lỗi tạo QR code thanh toán: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy danh sách ngân hàng hỗ trợ VietQR
     */
    public function layDanhSachNganHang(): JsonResponse
    {
        $banks = [
            ['id' => 'VCB', 'name' => 'Vietcombank', 'logo' => 'vcb.png'],
            ['id' => 'TCB', 'name' => 'Techcombank', 'logo' => 'tcb.png'],
            ['id' => 'MB', 'name' => 'MB Bank', 'logo' => 'mb.png'],
            ['id' => 'VPB', 'name' => 'VPBank', 'logo' => 'vpb.png'],
            ['id' => 'ACB', 'name' => 'ACB', 'logo' => 'acb.png'],
            ['id' => 'BIDV', 'name' => 'BIDV', 'logo' => 'bidv.png'],
            ['id' => 'AGB', 'name' => 'Agribank', 'logo' => 'agb.png'],
            ['id' => 'SCB', 'name' => 'SCB', 'logo' => 'scb.png'],
            ['id' => 'TPB', 'name' => 'TPBank', 'logo' => 'tpb.png'],
            ['id' => 'MSB', 'name' => 'MSB', 'logo' => 'msb.png'],
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'Danh sách ngân hàng hỗ trợ VietQR',
            'data' => $banks
        ], 200);
    }
}
   