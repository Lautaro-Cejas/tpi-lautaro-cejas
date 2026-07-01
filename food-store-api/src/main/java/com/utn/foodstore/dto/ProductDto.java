package com.utn.foodstore.dto;

public record ProductDto(
        Long id,
        String name,
        Double price,
        String description,
        int stock,
        String image,
        Boolean available,
        String categoryName
) {
    // Constructor secundario (opcional) para cuando no hay imagen
    public ProductDto(
            Long id,
            String name,
            Double price,
            String description,
            Integer stock,
            Boolean available,
            String categoryName) {
        this(id, name, price, description, stock, "sin-image.jpg", available, categoryName);
    }
}