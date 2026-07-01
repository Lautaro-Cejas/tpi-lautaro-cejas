package com.utn.foodstore.exception;

// Excepción para errores de reglas de negocio (Devuelve 400)
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}