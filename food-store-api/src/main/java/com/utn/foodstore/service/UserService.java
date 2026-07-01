package com.utn.foodstore.service;

import com.utn.foodstore.dto.UserCreateDto;
import com.utn.foodstore.dto.UserDto;
import com.utn.foodstore.dto.UserEditDto;
import com.utn.foodstore.dto.LoginDto;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.User;
import com.utn.foodstore.model.enums.Role;
import com.utn.foodstore.repository.UserRepository;
import com.utn.foodstore.security.CustomPasswordEncoder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CustomPasswordEncoder passwordEncoder;

    @Transactional
    public UserDto register(UserCreateDto dto) {
        if (userRepository.findByEmail(dto.email()).isPresent()) {
            throw new BusinessException("Ya existe un usuario con este correo");
        }

        User user = User.builder()
                .name(dto.name())
                .lastName(dto.lastName())
                .email(dto.email())
                .phone(dto.phone())
                .password(passwordEncoder.encode(dto.password()))
                .role(dto.role() != null ? dto.role() : Role.USUARIO)
                .build();

        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    public UserDto login(LoginDto loginDto) {
        var user = userRepository.findByEmail(loginDto.email())
                .orElseThrow(() -> new BusinessException("Credenciales inválidas"));

        if (!passwordEncoder.matches(loginDto.password(), user.getPassword())) {
            throw new BusinessException("Credenciales inválidas");
        }

        return mapToDto(user);
    }

    @Transactional
    public UserDto update(Long id, UserEditDto dto) {
        User user = userRepository.findByIdOrThrow(id);

        if (dto.email() != null && !dto.email().isBlank() && !dto.email().equals(user.getEmail())) {

            if (userRepository.findByEmail(dto.email()).isPresent()) {
                throw new BusinessException("Ya existe un usuario con este correo");
            }
            user.setEmail(dto.email());
        }

        if (dto.password() != null && !dto.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(dto.password()));
        }

        dto.applyTo(user);

        return mapToDto(userRepository.save(user));
    }

    public List<UserDto> list() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public UserDto getById(Long id) {
        User user = userRepository.findByIdOrThrow(id);

        return mapToDto(user);
    }

    @Transactional
    public void delete(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException(id);
        }

        userRepository.deleteById(id);
    }

    private UserDto mapToDto(User user) {
        return new UserDto(
                user.getId(),
                user.getName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole()
        );
    }
}