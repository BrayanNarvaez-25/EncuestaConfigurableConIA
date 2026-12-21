<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CambiarBanderasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'activa' => ['required_without:obligatoria', 'boolean'],
            'obligatoria' => ['required_without:activa', 'boolean'],
        ];
    }
}
