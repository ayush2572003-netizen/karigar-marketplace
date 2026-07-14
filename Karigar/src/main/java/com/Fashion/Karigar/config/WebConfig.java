package com.Fashion.Karigar.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Tell Spring: "If a URL starts with /uploads/, look inside the local uploads/ folder!"
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}