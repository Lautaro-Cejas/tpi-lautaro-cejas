package com.utn.foodstore.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@Getter
@ResponseStatus(HttpStatus.NOT_FOUND)
public class ResourceNotFoundException extends RuntimeException {
    
    private final Object resourceId;

    public ResourceNotFoundException(Object resourceId) {
        super(String.format("Entidad con id %d no encontrada", resourceId));
        this.resourceId = resourceId;
    }
}