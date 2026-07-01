package com.utn.foodstore.service;

import com.utn.foodstore.dto.*;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.*;
import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public List<OrderDto> list() {
        return orderRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<OrderDto> listByUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException(userId);
        }

        return orderRepository.findByUser(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public OrderDto getById(Long id) {
        Order order = orderRepository.findByIdOrThrow(id);

        return mapToDto(order);
    }

    @Transactional
    public OrderDto create(OrderCreateDto dto) {
        User user = userRepository.findByIdOrThrow(dto.userId());

        List<Long> productIds = dto.details().stream().map(OrderDetailCreateDto::productId).toList();
        Map<Long, Product> productMap = productRepository.findAllById(productIds)
                .stream().collect(Collectors.toMap(Product::getId, p -> p));

        for (OrderDetailCreateDto detailDto : dto.details()) {
            Product product = productMap.get(detailDto.productId());

            if (product == null) {
                throw new ResourceNotFoundException(detailDto.productId());
            }

            if (product.getAvailable() != null && !product.getAvailable()) {
                throw new IllegalArgumentException("El producto " + product.getName() + " no está disponible para la venta");
            }

            product.reduceStock(detailDto.quantity());
        }

        Order order = Order.builder()
                .user(user)
                .paymentMethod(dto.paymentMethod())
                .status(dto.status())
                .date(LocalDate.now())
                .address(dto.address())
                .phone(dto.phone())
                .notes(dto.notes())
                .build();

        for (OrderDetailCreateDto detailDto : dto.details()) {
            Product product = productMap.get(detailDto.productId());
            order.addOrderDetail(detailDto.quantity(), product);
        }

        productRepository.saveAll(productMap.values());
        Order savedOrder = orderRepository.save(order);

        return mapToDto(savedOrder);
    }

    @Transactional
    public OrderDto update(Long id, OrderEditDto dto) {
        Order order = orderRepository.findByIdOrThrow(id);

        if (dto.status() != null) {
            Status newStatus = Status.valueOf(dto.status().toUpperCase());
            Status currentStatus = order.getStatus();

            if (currentStatus == Status.CANCELADO || currentStatus == Status.TERMINADO) {
                throw new BusinessException("No se puede cambiar el estado de este pedido");
            }

            if (newStatus == Status.CANCELADO) {
                for (OrderDetail detail : order.getDetails()) {
                    Product product = detail.getProduct();
                    if (product != null) {
                        product.setStock(product.getStock() + detail.getQuantity());
                        productRepository.save(product);
                    }
                }
            }
        }

        dto.applyTo(order);
        return mapToDto(orderRepository.save(order));
    }

    @Transactional
    public void delete(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new ResourceNotFoundException(id);
        }

        orderRepository.deleteById(id);
    }

    private OrderDto mapToDto(Order order) {
        List<OrderDetailDto> detailsDto = order.getDetails().stream()
                .map(d -> new OrderDetailDto(
                        d.getProduct() != null ? d.getProduct().getName() : "Producto Eliminado",
                        d.getQuantity(),
                        d.getUnitPrice(),
                        d.getSubtotal()
                )).collect(Collectors.toList());

        return new OrderDto(
                order.getId(),
                order.getDate(),
                order.getStatus(),
                order.getTotal(),
                order.getPaymentMethod(),
                order.getAddress(),
                order.getPhone(),
                order.getNotes(),
                detailsDto,
                order.getUser().getId(),
                order.getUser().getName(),
                order.getUser().getLastName()
        );
    }
}