package com.utn.foodstore.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "order_detail")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString(exclude = "order")
@EqualsAndHashCode(callSuper = true, exclude = "order")
public class OrderDetail extends Base {
    private int quantity;

    @Builder.Default
    private Double subtotal = 0.0;

    @Column(name = "unit_price")
    private Double unitPrice;

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    public void calcularSubtotal() {
        if (this.unitPrice != null) {
            this.subtotal = this.unitPrice * this.quantity;
        } else if (this.product != null) {
            this.subtotal = this.product.getPrice() * this.quantity;
        }
    }
}