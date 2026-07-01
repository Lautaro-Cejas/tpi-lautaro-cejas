package com.utn.foodstore.controller;

import com.utn.foodstore.dto.*;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.service.CategoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(CategoryController.class)
class CategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CategoryService categoryService;

    // --- Constantes ---
    private static final String BASE_URL = "/api/categories";
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;

    private static final String NAME_TOO_LONG = "A".repeat(101);
    private static final String DESC_TOO_LONG = "A".repeat(501);

    // --- Mocks centralizados ---
    private CategoryDto categoryDtoMock;
    private CategoryCreateDto validCreateDto;
    private CategoryEditDto validEditDto;

    @BeforeEach
    void setUp() {
        categoryDtoMock = new CategoryDto(VALID_ID, "Electrónica", "Productos electrónicos y gadgets");
        validCreateDto = new CategoryCreateDto("Electrónica", "Productos electrónicos y gadgets");
        validEditDto = new CategoryEditDto("Electrónica Actualizada", "Nueva descripción");
    }

    // ==========================================
    // Listar categorías (GET)
    // ==========================================

    @Test
    void list_Success() throws Exception {
        when(categoryService.list()).thenReturn(List.of(categoryDtoMock));

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Electrónica"));
    }

    @Test
    void list_Empty() throws Exception {
        when(categoryService.list()).thenReturn(List.of());

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$").isEmpty());
    }

    // ==========================================
    // Obtener categoría por ID (GET)
    // ==========================================

    @Test
    void getById_Success() throws Exception {
        when(categoryService.getById(VALID_ID)).thenReturn(categoryDtoMock);

        mockMvc.perform(get(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Electrónica"));
    }

    @Test
    void getById_NotFoundOrDeleted() throws Exception {
        when(categoryService.getById(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id 999 no encontrada"));
    }

    // ==========================================
    // Crear categoría (POST)
    // ==========================================

    @Test
    void create_Success() throws Exception {
        when(categoryService.create(validCreateDto)).thenReturn(categoryDtoMock);

        mockMvc.perform(post(BASE_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validCreateDto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(VALID_ID))
                .andExpect(jsonPath("$.name").value("Electrónica"));
    }

    @Test
    void create_EmptyName() throws Exception {
        CategoryCreateDto dto = new CategoryCreateDto(null, "Desc");

        mockMvc.perform(post(BASE_URL).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.name").value("El nombre es obligatorio"));
    }

    @Test
    void create_NameTooShort() throws Exception {
        CategoryCreateDto dto = new CategoryCreateDto("A", "Desc");

        mockMvc.perform(post(BASE_URL).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("El nombre debe tener entre 2 y 100 caracteres"));
    }

    @Test
    void create_NameTooLong() throws Exception {
        CategoryCreateDto dto = new CategoryCreateDto(NAME_TOO_LONG, "Desc");

        mockMvc.perform(post(BASE_URL).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("El nombre debe tener entre 2 y 100 caracteres"));
    }

    @Test
    void create_DescTooLong() throws Exception {
        CategoryCreateDto dto = new CategoryCreateDto("Electrónica", DESC_TOO_LONG);

        mockMvc.perform(post(BASE_URL).contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.description").value("La descripción no puede exceder 500 caracteres"));
    }

    // ==========================================
    // Actualizar categoría (PUT)
    // ==========================================

    @Test
    void update_Success() throws Exception {
        when(categoryService.update(eq(VALID_ID), any(CategoryEditDto.class))).thenReturn(categoryDtoMock);

        mockMvc.perform(put(BASE_URL + "/{id}", VALID_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validEditDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Electrónica"));
    }

    @Test
    void update_NotFound() throws Exception {
        when(categoryService.update(eq(INVALID_ID), any(CategoryEditDto.class)))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(put(BASE_URL + "/{id}", INVALID_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validEditDto)))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_ValidationError() throws Exception {
        CategoryEditDto invalidDto = new CategoryEditDto(NAME_TOO_LONG, "Desc");

        mockMvc.perform(put(BASE_URL + "/{id}", VALID_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidDto)))
                .andExpect(status().isBadRequest());
    }

    // ==========================================
    // Eliminar categoría (DELETE)
    // ==========================================

    @Test
    void delete_Success() throws Exception {
        doNothing().when(categoryService).delete(VALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isNoContent());
    }

    @Test
    void delete_NotFoundOrAlreadyDeleted() throws Exception {
        doThrow(new ResourceNotFoundException(INVALID_ID)).when(categoryService).delete(INVALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound());
    }
}