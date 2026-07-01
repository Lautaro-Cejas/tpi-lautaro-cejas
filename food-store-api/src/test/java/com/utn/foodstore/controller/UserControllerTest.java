package com.utn.foodstore.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.utn.foodstore.dto.*;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.enums.Role;
import com.utn.foodstore.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @Autowired
    private ObjectMapper objectMapper;

    // --- Constantes ---
    private static final String BASE_URL = "/api/auth";
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;
    private static final String DEFAULT_EMAIL = "ana@test.com";

    // --- Mocks centralizados ---
    private UserDto userDtoMock;
    private UserDto adminDtoMock;
    private UserCreateDto validCreateDto;
    private LoginDto validLoginDto;
    private UserEditDto validEditDto;

    @BeforeEach
    void setUp() {
        // Respuestas
        userDtoMock = new UserDto(VALID_ID, "Ana", "Gomez", DEFAULT_EMAIL, "123456", Role.USUARIO);
        adminDtoMock = new UserDto(2L, "Admin", "Sistema", "admin@foodstore.com", "11111111", Role.ADMIN);

        // Peticiones
        validCreateDto = new UserCreateDto("Ana", "Gomez", DEFAULT_EMAIL, "123456", "password", Role.USUARIO);
        validLoginDto = new LoginDto(DEFAULT_EMAIL, "123456");
        validEditDto = new UserEditDto("Anita", null, null, "987654321", null);
    }

    // ==========================================
    // MÉTODOS HELPER
    // ==========================================
    private ResultActions performPost(String endpoint, Object body) throws Exception {
        return mockMvc.perform(post(BASE_URL + endpoint)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    private ResultActions performPut(String endpoint, Long id, Object body) throws Exception {
        return mockMvc.perform(put(BASE_URL + endpoint, id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    private ResultActions performDelete(String endpoint, Long id) throws Exception {
        return mockMvc.perform(delete(BASE_URL + endpoint, id)
                .header("X-Role", "ADMIN"));
    }

    // ==========================================
    // Registrar usuario (POST)
    // ==========================================

    @Test
    void register_Success() throws Exception {
        when(userService.register(any(UserCreateDto.class))).thenReturn(userDtoMock);

        performPost("/register", validCreateDto)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(DEFAULT_EMAIL));
    }

    @Test
    void register_DuplicateEmail() throws Exception {
        UserCreateDto requestDto = new UserCreateDto("Juan", "Perez", "juan@email.com", "123456", "password123", Role.USUARIO);
        when(userService.register(any(UserCreateDto.class)))
                .thenThrow(new BusinessException("Ya existe un usuario con este correo"));

        performPost("/register", requestDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Ya existe un usuario con este correo"));
    }

    @Test
    void register_InvalidEmailFormat() throws Exception {
        UserCreateDto requestDto = new UserCreateDto("Ana", "Gomez", "email-invalido", "123456", "password123", Role.USUARIO);

        performPost("/register", requestDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.email").value("Formato de correo inválido"));
    }

    @Test
    void register_ShortPassword() throws Exception {
        UserCreateDto requestDto = new UserCreateDto("Ana", "Gomez", DEFAULT_EMAIL, "123456", "12345", Role.USUARIO);

        performPost("/register", requestDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.password").value("La contraseña debe tener al menos 6 caracteres"));
    }

    @Test
    void register_MissingMandatoryFields() throws Exception {
        UserCreateDto requestDto = new UserCreateDto(null, "Gomez", DEFAULT_EMAIL, "123456", "password123", Role.USUARIO);

        performPost("/register", requestDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.name").value("El nombre es obligatorio"));
    }

    // ==========================================
    // Iniciar sesión (POST)
    // ==========================================

    @Test
    void login_Success() throws Exception {
        when(userService.login(any(LoginDto.class))).thenReturn(userDtoMock);

        performPost("/login", validLoginDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(DEFAULT_EMAIL))
                .andExpect(jsonPath("$.role").value("USUARIO"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void login_InvalidCredentials() throws Exception {
        LoginDto loginDto = new LoginDto(DEFAULT_EMAIL, "claveIncorrecta");
        when(userService.login(any(LoginDto.class)))
                .thenThrow(new BusinessException("Credenciales inválidas"));

        performPost("/login", loginDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Credenciales inválidas"));
    }

    // ==========================================
    // Listar usuarios (GET)
    // ==========================================

    @Test
    void list_Success() throws Exception {
        when(userService.list()).thenReturn(List.of(adminDtoMock, userDtoMock));

        mockMvc.perform(get(BASE_URL + "/users").header("X-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[1].email").value(DEFAULT_EMAIL))
                .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void list_EmptyOnlyAdmin() throws Exception {
        when(userService.list()).thenReturn(List.of(adminDtoMock));

        mockMvc.perform(get(BASE_URL + "/users").header("X-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].role").value("ADMIN"))
                .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    // ==========================================
    // Obtener usuario por ID (GET)
    // ==========================================

    @Test
    void getById_Success() throws Exception {
        when(userService.getById(VALID_ID)).thenReturn(userDtoMock);

        mockMvc.perform(get(BASE_URL + "/users/{id}", VALID_ID).header("X-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(DEFAULT_EMAIL))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void getById_NotFound() throws Exception {
        when(userService.getById(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/users/{id}", INVALID_ID).header("X-Role", "ADMIN"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }

    // ==========================================
    // Actualizar usuario (PUT)
    // ==========================================

    @Test
    void update_Success() throws Exception {
        UserDto updatedDto = new UserDto(VALID_ID, "Anita", "Gomez", DEFAULT_EMAIL, "987654321", Role.USUARIO);
        when(userService.update(eq(VALID_ID), any(UserEditDto.class))).thenReturn(updatedDto);

        performPut("/users/{id}", VALID_ID, validEditDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Anita"))
                .andExpect(jsonPath("$.phone").value("987654321"));
    }

    @Test
    void update_Email_Success() throws Exception {
        UserEditDto requestDto = new UserEditDto(null, null, "nuevo@test.com", null, null);
        UserDto updatedDto = new UserDto(VALID_ID, "Ana", "Gomez", "nuevo@test.com", "123456", Role.USUARIO);
        when(userService.update(eq(VALID_ID), any(UserEditDto.class))).thenReturn(updatedDto);

        performPut("/users/{id}", VALID_ID, requestDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("nuevo@test.com"));
    }

    @Test
    void update_DuplicateEmail() throws Exception {
        UserEditDto requestDto = new UserEditDto(null, null, "existente@test.com", null, null);
        when(userService.update(eq(VALID_ID), any(UserEditDto.class)))
                .thenThrow(new BusinessException("Ya existe un usuario con este correo"));

        performPut("/users/{id}", VALID_ID, requestDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Ya existe un usuario con este correo"));
    }

    @Test
    void update_Password_Success() throws Exception {
        UserEditDto requestDto = new UserEditDto(null, null, null, null, "newpassword123");
        when(userService.update(eq(VALID_ID), any(UserEditDto.class))).thenReturn(userDtoMock);

        performPut("/users/{id}", VALID_ID, requestDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    // ==========================================
    // Eliminar usuario (DELETE)
    // ==========================================

    @Test
    void delete_Success() throws Exception {
        doNothing().when(userService).delete(VALID_ID);

        performDelete("/users/{id}", VALID_ID)
                .andExpect(status().isNoContent());
    }

    @Test
    void delete_NotFound() throws Exception {
        doThrow(new ResourceNotFoundException(INVALID_ID)).when(userService).delete(INVALID_ID);

        performDelete("/users/{id}", INVALID_ID)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }
}