package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.Creation;
import com.Fashion.Karigar.model.Post;
import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.CreationRepository;
import com.Fashion.Karigar.repository.PostRepository;
import com.Fashion.Karigar.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CreationRepository creationRepository;

    public ProfileController(UserRepository userRepository, PostRepository postRepository, CreationRepository creationRepository) {
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.creationRepository = creationRepository;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }

        // Fetch only posts made by this user
        List<Post> userPosts = postRepository.findAll().stream()
                .filter(post -> post.getUser() != null && post.getUser().getUserId().equals(userId))
                .sorted((p1, p2) -> p2.getCreatedAt().compareTo(p1.getCreatedAt()))
                .collect(Collectors.toList());

        // Fetch only shop items made by this user
        List<Creation> userCreations = creationRepository.findAll().stream()
                .filter(creation -> creation.getUser() != null && creation.getUser().getUserId().equals(userId))
                .collect(Collectors.toList());

        // Package it all together
        Map<String, Object> response = new HashMap<>();
        response.put("userId", user.getUserId());
        response.put("fullName", user.getFullName() != null ? user.getFullName() : "Karigar Artisan");
        response.put("avatarUrl", user.getAvatarUrl());
        response.put("posts", userPosts);
        response.put("creations", userCreations);

        return ResponseEntity.ok(response);
    }
}
