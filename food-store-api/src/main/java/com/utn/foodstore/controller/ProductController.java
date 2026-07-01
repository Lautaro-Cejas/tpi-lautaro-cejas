package com.utn.foodstore.controller;

import com.utn.foodstore.dto.CategoryDto;
import com.utn.foodstore.dto.ProductCreateDto;
import com.utn.foodstore.dto.ProductDto;
import com.utn.foodstore.dto.ProductEditDto;
import com.utn.foodstore.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Productos", description = "Endpoints para la gestión de productos del catálogo")
public class ProductController {

    private final ProductService productService;

    // Ruta: GET /api/products/
    @Operation(
            summary = "Listar todos los productos",
            description = "Obtiene una lista de todos los productos activos en el sistema."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Lista de productos recuperada exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            array = @ArraySchema(schema = @Schema(implementation = ProductDto.class))
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping
    public ResponseEntity<List<ProductDto>> list() {
        return ResponseEntity.ok(productService.list());
    }

    // Ruta: GET /api/products/{productId}
    @Operation(
            summary = "Obtener producto por ID",
            description = "Obtiene los detalles completos de un producto activo específico."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Categoría obtenida exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = CategoryDto.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Categoría no encontrada",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    // Ruta: GET /api/products/category/{categoryId}
    @Operation(
            summary = "Listar productos por categoría",
            description = "Obtiene todos los productos activos que pertenecen a una categoría específica."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Lista de productos recuperada exitosamente (puede estar vacía si la categoría no tiene productos)",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ProductDto.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "La categoría especificada no existe",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<ProductDto>> listByCategory(@PathVariable Long categoryId) {
        List<ProductDto> products = productService.listByCategory(categoryId);
        return ResponseEntity.ok(products);
    }

    // Ruta: POST /api/products
    @Operation(
            summary = "Crear un nuevo producto",
            description = "Crea un producto nuevo en la base de datos. Permite la subida opcional de una imagen adjunta."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "201",
                    description = "Producto creado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ProductDto.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Errores de validación en los datos enviados",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "La categoría especificada para el producto no existe",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @PostMapping(consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<ProductDto> create(
            @Valid @RequestPart("product") ProductCreateDto dto,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        ProductDto createdProduct = productService.create(dto, image);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProduct);
    }

    // Ruta: PUT /api/products/{productId}
    @Operation(
            summary = "Actualizar producto",
            description = "Actualiza de forma total o parcial los datos de un producto. Si se envía una nueva imagen, reemplaza la anterior."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Producto actualizado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ProductDto.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Errores de validación en los datos enviados",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "El producto o la nueva categoría especificada no existen",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @PutMapping(value = "/{id}", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<ProductDto> update(
            @PathVariable Long id,
            @RequestPart("product") @Valid ProductEditDto dto,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        return ResponseEntity.ok(productService.update(id, dto, image));
    }

    // Ruta: DELETE /api/products/{productId}
    @Operation(
            summary = "Eliminar producto",
            description = "Realiza un borrado lógico del producto. Dejará de estar disponible en los listados pero mantendrá el historial."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "204",
                    description = "Producto eliminado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ProductDto.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "El producto no existe o ya fue eliminado previamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class)
                    )
            )
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}