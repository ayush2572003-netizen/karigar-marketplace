package com.Fashion.Karigar.repository;

import com.Fashion.Karigar.model.Post;
import com.Fashion.Karigar.model.PostLike;
import com.Fashion.Karigar.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PostLikeRepository extends JpaRepository<PostLike, Long> {

    // Custom method we used in PostController
    PostLike findByUserAndPost(User user, Post post);

    // --- THESE 3 METHODS FIX THE ENGAGEMENT CONTROLLER ERRORS ---

    boolean existsByUser_UserIdAndPost_PostId(Long userId, Long postId);

    PostLike findByUser_UserIdAndPost_PostId(Long userId, Long postId);

    long countByPost_PostId(Long postId);
}