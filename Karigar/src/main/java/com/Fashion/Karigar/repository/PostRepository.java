package com.Fashion.Karigar.repository;

import com.Fashion.Karigar.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findAllByOrderByCreatedAtDesc();

    // New method to fetch posts from specific users
    List<Post> findByUser_UserIdInOrderByCreatedAtDesc(List<Long> userIds);
}
