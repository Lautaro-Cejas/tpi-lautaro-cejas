package com.utn.foodstore.repository;

import com.utn.foodstore.model.Product;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends BaseRepository<Product, Long> {

    @Query("SELECT p FROM Product p WHERE p.category.id = :categoryId AND p.deleted = false")
    List<Product> findByCategory(@Param("categoryId") Long categoryId);
}