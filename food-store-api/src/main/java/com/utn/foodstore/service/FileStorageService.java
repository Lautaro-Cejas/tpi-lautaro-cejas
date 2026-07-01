package com.utn.foodstore.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    private final String uploadDir = "uploads/img/productos/";

    public String saveImage(MultipartFile archivo) {
        try {
            Path directoryRoute = Paths.get(uploadDir);
            if (!Files.exists(directoryRoute)) {
                Files.createDirectories(directoryRoute);
            }

            String originalName = archivo.getOriginalFilename();
            String extension = originalName != null ? originalName.substring(originalName.lastIndexOf(".")) : ".jpg";
            String fileName = UUID.randomUUID().toString() + extension;

            Path fileRoute = directoryRoute.resolve(fileName);
            Files.copy(archivo.getInputStream(), fileRoute, StandardCopyOption.REPLACE_EXISTING);

            return fileName;

        } catch (IOException e) {
            throw new RuntimeException("Error al guardar la imagen en el servidor", e);
        }
    }
}