package com.utn.foodstore.dto;

import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.model.enums.PaymentMethod;
import java.time.LocalDate;
import java.util.List;

public record OrderDto(
        Long id,
        LocalDate date,
        Status status,
        Double total,
        PaymentMethod paymentMethod,
        String address,
        String phone,
        String notes,
        List<OrderDetailDto> details,
        Long userId,
        String userName,
        String userLastName
) {}