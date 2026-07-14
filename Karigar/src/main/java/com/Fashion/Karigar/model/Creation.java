package com.Fashion.Karigar.model;

import jakarta.persistence.*;

@Entity
@Table(name = "creations")
public class Creation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long creationId;

    // Changed from 'name' to 'title' to match your controller
    private String title;

    private String description;
    private Double price;

    // Added imageUrl to fix the setImageUrl error
    private String imageUrl;

    @ManyToOne
    @JoinColumn(name = "user_id", referencedColumnName = "userId", nullable = false)
    private User user;

    // --- CONSTRUCTORS ---
    public Creation() {}

    // --- MANUALLY ADDED GETTERS AND SETTERS ---
    public Long getCreationId() { return creationId; }
    public void setCreationId(Long creationId) { this.creationId = creationId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}