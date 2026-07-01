package com.utn.foodstore.dto;

import java.time.LocalDateTime;
import java.util.Map;

// Estructura específica para errores de validación de campos (@Valid)
public record ValidationErrorResponse(
        int status,
        String message,
        LocalDateTime timestamp,
        Map<String, String> errors
) {}