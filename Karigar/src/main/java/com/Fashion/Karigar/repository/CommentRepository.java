package com.Fashion.Karigar.repository;

import com.Fashion.Karigar.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    // Custom query to fetch comments for a specific post, oldest to newest
    List<Comment> findByPost_PostIdOrderByCreatedAtAsc(Long postId);
}