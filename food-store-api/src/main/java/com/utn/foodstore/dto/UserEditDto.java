package com.utn.foodstore.dto;

import com.utn.foodstore.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record UserEditDto(
        // Sin @NotBlank para permitir actualizaciones parciales
        @Size(min = 2, max = 50, message = "El nombre debe tener entre 2 y 50 caracteres")
        String name,

        @Size(min = 2, max = 50, message = "El apellido debe tener entre 2 y 50 caracteres")
        String lastName,

        @Email(message = "Formato de correo inválido")
        String email,

        @Size(max = 20, message = "El celular no puede tener más de 20 caracteres")
        String phone,

        @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
        String password
) {
    public void applyTo(User user) {
        if (this.name != null && !this.name.isBlank()) {
            user.setName(this.name);
        }
        if (this.lastName != null && !this.lastName.isBlank()) {
            user.setLastName(this.lastName);
        }
        if (this.phone != null) {
            user.setPhone(this.phone);
        }
    }
}