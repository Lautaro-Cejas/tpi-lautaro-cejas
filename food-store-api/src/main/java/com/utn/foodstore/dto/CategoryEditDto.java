package com.utn.foodstore.dto;

import com.utn.foodstore.model.Category;
import jakarta.validation.constraints.Size;

public record CategoryEditDto(
        @Size(min = 2, max = 100, message = "El name debe tener entre 2 y 100 caracteres")
        String name,

        @Size(max = 500, message = "La descripción no puede superar los 500 caracteres")
        String description
) {
    public void applyTo(Category category) {
        if (this.name != null) {
            category.setName(this.name);
        }
        if (this.description != null) {
            category.setDescription(this.description);
        }
    }
}