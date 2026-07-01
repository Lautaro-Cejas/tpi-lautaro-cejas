package com.utn.foodstore.service;

import com.utn.foodstore.dto.ProductCreateDto;
import com.utn.foodstore.dto.ProductDto;
import com.utn.foodstore.dto.ProductEditDto;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.Category;
import com.utn.foodstore.model.Product;
import com.utn.foodstore.repository.CategoryRepository;
import com.utn.foodstore.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private ProductService productService;

    // --- Constantes ---
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;
    private static final Long CAT_ID_1 = 1L;
    private static final Long CAT_ID_2 = 2L;

    // --- Mocks centralizados ---
    private Category cat1;
    private Category cat2;
    private Product productActive;
    private ProductCreateDto validCreateDto;

    @BeforeEach
    void setUp() {
        cat1 = Category.builder().name("Electrónica").build();
        cat1.setId(CAT_ID_1);

        cat2 = Category.builder().name("Accesorios").build();
        cat2.setId(CAT_ID_2);

        productActive = Product.builder()
                .id(VALID_ID)
                .name("Laptop Gaming Pro")
                .price(1599.99)
                .description("Laptop de alto rendimiento")
                .stock(25)
                .image("laptop.jpg")
                .available(true)
                .category(cat1)
                .build();

        validCreateDto = new ProductCreateDto("Laptop Gaming Pro", 1599.99, "Laptop de alto rendimiento", 25, "laptop.jpg", true, CAT_ID_1);
    }

    // ==========================================
    // Listar productos (GET)
    // ==========================================

    @Test
    void list_Success() {
        when(productRepository.findAll()).thenReturn(List.of(productActive));

        List<ProductDto> result = productService.list();

        assertEquals(1, result.size());
        assertEquals("Electrónica", result.get(0).categoryName());
    }

    @Test
    void list_Empty() {
        when(productRepository.findAll()).thenReturn(List.of());
        assertTrue(productService.list().isEmpty());
    }

    // ==========================================
    // Obtener producto por ID (GET)
    // ==========================================

    @Test
    void getById_Success() {
        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);

        ProductDto result = productService.getById(VALID_ID);

        assertEquals("Laptop Gaming Pro", result.name());
    }

    @Test
    void getById_NotFound() {
        when(productRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> productService.getById(INVALID_ID));
    }

    // ==========================================
    // Listar productos por categoría (GET)
    // ==========================================

    @Test
    void listByCategory_Success() {
        when(categoryRepository.existsById(CAT_ID_1)).thenReturn(true);
        when(productRepository.findByCategory(CAT_ID_1)).thenReturn(List.of(productActive));

        List<ProductDto> result = productService.listByCategory(CAT_ID_1);

        assertFalse(result.isEmpty());
        assertEquals("Electrónica", result.get(0).categoryName());
    }

    @Test
    void listByCategory_Empty() {
        when(categoryRepository.existsById(CAT_ID_2)).thenReturn(true);
        when(productRepository.findByCategory(CAT_ID_2)).thenReturn(List.of());

        assertTrue(productService.listByCategory(CAT_ID_2).isEmpty());
    }

    @Test
    void listByCategory_CategoryNotFound() {
        when(categoryRepository.existsById(INVALID_ID)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productService.listByCategory(INVALID_ID));
    }

    // ==========================================
    // Crear producto (POST)
    // ==========================================

    @Test
    void create_Success() {
        MultipartFile mockFile = mock(MultipartFile.class);
        when(mockFile.isEmpty()).thenReturn(false);
        when(categoryRepository.findByIdOrThrow(CAT_ID_1)).thenReturn(cat1);
        when(fileStorageService.saveImage(mockFile)).thenReturn("laptop-guardada.jpg");
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.create(validCreateDto, mockFile);

        assertNotNull(result);
        assertEquals("Laptop Gaming Pro", result.name());
        assertEquals("Electrónica", result.categoryName());
        verify(fileStorageService).saveImage(mockFile);
    }

    @Test
    void create_CategoryNotFound() {
        when(categoryRepository.findByIdOrThrow(CAT_ID_1))
                .thenThrow(new ResourceNotFoundException(CAT_ID_1));

        assertThrows(ResourceNotFoundException.class, () -> productService.create(validCreateDto, null));
        verify(productRepository, never()).save(any());
    }

    @Test
    void create_AvailableFalse() {
        ProductCreateDto falseDto = new ProductCreateDto("Laptop Gaming Pro", 1599.99, "Desc", 25, "laptop.jpg", false, CAT_ID_1);
        when(categoryRepository.findByIdOrThrow(CAT_ID_1)).thenReturn(cat1);
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.create(falseDto, null);

        assertFalse(result.available());
        verify(fileStorageService, never()).saveImage(any());
    }

    // ==========================================
    // Actualizar producto (PUT)
    // ==========================================

    @Test
    void update_Success() {
        ProductEditDto updateDto = new ProductEditDto("Nueva Laptop", 2000.0, "Mejor", 10, null, CAT_ID_1);

        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);
        when(categoryRepository.findByIdOrThrow(CAT_ID_1)).thenReturn(cat1);
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.update(VALID_ID, updateDto, null);

        assertEquals("Nueva Laptop", result.name());
        assertEquals(2000.0, result.price());
    }

    @Test
    void update_PartialUpdatePrice() {
        ProductEditDto partialDto = new ProductEditDto(
                productActive.getName(), 150.0, productActive.getDescription(), productActive.getStock(), true, CAT_ID_1
        );

        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);
        when(categoryRepository.findByIdOrThrow(CAT_ID_1)).thenReturn(cat1);
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.update(VALID_ID, partialDto, null);

        assertEquals(150.0, result.price());
        assertEquals("Laptop Gaming Pro", result.name());
    }

    @Test
    void update_ChangeCategory() {
        ProductEditDto changeCatDto = new ProductEditDto("Laptop Gaming Pro", 1599.99, "Desc", 25, true, CAT_ID_2);

        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);
        when(categoryRepository.findByIdOrThrow(CAT_ID_2)).thenReturn(cat2);
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.update(VALID_ID, changeCatDto, null);

        assertEquals("Accesorios", result.categoryName());
    }

    @Test
    void update_ProductNotFound() {
        when(productRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        ProductEditDto dummyDto = new ProductEditDto("Nueva Laptop", 2000.0, "Mejor", 10, true, CAT_ID_1);

        assertThrows(ResourceNotFoundException.class, () -> productService.update(INVALID_ID, dummyDto, null));
        verify(productRepository, never()).save(any());
    }

    @Test
    void update_CategoryNotFound() {
        ProductEditDto errorDto = new ProductEditDto("Laptop Gaming Pro", 1599.99, "Desc", 25, null, INVALID_ID);

        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);
        when(categoryRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> productService.update(VALID_ID, errorDto, null));
        verify(productRepository, never()).save(any());
    }

    @Test
    void update_MakeUnavailable() {
        ProductEditDto unavailableDto = new ProductEditDto("Laptop Gaming Pro", 1599.99, "Desc", 25, false, CAT_ID_1);

        when(productRepository.findByIdOrThrow(VALID_ID)).thenReturn(productActive);
        when(categoryRepository.findByIdOrThrow(CAT_ID_1)).thenReturn(cat1);
        when(productRepository.save(any(Product.class))).thenAnswer(i -> i.getArguments()[0]);

        ProductDto result = productService.update(VALID_ID, unavailableDto, null);

        assertFalse(result.available());
    }

    // ==========================================
    // Eliminar producto (DELETE)
    // ==========================================

    @Test
    void delete_Success() {
        when(productRepository.existsById(VALID_ID)).thenReturn(true);
        doNothing().when(productRepository).deleteById(VALID_ID);

        productService.delete(VALID_ID);

        verify(productRepository).deleteById(VALID_ID);
    }

    @Test
    void delete_NotFound() {
        when(productRepository.existsById(INVALID_ID)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productService.delete(INVALID_ID));
        verify(productRepository, never()).deleteById(anyLong());
    }
}