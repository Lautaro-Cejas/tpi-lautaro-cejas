package com.utn.foodstore.service;

import com.utn.foodstore.dto.CategoryCreateDto;
import com.utn.foodstore.dto.CategoryDto;
import com.utn.foodstore.dto.CategoryEditDto;
import com.utn.foodstore.dto.UserDto;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.Category;
import com.utn.foodstore.model.User;
import com.utn.foodstore.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryDto> list() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getDescription()))
                .collect(Collectors.toList());
    }

    public CategoryDto getById(Long id) {
        Category category = categoryRepository.findByIdOrThrow(id);

        return mapToDto(category);
    }

    @Transactional
    public CategoryDto create(CategoryCreateDto dto) {
        Category category = Category.builder()
                .name(dto.name())
                .description(dto.description())
                .build();

        Category savedCategory = categoryRepository.save(category);

        return mapToDto(savedCategory);
    }

    @Transactional
    public CategoryDto update(Long id, CategoryEditDto dto) {
        Category category = categoryRepository.findByIdOrThrow(id);

        dto.applyTo(category);

        Category updatedCategory = categoryRepository.save(category);

        return mapToDto(updatedCategory);
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException(id);
        }

        categoryRepository.deleteById(id);
    }

    private CategoryDto mapToDto(Category category) {
        return new CategoryDto(
                category.getId(),
                category.getName(),
                category.getDescription()
        );
    }
}