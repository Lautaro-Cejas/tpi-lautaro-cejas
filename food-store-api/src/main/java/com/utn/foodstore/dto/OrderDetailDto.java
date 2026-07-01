package com.utn.foodstore.dto;

public record OrderDetailDto(
        String productName,
        int quantity,
        Double unitPrice,
        Double subtotal
) {}