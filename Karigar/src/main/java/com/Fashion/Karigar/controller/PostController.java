package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.Comment;
import com.Fashion.Karigar.model.Creation;
import com.Fashion.Karigar.model.Post;
import com.Fashion.Karigar.model.PostLike;
import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.CommentRepository;
import com.Fashion.Karigar.repository.CreationRepository;
import com.Fashion.Karigar.repository.PostLikeRepository;
import com.Fashion.Karigar.repository.PostRepository;
import com.Fashion.Karigar.repository.UserRepository;
import com.Fashion.Karigar.service.LocalFileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final LocalFileService localFileService;
    private final PostLikeRepository postLikeRepository;
    private final CreationRepository creationRepository;
    private final CommentRepository commentRepository; // New dependency

    public PostController(PostRepository postRepository,
                          UserRepository userRepository,
                          LocalFileService localFileService,
                          PostLikeRepository postLikeRepository,
                          CreationRepository creationRepository,
                          CommentRepository commentRepository) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.localFileService = localFileService;
        this.postLikeRepository = postLikeRepository;
        this.creationRepository = creationRepository;
        this.commentRepository = commentRepository;
    }

    @PostMapping
    public ResponseEntity<?> createPost(
            @RequestParam("caption") String caption,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "creationId", required = false) Long creationId,
            Principal principal) {

        try {
            if (principal == null) return ResponseEntity.status(401).body("Unauthorized");
            User currentUser = userRepository.findByEmail(principal.getName());
            if (currentUser == null) return ResponseEntity.status(404).body("User not found.");

            Post newPost = new Post();
            newPost.setCaption(caption);
            newPost.setUser(currentUser);
            newPost.setCreatedAt(LocalDateTime.now());

            if (file != null && !file.isEmpty()) {
                String fileUrl = localFileService.uploadFile(file);
                newPost.setMediaUrl(fileUrl);
            }

            if (creationId != null) {
                Creation taggedCreation = creationRepository.findById(creationId).orElse(null);
                newPost.setTaggedCreation(taggedCreation);
            }

            return ResponseEntity.ok(postRepository.save(newPost));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error creating post: " + e.getMessage());
        }
    }

    @GetMapping("/feed")
    public ResponseEntity<List<Post>> getFeed() {
        List<Post> allPosts = postRepository.findAll();
        allPosts.sort((p1, p2) -> p2.getCreatedAt().compareTo(p1.getCreatedAt()));
        return ResponseEntity.ok(allPosts);
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<?> toggleLike(@PathVariable Long postId, Principal principal) {
        if (principal == null) return ResponseEntity.status(401).body("Unauthorized");
        User currentUser = userRepository.findByEmail(principal.getName());
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null) return ResponseEntity.status(404).body("Post not found");

        PostLike existingLike = postLikeRepository.findByUserAndPost(currentUser, post);
        if (existingLike != null) {
            postLikeRepository.delete(existingLike);
            return ResponseEntity.ok("Unliked");
        } else {
            PostLike newLike = new PostLike();
            newLike.setUser(currentUser);
            newLike.setPost(post);
            postLikeRepository.save(newLike);
            return ResponseEntity.ok("Liked");
        }
    }

    // --- NEW: COMMENTS API ---

    @PostMapping("/{postId}/comments")
    public ResponseEntity<?> addComment(@PathVariable Long postId, @RequestBody Map<String, String> payload, Principal principal) {
        if (principal == null) return ResponseEntity.status(401).body("Unauthorized");
        User user = userRepository.findByEmail(principal.getName());
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null) return ResponseEntity.status(404).body("Post not found");

        Comment comment = new Comment();
        comment.setContent(payload.get("content"));
        comment.setPost(post);
        comment.setUser(user);
        commentRepository.save(comment);

        return ResponseEntity.ok("Comment added");
    }

    @GetMapping("/{postId}/comments")
    public ResponseEntity<?> getComments(@PathVariable Long postId) {
        List<Comment> comments = commentRepository.findByPost_PostIdOrderByCreatedAtAsc(postId);

        // Map the data cleanly to avoid infinite recursion loops in JSON
        List<Map<String, Object>> response = new ArrayList<>();
        for (Comment c : comments) {
            Map<String, Object> map = new HashMap<>();
            map.put("commentId", c.getCommentId());
            map.put("content", c.getContent());
            map.put("authorName", c.getUser() != null && c.getUser().getFullName() != null ? c.getUser().getFullName() : "Unknown User");
            map.put("createdAt", c.getCreatedAt());
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }
}