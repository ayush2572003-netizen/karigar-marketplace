package com.Fashion.Karigar.repository;

import com.Fashion.Karigar.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Spring Data JPA automatically implements this method based on the name
    User findByEmail(String email);

}