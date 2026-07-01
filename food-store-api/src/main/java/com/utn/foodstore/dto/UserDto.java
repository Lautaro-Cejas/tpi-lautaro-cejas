package com.utn.foodstore.dto;

import com.utn.foodstore.model.enums.Role;

public record UserDto(
        Long id,
        String name,
        String lastName,
        String email,
        String phone,
        Role role
) {}