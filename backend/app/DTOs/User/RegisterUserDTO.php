<?php

namespace App\DTOs\User;

use App\DTOs\BaseDTO;

class RegisterUserDTO extends BaseDTO
{
    public function __construct(
        public string $name,
        public string $email,
        public string $password
    ) {
    }
}
