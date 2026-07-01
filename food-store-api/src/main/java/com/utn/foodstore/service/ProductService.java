package com.utn.foodstore.service;

import com.utn.foodstore.dto.ProductCreateDto;
import com.utn.foodstore.dto.ProductDto;
import com.utn.foodstore.dto.ProductEditDto;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.Category;
import com.utn.foodstore.model.Product;
import com.utn.foodstore.repository.CategoryRepository;
import com.utn.foodstore.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    public List<ProductDto> list() {
        return productRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<ProductDto> listByCategory(Long categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new ResourceNotFoundException(categoryId);
        }

        return productRepository.findByCategory(categoryId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ProductDto getById(Long id) {
        Product product = productRepository.findByIdOrThrow(id);

        return mapToDto(product);
    }

    @Transactional
    public ProductDto create(ProductCreateDto dto, MultipartFile imageFile) {
        Category category = categoryRepository.findByIdOrThrow(dto.categoryId());

        String imageName = "sin-image.jpg";
        if (imageFile != null && !imageFile.isEmpty()) {
            imageName = fileStorageService.saveImage(imageFile);
        }

        Product product = Product.builder()
                .name(dto.name())
                .price(dto.price())
                .description(dto.description())
                .stock(dto.stock())
                .image(imageName)
                .available(dto.available())
                .category(category)
                .build();

        Product savedProduct = productRepository.save(product);
        return mapToDto(savedProduct);
    }

    @Transactional
    public ProductDto update(Long id, ProductEditDto dto, MultipartFile imageFile) {
        Product product = productRepository.findByIdOrThrow(id);

        if (dto.categoryId() != null) {
            Category category = categoryRepository.findByIdOrThrow(dto.categoryId());
            product.setCategory(category);
        }

        if (imageFile != null && !imageFile.isEmpty()) {
            String imageName = fileStorageService.saveImage(imageFile);
            product.setImage(imageName);
        }

        dto.applyTo(product);

        Product updatedProduct = productRepository.save(product);
        return mapToDto(updatedProduct);
    }

    @Transactional
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException(id);
        }

        productRepository.deleteById(id);
    }

    private ProductDto mapToDto(Product product) {
        return new ProductDto(
                product.getId(),
                product.getName(),
                product.getPrice(),
                product.getDescription(),
                product.getStock(),
                product.getImage(),
                product.getAvailable(),
                product.getCategory() != null ? product.getCategory().getName() : "Sin Categoría"
        );
    }
}