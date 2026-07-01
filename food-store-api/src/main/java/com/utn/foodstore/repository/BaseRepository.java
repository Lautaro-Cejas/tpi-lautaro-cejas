package com.utn.foodstore.repository;

import com.utn.foodstore.model.Base;
import com.utn.foodstore.exception.ResourceNotFoundException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.NoRepositoryBean;
import org.springframework.transaction.annotation.Transactional;

import java.io.Serializable;
import java.util.List;
import java.util.Optional;

@NoRepositoryBean
public interface BaseRepository<E extends Base, ID extends Serializable> extends JpaRepository<E, ID> {
    @Query("SELECT e FROM #{#entityName} e WHERE e.deleted = false")
    List<E> findAllByDeletedFalse();

    @Query("SELECT e FROM #{#entityName} e WHERE e.id = ?1 AND e.deleted = false")
    Optional<E> findByIdAndDeletedFalse(ID id);

    @Override
    default List<E> findAll() {
        return findAllByDeletedFalse();
    }

    default E findByIdOrThrow(ID id) {
        return findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException(id));
    }

    @Override
    @Query("SELECT e FROM #{#entityName} e WHERE e.id IN ?1 AND e.deleted = false")
    List<E> findAllById(Iterable<ID> ids);

    @Override
    @Transactional
    @Modifying
    @Query("UPDATE #{#entityName} e SET e.deleted = true WHERE e.id = ?1")
    void deleteById(ID id);
}