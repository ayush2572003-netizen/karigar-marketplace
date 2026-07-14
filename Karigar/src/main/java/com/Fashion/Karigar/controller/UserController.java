package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.UserRepository;
import com.Fashion.Karigar.service.LocalFileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final LocalFileService localFileService;

    public UserController(UserRepository userRepository, LocalFileService localFileService) {
        this.userRepository = userRepository;
        this.localFileService = localFileService;
    }

    // --- FETCH CURRENT LOGGED-IN USER ---
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }
        User user = userRepository.findByEmail(principal.getName());
        if (user == null) {
            return ResponseEntity.status(404).body("User not found");
        }
        return ResponseEntity.ok(user);
    }

    // --- UPDATE USER PROFILE ---
    @PostMapping("/update")
    public ResponseEntity<?> updateUserProfile(
            @RequestParam("fullName") String fullName,
            @RequestParam(value = "file", required = false) MultipartFile file,
            Principal principal) {

        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            User user = userRepository.findByEmail(principal.getName());
            if (user == null) {
                return ResponseEntity.status(404).body("User not found");
            }

            // Update the name
            user.setFullName(fullName);

            // Update the avatar if a new file was uploaded
            if (file != null && !file.isEmpty()) {
                String fileUrl = localFileService.uploadFile(file);
                user.setAvatarUrl(fileUrl);
            }

            userRepository.save(user);
            return ResponseEntity.ok(user);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error updating profile: " + e.getMessage());
        }
    }
}