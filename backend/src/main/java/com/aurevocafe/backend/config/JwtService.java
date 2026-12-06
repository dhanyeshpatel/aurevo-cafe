package com.aurevocafe.backend.config;

import com.aurevocafe.backend.entity.Customer;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Date;

@Service
public class JwtService {

    private final AppProperties properties;
    private final SecretKey signingKey;

    public JwtService(AppProperties properties) {
        this.properties = properties;
        this.signingKey = deriveKey(properties.getJwtSecret());
    }

    private SecretKey deriveKey(String rawSecret) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                .digest(rawSecret.getBytes(StandardCharsets.UTF_8));
            return Keys.hmacShaKeyFor(hash);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to initialize JWT signing key", ex);
        }
    }

    public String generateToken(Customer customer) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + properties.getJwtExpirationMs());
        return Jwts.builder()
            .subject(customer.getEmail())
            .claim("cid", customer.getId())
            .claim("code", customer.getCustomerCode())
            .claim("role", customer.getRole())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
