package com.utn.foodstore.repository;

import com.utn.foodstore.model.Order;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OrderRepository extends BaseRepository<Order, Long> {
    @Query("SELECT o FROM Order o WHERE o.user.id = :userId AND o.deleted = false")
    List<Order> findByUser(@Param("userId") Long userId);
}