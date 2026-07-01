package com.utn.foodstore.config;

import com.utn.foodstore.model.User;
import com.utn.foodstore.model.enums.Role;
import com.utn.foodstore.repository.CategoryRepository;
import com.utn.foodstore.repository.ProductRepository;
import com.utn.foodstore.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class DataSeederIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void dataSeeder_Success() {
        assertTrue(userRepository.count() >= 5, "Deberían haberse creado al menos 5 usuarios");

        Optional<User> adminOpt = userRepository.findByEmail("admin@foodstore.com");
        assertTrue(adminOpt.isPresent(), "El administrador principal debe existir");

        User admin = adminOpt.get();
        assertEquals(Role.ADMIN, admin.getRole());
        assertNotNull(admin.getPassword(), "La contraseña debe estar encriptada");

        assertTrue(categoryRepository.count() >= 6, "Deberían haberse creado 6 categorías");
        assertTrue(productRepository.count() >= 18, "Deberían haberse creado al menos 18 productos");
    }
}