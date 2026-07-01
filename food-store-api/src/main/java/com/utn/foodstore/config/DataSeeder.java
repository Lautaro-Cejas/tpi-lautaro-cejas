package com.utn.foodstore.config;

import com.utn.foodstore.model.*;
import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.model.enums.Role;
import com.utn.foodstore.repository.*;
import com.utn.foodstore.security.CustomPasswordEncoder;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;

import lombok.extern.slf4j.Slf4j;

import java.time.LocalDate;
import java.util.List;

@Configuration
@Slf4j
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            CustomPasswordEncoder passwordEncoder) {

        return args -> {
            // Si no hay usuarios, asumimos que la base de datos está vacía y la poblamos
            if (userRepository.count() == 0) {

                log.info("Seedeando la base de datos con contraseñas encriptadas...");

                // --- 1. CREACIÓN DE USUARIOS ---

                // Admins
                User admin1 = User.builder().name("Admin").lastName("Principal").email("admin@foodstore.com").phone("3881111111")
                        .password(passwordEncoder.encode("admin123")).role(Role.ADMIN).build();
                User admin2 = User.builder().name("Laura").lastName("Gómez").email("laura@foodstore.com").phone("3882222222")
                        .password(passwordEncoder.encode("admin123")).role(Role.ADMIN).build();

                // Clientes
                User user1 = User.builder().name("Juan").lastName("Pérez").email("juan@test.com").phone("3881234567")
                        .password(passwordEncoder.encode("123456")).role(Role.USUARIO).build();
                User user2 = User.builder().name("María").lastName("López").email("maria@test.com").phone("3889876543")
                        .password(passwordEncoder.encode("123456")).role(Role.USUARIO).build();
                User user3 = User.builder().name("Carlos").lastName("Mendoza").email("carlos@test.com").phone("3885554433")
                        .password(passwordEncoder.encode("123456")).role(Role.USUARIO).build();

                userRepository.saveAll(List.of(admin1, admin2, user1, user2, user3));


                // --- 2. CREACIÓN DE CATEGORÍAS ---

                Category catBurgers = Category.builder().name("Hamburguesas").description("Las mejores hamburguesas de Palpalá").build();
                Category catPizzas = Category.builder().name("Pizzas").description("Pizzas a la piedra y media masa").build();
                Category catSalads = Category.builder().name("Ensaladas").description("Frescas y saludables").build();
                Category catEmpanadas = Category.builder().name("Empanadas").description("Clásicas fritas y al horno").build();
                Category catBeverages = Category.builder().name("Bebidas").description("Gaseosas, aguas y jugos naturales").build();
                Category catDesserts = Category.builder().name("Postres").description("El toque dulce para terminar").build();

                categoryRepository.saveAll(List.of(catBurgers, catPizzas, catSalads, catEmpanadas, catBeverages, catDesserts));


                // --- 3. CREACIÓN DE PRODUCTOS ---

                // Bebidas
                Product pWater = Product.builder().name("Agua Mineral 350ml").description("Agua mineral sin gas").price(1500.0).stock(50).image("agua_mineral.webp").available(true).category(catBeverages).build();
                Product pCoca = Product.builder().name("Coca Cola 500ml").description("Gaseosa sabor cola").price(2000.0).stock(50).image("coca_cola.webp").available(true).category(catBeverages).build();
                Product pJuice = Product.builder().name("Jugo de Naranja").description("Vaso de jugo de naranja recién exprimido").price(1800.0).stock(20).image("jugo_de_naranja.webp").available(true).category(catBeverages).build();

                // Postres
                Product pBrownie = Product.builder().name("Brownie").description("Brownie casero de chocolate con nueces").price(3500.0).stock(15).image("brownie.webp").available(true).category(catDesserts).build();
                Product pIceCream = Product.builder().name("Helado").description("Dos bochas de helado artesanal").price(3000.0).stock(20).image("helado.webp").available(true).category(catDesserts).build();
                Product pRogel = Product.builder().name("Torta Rogel").description("Porción de torta rogel con abundante dulce de leche").price(4000.0).stock(10).image("torta_rogel.webp").available(true).category(catDesserts).build();

                // Empanadas
                Product pEmpanadas = Product.builder().name("Empanadas (Docena)").description("Docena de empanadas de carne cortada a cuchillo").price(9000.0).stock(30).image("empanadas.webp").available(true).category(catEmpanadas).build();

                // Ensaladas
                Product pCaprese = Product.builder().name("Ensalada Caprese").description("Tomate, mozzarella fresca, albahaca y oliva").price(5500.0).stock(15).image("ensalada_caprese.webp").available(true).category(catSalads).build();
                Product pCaesar = Product.builder().name("Ensalada César").description("Lechuga, pollo, crutones, parmesano y aderezo césar").price(6500.0).stock(15).image("ensalada_cesar.webp").available(true).category(catSalads).build();
                Product pMix = Product.builder().name("Ensalada Mixta").description("Clásica de lechuga, tomate y cebolla").price(4500.0).stock(20).image("ensalada_mixta.webp").available(true).category(catSalads).build();

                // Hamburguesas
                Product pBbqBacon = Product.builder().name("Hamburguesa BBQ Bacon").description("Medallón, panceta, cheddar y salsa BBQ").price(7500.0).stock(25).image("hamburguesa_bbq_bacon.webp").available(true).category(catBurgers).build();
                Product pClassic = Product.builder().name("Hamburguesa Clásica").description("Medallón, lechuga, tomate y queso").price(6000.0).stock(30).image("hamburguesa_clasica.webp").available(true).category(catBurgers).build();
                Product pCrispy = Product.builder().name("Hamburguesa Crispy Chicken").description("Pollo frito crispy, lechuga y mayonesa").price(7000.0).stock(20).image("hamburguesa_crispy_chicken.webp").available(true).category(catBurgers).build();
                Product pVeggie = Product.builder().name("Hamburguesa Veggie").description("Medallón de lentejas, rúcula y tomate confitado").price(6500.0).stock(15).image("hamburguesa_veggie.webp").available(true).category(catBurgers).build();

                // Pizzas
                Product p4Quesos = Product.builder().name("Pizza 4 Quesos").description("Mozzarella, roquefort, provolone y parmesano").price(11000.0).stock(15).image("pizza_4_quesos.webp").available(true).category(catPizzas).build();
                Product pFugazzeta = Product.builder().name("Pizza Fugazzeta").description("Mozzarella y abundante cebolla").price(10000.0).stock(20).image("pizza_fugazzeta.webp").available(true).category(catPizzas).build();
                Product pMuzzarella = Product.builder().name("Pizza Muzzarella").description("Clásica con salsa de tomate, mozzarella y orégano").price(8500.0).stock(30).image("pizza_muzzarella.webp").available(true).category(catPizzas).build();
                Product pNapolitana = Product.builder().name("Pizza Napolitana").description("Mozzarella, rodajas de tomate y ajo").price(9500.0).stock(20).image("pizza_napolitana.webp").available(true).category(catPizzas).build();

                productRepository.saveAll(List.of(
                        pWater, pCoca, pJuice, pBrownie, pIceCream, pRogel, pEmpanadas,
                        pCaprese, pCaesar, pMix, pBbqBacon, pClassic, pCrispy, pVeggie,
                        p4Quesos, pFugazzeta, pMuzzarella, pNapolitana
                ));


                // --- 4. CREACIÓN DE PEDIDOS HISTÓRICOS ---

                Order order1 = Order.builder().user(user1).date(LocalDate.now().minusDays(2)).status(Status.TERMINADO).paymentMethod(PaymentMethod.EFECTIVO)
                        .address("Av. San Martín 123").phone("3881234567").notes("Tocar timbre 2 veces").build();
                order1.addOrderDetail(2, pClassic);
                order1.addOrderDetail(2, pCoca);
                orderRepository.save(order1);

                Order order2 = Order.builder().user(user2).date(LocalDate.now().minusDays(1)).status(Status.CONFIRMADO).paymentMethod(PaymentMethod.TRANSFERENCIA)
                        .address("Calle Belgrano 456").phone("3889876543").notes("Sin cebolla por favor").build();
                order2.addOrderDetail(1, pMuzzarella);
                order2.addOrderDetail(1, pFugazzeta);
                order2.addOrderDetail(2, pWater);
                orderRepository.save(order2);

                Order order3 = Order.builder().user(user3).date(LocalDate.now()).status(Status.PENDIENTE).paymentMethod(PaymentMethod.TARJETA)
                        .address("Barrio San José, Mz 2 Lote 5").phone("3885554433").notes("").build();
                order3.addOrderDetail(1, pCaesar);
                order3.addOrderDetail(1, pJuice);
                order3.addOrderDetail(1, pBrownie);
                orderRepository.save(order3);

                log.info("Base de datos poblada con éxito.");
            }
        };
    }
}