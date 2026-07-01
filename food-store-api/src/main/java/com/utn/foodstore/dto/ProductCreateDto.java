package com.utn.foodstore.dto;

import jakarta.validation.constraints.*;

public record ProductCreateDto(
        @NotBlank(message = "El nombre es obligatorio")
        @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
        String name,

        @NotNull
        @DecimalMin(value = "0.01", inclusive = false, message = "El precio debe ser mayor a 0.01")
        Double price,

        @Size(max = 500, message = "La descripción no puede exceder 500 caracteres")
        String description,

        @NotNull
        @Min(value = 0, message = "El stock no puede ser negativo")
        int stock,

        String image,

        Boolean available,

        @NotNull
        Long categoryId
) {
    public ProductCreateDto {
        if (available == null) {
            available = true;
        }
    }
}