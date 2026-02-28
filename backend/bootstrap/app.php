<?php
use App\Http\Middleware\KiemTraPhanQuyen;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php', // Thêm dòng này để đăng ký routes/api.php
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        
    )

    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            "vaitro" => KiemTraPhanQuyen::class,
        ]);

    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();