package com.utn.foodstore.repository;

import com.utn.foodstore.model.OrderDetail;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderDetailRepository extends BaseRepository<OrderDetail, Long> {
}