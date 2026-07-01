package com.utn.foodstore.repository;

import com.utn.foodstore.model.Category;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends BaseRepository<Category, Long> {
}