package com.utn.foodstore.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.utn.foodstore.dto.ProductCreateDto;
import com.utn.foodstore.dto.ProductDto;
import com.utn.foodstore.dto.ProductEditDto;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @Autowired
    private ObjectMapper objectMapper;

    // --- Constantes ---
    private static final String BASE_URL = "/api/products";
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;
    private static final Long CAT_ID = 1L;

    // --- Mocks centralizados ---
    private ProductDto productDtoMock;
    private ProductCreateDto validCreateDto;
    private MockMultipartFile validProductPart;

    @BeforeEach
    void setUp() throws Exception {
        productDtoMock = new ProductDto(VALID_ID, "Laptop Gaming Pro", 1599.99, "Laptop de alto rendimiento", 25, "laptop.jpg", true, "Electrónica");
        validCreateDto = new ProductCreateDto("Laptop Gaming Pro", 1599.99, "Laptop de alto rendimiento", 25, "laptop.jpg", true, CAT_ID);

        validProductPart = new MockMultipartFile(
                "product", "", "application/json", objectMapper.writeValueAsBytes(validCreateDto)
        );
    }

    // ==========================================
    // Listar productos (GET)
    // ==========================================

    @Test
    void list_Success() throws Exception {
        when(productService.list()).thenReturn(List.of(productDtoMock));

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].categoryName").exists());
    }

    @Test
    void list_Empty() throws Exception {
        when(productService.list()).thenReturn(List.of());

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    // ==========================================
    // Obtener producto por ID (GET)
    // ==========================================

    @Test
    void getById_Success() throws Exception {
        when(productService.getById(VALID_ID)).thenReturn(productDtoMock);

        mockMvc.perform(get(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Laptop Gaming Pro"));
    }

    @Test
    void getById_NotFound() throws Exception {
        when(productService.getById(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound());
    }

    // ==========================================
    // Listar productos por categoría (GET)
    // ==========================================

    @Test
    void listByCategory_Success() throws Exception {
        when(productService.listByCategory(CAT_ID)).thenReturn(List.of(productDtoMock));

        mockMvc.perform(get(BASE_URL + "/category/{id}", CAT_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void listByCategory_Empty() throws Exception {
        when(productService.listByCategory(2L)).thenReturn(List.of());

        mockMvc.perform(get(BASE_URL + "/category/{id}", 2L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void listByCategory_CategoryNotFound() throws Exception {
        when(productService.listByCategory(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/category/{id}", INVALID_ID))
                .andExpect(status().isNotFound());
    }

    // ==========================================
    // Crear producto (POST)
    // ==========================================

    @Test
    void create_Success() throws Exception {
        when(productService.create(any(ProductCreateDto.class), any())).thenReturn(productDtoMock);

        mockMvc.perform(multipart(BASE_URL).file(validProductPart))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Laptop Gaming Pro"))
                .andExpect(jsonPath("$.categoryName").value("Electrónica"));
    }

    @Test
    void create_CategoryNotFound() throws Exception {
        when(productService.create(any(ProductCreateDto.class), any())).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(multipart(BASE_URL).file(validProductPart))
                .andExpect(status().isNotFound());
    }

    @Test
    void create_InvalidPrice() throws Exception {
        ProductCreateDto invalidDto = new ProductCreateDto("Laptop", 0.0, "Desc", 25, "img.jpg", true, CAT_ID);
        MockMultipartFile invalidPart = new MockMultipartFile("product", "", "application/json", objectMapper.writeValueAsBytes(invalidDto));

        mockMvc.perform(multipart(BASE_URL).file(invalidPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.price").value("El precio debe ser mayor a 0.01"));
    }

    @Test
    void create_NegativeStock() throws Exception {
        ProductCreateDto invalidDto = new ProductCreateDto("Laptop", 100.0, "Desc", -5, "img.jpg", true, CAT_ID);
        MockMultipartFile invalidPart = new MockMultipartFile("product", "", "application/json", objectMapper.writeValueAsBytes(invalidDto));

        mockMvc.perform(multipart(BASE_URL).file(invalidPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error de validación en los datos enviados"))
                .andExpect(jsonPath("$.errors.stock").value("El stock no puede ser negativo"));
    }

    @Test
    void create_AvailableFalse() throws Exception {
        ProductCreateDto falseDto = new ProductCreateDto("Laptop", 100.0, "Desc", 25, "img.jpg", false, CAT_ID);
        ProductDto falseResponse = new ProductDto(VALID_ID, "Laptop", 100.0, "Desc", 25, "img.jpg", false, "Electrónica");
        MockMultipartFile falsePart = new MockMultipartFile("product", "", "application/json", objectMapper.writeValueAsBytes(falseDto));

        when(productService.create(any(ProductCreateDto.class), any())).thenReturn(falseResponse);

        mockMvc.perform(multipart(BASE_URL).file(falsePart))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.available").value(false));
    }

    // ==========================================
    // Actualizar producto (PUT)
    // ==========================================

    @Test
    void update_Success() throws Exception {
        when(productService.update(eq(VALID_ID), any(ProductEditDto.class), any())).thenReturn(productDtoMock);

        mockMvc.perform(multipart(BASE_URL + "/{id}", VALID_ID)
                        .file(validProductPart)
                        .with(request -> { request.setMethod("PUT"); return request; }))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Laptop Gaming Pro"));
    }

    @Test
    void update_CategoryNotFound() throws Exception {
        when(productService.update(eq(VALID_ID), any(ProductEditDto.class), any()))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(multipart(BASE_URL + "/{id}", VALID_ID)
                        .file(validProductPart)
                        .with(request -> { request.setMethod("PUT"); return request; }))
                .andExpect(status().isNotFound());
    }

    // ==========================================
    // Eliminar producto (DELETE)
    // ==========================================

    @Test
    void delete_Success() throws Exception {
        doNothing().when(productService).delete(VALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isNoContent());
    }

    @Test
    void delete_NotFound() throws Exception {
        doThrow(new ResourceNotFoundException(INVALID_ID)).when(productService).delete(INVALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound());
    }
}