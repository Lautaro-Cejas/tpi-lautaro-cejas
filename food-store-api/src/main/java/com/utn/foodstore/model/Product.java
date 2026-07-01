package com.utn.foodstore.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@ToString
@EqualsAndHashCode(callSuper = true)
public class Product extends Base {

    private String name;
    private Double price;
    private String description;
    private int stock;
    private String image;
    private Boolean available;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    public boolean haveEnoughStock(Integer requestedQuantity) {
        return this.stock >= requestedQuantity;
    }

    public void reduceStock(int amountToReduce) {
        if (!haveEnoughStock(amountToReduce)) {
            throw new IllegalArgumentException("Stock insuficiente para " + this.name + ". Disponible: " + this.stock + ", Solicitado: " + amountToReduce);
        }
        this.stock -= amountToReduce;
    }
}