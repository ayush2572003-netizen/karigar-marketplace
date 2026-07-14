package com.Fashion.Karigar;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.Fashion.Karigar"})
public class KarigarApplication {
	public static void main(String[] args) {
		SpringApplication.run(KarigarApplication.class, args);
	}
}