package com.utn.foodstore.dto;

import com.utn.foodstore.model.Order;
import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.model.enums.Status;

public record OrderEditDto(
        String status,
        PaymentMethod paymentMethod
) {
    public void applyTo(Order order) {
        if (this.status != null && !this.status.isBlank()) {
            order.setStatus(Status.valueOf(this.status.toUpperCase()));
        }
        if (this.paymentMethod != null) {
            order.setPaymentMethod(this.paymentMethod);
        }
    }
}