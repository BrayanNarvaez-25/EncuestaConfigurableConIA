<?php

namespace App\Http\Controllers;

use App\Http\Requests\InicioSesionRequest;
use App\Http\Resources\SesionResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class SesionController extends Controller
{
    public function iniciar(InicioSesionRequest $request): JsonResponse
    {
        $usuario = User::where('email', $request->string('correo')->lower()->value())->first();

        if (! $usuario || ! Hash::check($request->input('contrasena'), $usuario->password)) {
            throw ValidationException::withMessages([
                'correo' => 'Correo o contraseña incorrectos.',
            ]);
        }

        $token = $usuario->createToken('front');
        $usuario->withAccessToken($token->accessToken);

        return response()->json([
            'token' => $token->plainTextToken,
            'sesion' => new SesionResource($usuario),
        ]);
    }

    public function mostrar(Request $request): SesionResource
    {
        return new SesionResource($request->user());
    }

    public function cerrar(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['mensaje' => 'Sesión cerrada.']);
    }
}
