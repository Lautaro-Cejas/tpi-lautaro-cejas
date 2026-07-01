package com.utn.foodstore.repository;

import com.utn.foodstore.model.User;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends BaseRepository<User, Long> {

    // Spring crea la consulta "SELECT * FROM usuario WHERE email = ?" automáticamente
    Optional<User> findByEmail(String email);
}