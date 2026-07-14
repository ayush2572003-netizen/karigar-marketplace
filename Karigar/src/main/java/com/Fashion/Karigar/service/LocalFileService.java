package com.Fashion.Karigar.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class LocalFileService {

    // This creates a folder named "uploads" right inside your project directory
    private final String UPLOAD_DIR = "uploads/";

    public String uploadFile(MultipartFile file) throws IOException {
        // 1. Create the directory if it doesn't exist yet
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        // 2. Generate a random unique file name
        String originalFileName = file.getOriginalFilename();
        String extension = originalFileName != null ? originalFileName.substring(originalFileName.lastIndexOf(".")) : "";
        String uniqueFileName = UUID.randomUUID().toString() + extension;

        // 3. Save the actual file to your hard drive
        Path filePath = Paths.get(UPLOAD_DIR + uniqueFileName);
        Files.write(filePath, file.getBytes());

        // 4. Return the local URL path (e.g., "/uploads/1234-abcd.jpg")
        return "/uploads/" + uniqueFileName;
    }
}