package com.utn.foodstore.service;

import com.utn.foodstore.dto.CategoryDto;
import com.utn.foodstore.dto.CategoryCreateDto;
import com.utn.foodstore.dto.CategoryEditDto;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.Category;
import com.utn.foodstore.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryService categoryService;

    // --- Constantes ---
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;

    // --- Entidades Mockeadas ---
    private Category activeCategory;
    private Category deletedCategory;

    @BeforeEach
    void setUp() {
        activeCategory = Category.builder()
                .name("Electrónica")
                .description("Productos electrónicos y gadgets")
                .build();
        activeCategory.setId(VALID_ID);
        activeCategory.setDeleted(false);

        deletedCategory = Category.builder()
                .name("Hogar")
                .description("Cosas de casa")
                .build();
        deletedCategory.setId(2L);
        deletedCategory.setDeleted(true);
    }

    // ==========================================
    // TEST para list()
    // ==========================================

    @Test
    void list_Success() {
        when(categoryRepository.findAll()).thenReturn(List.of(activeCategory));

        List<CategoryDto> result = categoryService.list();

        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        assertEquals(activeCategory.getName(), result.get(0).name());
    }

    @Test
    void list_Empty() {
        when(categoryRepository.findAll()).thenReturn(List.of());

        List<CategoryDto> result = categoryService.list();

        assertTrue(result.isEmpty());
    }

    // ==========================================
    // TEST para getById()
    // ==========================================

    @Test
    void getById_Success() {
        when(categoryRepository.findByIdOrThrow(VALID_ID)).thenReturn(activeCategory);

        CategoryDto result = categoryService.getById(VALID_ID);

        assertNotNull(result);
        assertEquals(activeCategory.getName(), result.name());
    }

    @Test
    void getById_NotFoundOrDeleted() {
        when(categoryRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> categoryService.getById(INVALID_ID));
    }

    // ==========================================
    // TEST para create()
    // ==========================================

    @Test
    void create_Success() {
        CategoryCreateDto dto = new CategoryCreateDto("Electrónica", "Productos electrónicos y gadgets");
        when(categoryRepository.save(any(Category.class))).thenReturn(activeCategory);

        CategoryDto result = categoryService.create(dto);

        assertNotNull(result);
        assertEquals("Electrónica", result.name());
        verify(categoryRepository, times(1)).save(any(Category.class));
    }

    // ==========================================
    // TEST para update()
    // ==========================================

    @Test
    void update_Success() {
        CategoryEditDto dto = new CategoryEditDto("Electro", "Nueva desc");
        when(categoryRepository.findByIdOrThrow(VALID_ID)).thenReturn(activeCategory);
        when(categoryRepository.save(any(Category.class))).thenAnswer(i -> i.getArguments()[0]);

        CategoryDto result = categoryService.update(VALID_ID, dto);

        assertEquals("Electro", result.name());
        assertEquals("Nueva desc", result.description());
    }

    @Test
    void update_PartialUpdate() {
        CategoryEditDto dto = new CategoryEditDto("Nuevo Nombre", null);

        when(categoryRepository.findByIdOrThrow(VALID_ID)).thenReturn(activeCategory);
        when(categoryRepository.save(any(Category.class))).thenAnswer(i -> i.getArguments()[0]);

        CategoryDto result = categoryService.update(VALID_ID, dto);

        assertEquals("Nuevo Nombre", result.name());
        assertEquals("Productos electrónicos y gadgets", result.description());
    }

    @Test
    void update_NotFound() {
        CategoryEditDto dto = new CategoryEditDto("Test", "Test");
        when(categoryRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> categoryService.update(INVALID_ID, dto));
        verify(categoryRepository, never()).save(any(Category.class));
    }

    // ==========================================
    // TEST para delete()
    // ==========================================

    @Test
    void delete_Success() {
        when(categoryRepository.existsById(VALID_ID)).thenReturn(true);
        doNothing().when(categoryRepository).deleteById(VALID_ID);

        categoryService.delete(VALID_ID);

        verify(categoryRepository, times(1)).deleteById(VALID_ID);
    }

    @Test
    void delete_NotFound() {
        when(categoryRepository.existsById(INVALID_ID)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> categoryService.delete(INVALID_ID));
    }

    @Test
    void delete_AlreadyDeleted() {
        when(categoryRepository.existsById(2L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> categoryService.delete(2L));
        verify(categoryRepository, never()).deleteById(anyLong());
    }
}