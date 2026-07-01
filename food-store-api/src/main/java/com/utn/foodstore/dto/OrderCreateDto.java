package com.utn.foodstore.dto;

import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.model.enums.Status;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record OrderCreateDto(
        @NotNull(message = "El id del usuario es obligatorio")
        Long userId,

        @NotNull(message = "La forma de pago es obligatoria")
        PaymentMethod paymentMethod,

        @NotBlank(message = "La dirección de entrega es obligatoria")
        String address,

        @NotBlank(message = "El teléfono de contacto es obligatorio")
        String phone,

        String notes, // Opcional, sin anotación de validación

        @NotNull(message = "El estado es obligatorio")
        Status status,

        @NotEmpty(message = "Debe haber al menos un detalle de pedido")
        @Valid
        List<OrderDetailCreateDto> details
) {}