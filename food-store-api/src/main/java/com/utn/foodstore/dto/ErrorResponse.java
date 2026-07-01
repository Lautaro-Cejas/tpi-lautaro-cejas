package com.utn.foodstore.dto;

import java.time.LocalDateTime;

// Estructura estándar para errores de la API
public record ErrorResponse(
        int status,
        String message,
        LocalDateTime timestamp
) {}