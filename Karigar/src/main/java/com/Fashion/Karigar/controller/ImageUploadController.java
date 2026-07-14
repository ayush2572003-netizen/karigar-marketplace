package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.UserRepository;
import com.Fashion.Karigar.service.LocalFileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/media")
public class ImageUploadController {

    @Autowired
    private LocalFileService localFileService; // Swapped to local service!

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/upload-avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("file") MultipartFile file) {

        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principal instanceof UserDetails)) {
            return ResponseEntity.status(401).body("Unauthorized upload attempt.");
        }

        String currentUsername = ((UserDetails) principal).getUsername();
        User currentUser = userRepository.findByEmail(currentUsername);

        if (currentUser == null) {
            return ResponseEntity.status(404).body("User not found.");
        }

        try {
            // Save to hard drive and get local URL
            String localUrl = localFileService.uploadFile(file);

            currentUser.setAvatarUrl(localUrl);
            userRepository.save(currentUser);

            return ResponseEntity.ok(localUrl);

        } catch (Exception e) {
            System.out.println("UPLOAD CRASH: " + e.getMessage());
            return ResponseEntity.status(500).body("Failed to upload image: " + e.getMessage());
        }
    }
}