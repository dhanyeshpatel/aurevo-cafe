package com.aurevocafe.backend;

import com.aurevocafe.backend.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class AurevoBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(AurevoBackendApplication.class, args);
	}
}
