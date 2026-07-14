package com.Fashion.Karigar.repository;

import com.Fashion.Karigar.model.Creation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CreationRepository extends JpaRepository<Creation, Long> {

    // Automatically creates: SELECT * FROM creations WHERE user_id = ?
    List<Creation> findByUser_UserId(Long userId);
}
