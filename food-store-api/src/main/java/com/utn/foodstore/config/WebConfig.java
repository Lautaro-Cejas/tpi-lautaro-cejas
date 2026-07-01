package com.utn.foodstore.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Mapea la URL a la carpeta física en la raíz de tu proyecto Spring
        registry.addResourceHandler("/api/images/productos/**")
                .addResourceLocations("file:uploads/img/productos/");
    }
}