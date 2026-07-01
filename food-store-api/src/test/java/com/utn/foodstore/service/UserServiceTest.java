package com.utn.foodstore.service;

import com.utn.foodstore.dto.*;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.User;
import com.utn.foodstore.model.enums.Role;
import com.utn.foodstore.repository.UserRepository;
import com.utn.foodstore.security.CustomPasswordEncoder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private CustomPasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    // --- Constantes ---
    private static final Long VALID_ID = 1L;
    private static final Long ADMIN_ID = 2L;
    private static final Long INVALID_ID = 999L;
    private static final String DEFAULT_EMAIL = "ana@test.com";
    private static final String DEFAULT_PASS = "pass123";
    private static final String HASHED_PASS = "hashedPass";

    // --- Entidades Mockeadas ---
    private User normalUser;
    private User adminUser;

    // --- DTOs Mockeados ---
    private UserCreateDto validCreateDto;
    private LoginDto validLoginDto;

    @BeforeEach
    void setUp() {
        // Entidades
        normalUser = User.builder()
                .id(VALID_ID)
                .name("Ana")
                .lastName("Gomez")
                .email(DEFAULT_EMAIL)
                .phone("1234")
                .password(HASHED_PASS)
                .role(Role.USUARIO)
                .build();

        adminUser = User.builder()
                .id(ADMIN_ID)
                .name("Admin")
                .lastName("Sistema")
                .email("admin@test.com")
                .password("hash")
                .role(Role.ADMIN)
                .build();

        // DTOs
        validCreateDto = new UserCreateDto("Ana", "Gomez", DEFAULT_EMAIL, "1234", DEFAULT_PASS, Role.USUARIO);
        validLoginDto = new LoginDto(DEFAULT_EMAIL, DEFAULT_PASS);
    }

    // ==========================================
    // TESTS PARA: register()
    // ==========================================

    @Test
    void register_Success() {
        when(userRepository.findByEmail(DEFAULT_EMAIL)).thenReturn(Optional.empty());
        when(passwordEncoder.encode(DEFAULT_PASS)).thenReturn(HASHED_PASS);
        when(userRepository.save(any(User.class))).thenReturn(normalUser);

        UserDto result = userService.register(validCreateDto);

        assertNotNull(result);
        assertEquals(DEFAULT_EMAIL, result.email());
        verify(passwordEncoder, times(1)).encode(DEFAULT_PASS);
    }

    @Test
    void register_DuplicateEmail() {
        when(userRepository.findByEmail(DEFAULT_EMAIL)).thenReturn(Optional.of(normalUser));

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.register(validCreateDto));
        assertTrue(exception.getMessage().contains("Ya existe un usuario con este correo"));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void register_ErrorBD() {
        when(userRepository.findByEmail(DEFAULT_EMAIL)).thenReturn(Optional.empty());
        when(passwordEncoder.encode(DEFAULT_PASS)).thenReturn(HASHED_PASS);
        when(userRepository.save(any(User.class))).thenThrow(new RuntimeException("Error BD"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> userService.register(validCreateDto));
        assertEquals("Error BD", exception.getMessage());
    }

    // ==========================================
    // TESTS PARA: login()
    // ==========================================

    @Test
    void login_Success() {
        when(userRepository.findByEmail(DEFAULT_EMAIL)).thenReturn(Optional.of(normalUser));
        when(passwordEncoder.matches(DEFAULT_PASS, HASHED_PASS)).thenReturn(true);

        UserDto result = userService.login(validLoginDto);

        assertNotNull(result);
        assertEquals(DEFAULT_EMAIL, result.email());
    }

    @Test
    void login_InvalidCredentials() {
        LoginDto invalidLogin = new LoginDto(DEFAULT_EMAIL, "wrongpass");
        when(userRepository.findByEmail(DEFAULT_EMAIL)).thenReturn(Optional.of(normalUser));
        when(passwordEncoder.matches("wrongpass", HASHED_PASS)).thenReturn(false);

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.login(invalidLogin));

        assertTrue(exception.getMessage().contains("Credenciales inválidas"));
    }

    // ==========================================
    // TESTS PARA: list()
    // ==========================================

    @Test
    void list_Success() {
        when(userRepository.findAll()).thenReturn(java.util.List.of(adminUser, normalUser));

        java.util.List<UserDto> result = userService.list();

        assertEquals(2, result.size());
        assertEquals("admin@test.com", result.get(0).email());
        assertEquals(DEFAULT_EMAIL, result.get(1).email());
    }

    @Test
    void list_EmptyOnlyAdmin() {
        when(userRepository.findAll()).thenReturn(java.util.List.of(adminUser));

        java.util.List<UserDto> result = userService.list();

        assertEquals(1, result.size());
        assertEquals(Role.ADMIN, result.get(0).role());
    }

    @Test
    void list_Empty() {
        when(userRepository.findAll()).thenReturn(java.util.List.of());
        assertTrue(userService.list().isEmpty());
    }

    @Test
    void list_Error() {
        when(userRepository.findAll()).thenThrow(new RuntimeException("Error al obtener la lista de usuarios"));
        assertThrows(RuntimeException.class, () -> userService.list());
    }

    // ==========================================
    // TESTS PARA: getById()
    // ==========================================

    @Test
    void getById_Success() {
        when(userRepository.findByIdOrThrow(VALID_ID)).thenReturn(normalUser);

        UserDto result = userService.getById(VALID_ID);

        assertEquals(VALID_ID, result.id());
        assertEquals(DEFAULT_EMAIL, result.email());
    }

    @Test
    void getById_NotFound() {
        when(userRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> userService.getById(INVALID_ID));
        assertEquals("Entidad con id " + INVALID_ID + " no encontrada", exception.getMessage());
    }

    // ==========================================
    // TESTS PARA: update()
    // ==========================================

    @Test
    void update_Success() {
        UserEditDto dto = new UserEditDto("Anita", null, null, "11112222", null);
        when(userRepository.findByIdOrThrow(VALID_ID)).thenReturn(normalUser);
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArguments()[0]);

        UserDto result = userService.update(VALID_ID, dto);

        assertEquals("Anita", result.name());
        assertEquals("11112222", result.phone());
        verify(passwordEncoder, never()).encode(anyString());
    }

    @Test
    void update_Email_Success() {
        UserEditDto dto = new UserEditDto(null, null, "nuevo@test.com", null, null);
        when(userRepository.findByIdOrThrow(VALID_ID)).thenReturn(normalUser);
        when(userRepository.findByEmail("nuevo@test.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArguments()[0]);

        UserDto result = userService.update(VALID_ID, dto);

        assertEquals("nuevo@test.com", result.email());
        verify(userRepository).findByEmail("nuevo@test.com");
    }

    @Test
    void update_DuplicateEmail() {
        UserEditDto dto = new UserEditDto(null, null, "existente@test.com", null, null);
        User anotherUser = User.builder().id(3L).email("existente@test.com").build();

        when(userRepository.findByIdOrThrow(VALID_ID)).thenReturn(normalUser);
        when(userRepository.findByEmail("existente@test.com")).thenReturn(Optional.of(anotherUser));

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.update(VALID_ID, dto));
        assertTrue(exception.getMessage().contains("Ya existe un usuario con este correo"));
    }

    @Test
    void update_Password_Success() {
        UserEditDto dto = new UserEditDto(null, null, null, null, "newpassword123");
        when(userRepository.findByIdOrThrow(VALID_ID)).thenReturn(normalUser);
        when(passwordEncoder.encode("newpassword123")).thenReturn("newhashed");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArguments()[0]);

        userService.update(VALID_ID, dto);

        verify(passwordEncoder).encode("newpassword123");
        assertEquals("newhashed", normalUser.getPassword());
    }

    // ==========================================
    // TESTS PARA: delete()
    // ==========================================

    @Test
    void delete_Success() {
        when(userRepository.existsById(VALID_ID)).thenReturn(true);
        doNothing().when(userRepository).deleteById(VALID_ID);

        userService.delete(VALID_ID);

        verify(userRepository).deleteById(VALID_ID);
    }

    @Test
    void delete_NotFound() {
        when(userRepository.existsById(INVALID_ID)).thenReturn(false);

        RuntimeException exception = assertThrows(RuntimeException.class, () -> userService.delete(INVALID_ID));
        assertEquals("Entidad con id " + INVALID_ID + " no encontrada", exception.getMessage());
    }
}