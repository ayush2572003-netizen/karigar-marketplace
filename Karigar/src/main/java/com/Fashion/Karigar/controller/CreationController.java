package com.Fashion.Karigar.controller;

import com.Fashion.Karigar.model.Creation;
import com.Fashion.Karigar.model.User;
import com.Fashion.Karigar.repository.CreationRepository;
import com.Fashion.Karigar.repository.UserRepository;
import com.Fashion.Karigar.service.LocalFileService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/creations")
public class CreationController {

    private final CreationRepository creationRepository;
    private final UserRepository userRepository;
    private final LocalFileService localFileService;

    // Constructor Injection
    public CreationController(CreationRepository creationRepository,
                              UserRepository userRepository,
                              LocalFileService localFileService) {
        this.creationRepository = creationRepository;
        this.userRepository = userRepository;
        this.localFileService = localFileService;
    }

    // --- ENDPOINT TO UPLOAD A NEW PRODUCT ---
    @PostMapping
    public ResponseEntity<?> addCreation(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("file") MultipartFile file,
            Principal principal) {

        try {
            if (principal == null) {
                return ResponseEntity.status(401).body("Unauthorized: Please log in.");
            }

            User currentUser = userRepository.findByEmail(principal.getName());
            if (currentUser == null) {
                return ResponseEntity.status(404).body("User not found.");
            }

            Creation creation = new Creation();
            creation.setTitle(title);
            creation.setDescription(description);
            creation.setPrice(price);
            creation.setUser(currentUser);

            // Handle the required image upload
            if (file != null && !file.isEmpty()) {
                String fileUrl = localFileService.uploadFile(file);
                creation.setImageUrl(fileUrl);
            }

            Creation savedCreation = creationRepository.save(creation);
            return ResponseEntity.ok(savedCreation);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error uploading creation: " + e.getMessage());
        }
    }

    // --- ENDPOINT TO FETCH ALL PRODUCTS ---
    @GetMapping
    public ResponseEntity<List<Creation>> getAllCreations() {
        return ResponseEntity.ok(creationRepository.findAll());
    }
}