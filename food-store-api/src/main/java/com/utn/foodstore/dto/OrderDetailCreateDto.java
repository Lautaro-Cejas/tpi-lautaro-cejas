package com.utn.foodstore.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record OrderDetailCreateDto(
        @NotNull(message = "El id del producto es obligatorio")
        Long productId,

        @NotNull
        @Min(value = 1, message = "La cantidad de cada detalle debe ser mayor o igual a 1")
        int quantity
) {}