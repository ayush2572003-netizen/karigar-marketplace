package com.Fashion.Karigar.service;

import com.Fashion.Karigar.model.Creation;
import com.Fashion.Karigar.model.Post;
import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.CreationRepository;
import com.Fashion.Karigar.repository.PostRepository;
import com.Fashion.Karigar.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PostService {

    @Autowired
    private PostRepository postRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private CreationRepository creationRepository;

    public Post createPost(Long userId, Long creationId, Post post) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            post.setUser(userOpt.get());
            if (creationId != null) {
                Optional<Creation> creationOpt = creationRepository.findById(creationId);
                creationOpt.ifPresent(post::setTaggedCreation);
            }
            return postRepository.save(post);
        } else {
            throw new RuntimeException("User not found.");
        }
    }

    public List<Post> getAllPostsForFeed() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

//    public List<Post> getFollowingFeed(Long userId) {
//        List<Follow> follows = followRepository.findByFollower_UserId(userId);
//        List<Long> followingIds = follows.stream()
//                .map(f -> f.getCreatorProfile().getUser().getUserId())
//                .collect(Collectors.toList());
//
//        if (followingIds.isEmpty()) return List.of();
//        return postRepository.findByUser_UserIdInOrderByCreatedAtDesc(followingIds);
//    }
}
