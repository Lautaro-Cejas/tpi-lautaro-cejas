package com.utn.foodstore.dto;

import com.utn.foodstore.model.Product;
import jakarta.validation.constraints.*;

public record ProductEditDto(
        @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
        String name,

        @DecimalMin(value = "0.01", inclusive = false, message = "El precio debe ser mayor a 0.01")
        Double price,

        @Size(max = 500, message = "La descripción no puede exceder 500 caracteres")
        String description,

        @Min(value = 0, message = "El stock no puede ser negativo")
        Integer stock,

        Boolean available,

        Long categoryId
) {
    public void applyTo(Product product) {
        if (this.name != null && !this.name.isBlank()) {
            product.setName(this.name);
        }
        if (this.price != null) {
            product.setPrice(this.price);
        }
        if (this.description != null) {
            product.setDescription(this.description);
        }
        if (this.stock != null) {
            product.setStock(this.stock);
        }
        if (this.available != null) {
            product.setAvailable(this.available);
        }
    }
}