package com.utn.foodstore.model;

import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.model.enums.PaymentMethod;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(exclude = {"details", "user"})
@EqualsAndHashCode(callSuper = true, exclude = {"details", "user"})
@Table(name = "orders")
public class Order extends Base implements Calculable {

    private java.time.LocalDate date;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Builder.Default
    private Double total = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method")
    private PaymentMethod paymentMethod;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private String phone;

    @Column(length = 500)
    private String notes;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderDetail> details = new ArrayList<>();

    @Override
    public void calcularTotal() {
        this.total = details.stream()
                .mapToDouble(OrderDetail::getSubtotal)
                .sum();
    }

    public void addOrderDetail(int quantity, Product product) {
        OrderDetail existing = this.findOrderDetailByProduct(product);

        if (existing != null) {
            existing.setQuantity(existing.getQuantity() + quantity);
            existing.calcularSubtotal();
        } else {
            OrderDetail detail = OrderDetail.builder()
                    .quantity(quantity)
                    .product(product)
                    .unitPrice(product.getPrice())
                    .order(this)
                    .build();
            detail.calcularSubtotal();
            this.details.add(detail);
        }

        calcularTotal();
    }

    public OrderDetail findOrderDetailByProduct(Product product) {
        if (product == null || product.getId() == null) return null;

        return this.details.stream()
                .filter(detail -> detail.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);
    }

    public void deleteOrderDetailByProduct(Product product) {
        if (product == null || product.getId() == null) return;

        boolean isRemoved = this.details.removeIf(detail -> detail.getProduct().getId().equals(product.getId()));

        if (isRemoved) {
            calcularTotal();
        }
    }
}