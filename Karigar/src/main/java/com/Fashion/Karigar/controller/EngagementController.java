package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.Comment;
import com.Fashion.Karigar.model.Post;
import com.Fashion.Karigar.model.PostLike;
import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.CommentRepository;
import com.Fashion.Karigar.repository.PostLikeRepository;
import com.Fashion.Karigar.repository.PostRepository;
import com.Fashion.Karigar.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/engagement")
public class EngagementController {

    @Autowired
    private PostLikeRepository postLikeRepository;
    @Autowired
    private CommentRepository commentRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PostRepository postRepository;

    // --- LIKES API ---
    @PostMapping("/like/{postId}/{userId}")
    public String toggleLike(@PathVariable Long postId, @PathVariable Long userId) {
        // If they already liked it, clicking again removes the like (Unlike)
        if (postLikeRepository.existsByUser_UserIdAndPost_PostId(userId, postId)) {
            PostLike existingLike = postLikeRepository.findByUser_UserIdAndPost_PostId(userId, postId);
            postLikeRepository.delete(existingLike);
            return "Post unliked";
        }

        // Otherwise, add a new like
        Optional<User> user = userRepository.findById(userId);
        Optional<Post> post = postRepository.findById(postId);

        if (user.isPresent() && post.isPresent()) {
            PostLike newLike = new PostLike();
            newLike.setUser(user.get());
            newLike.setPost(post.get());
            postLikeRepository.save(newLike);
            return "Post liked";
        }
        return "Error liking post";
    }

    @GetMapping("/likes/{postId}")
    public long getLikeCount(@PathVariable Long postId) {
        return postLikeRepository.countByPost_PostId(postId);
    }

    // --- COMMENTS API ---
    @PostMapping("/comment/{postId}/{userId}")
    public Comment addComment(@PathVariable Long postId, @PathVariable Long userId, @RequestBody Comment comment) {
        Optional<User> user = userRepository.findById(userId);
        Optional<Post> post = postRepository.findById(postId);

        if (user.isPresent() && post.isPresent()) {
            comment.setUser(user.get());
            comment.setPost(post.get());
            return commentRepository.save(comment);
        }
        throw new RuntimeException("Post or User not found");
    }

    @GetMapping("/comments/{postId}")
    public List<Comment> getComments(@PathVariable Long postId) {
        return commentRepository.findByPost_PostIdOrderByCreatedAtAsc(postId);
    }
}
