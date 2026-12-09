package com.sgtti.auth.service;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.sgtti.user.entity.Role;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class JwtService {

    public static final String CLAIM_ROLE = "role";
    private final JwtEncoder encoder;
    private final JwtDecoder decoder;
    private final Long expirationHours;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-hours: 1}") Long expirationHours
    ) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalArgumentException("Secret must be at least 32 bytes long");
        }
        SecretKey secretKey = new SecretKeySpec(bytes, "HmacSHA256");

        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(secretKey));
        this.decoder = NimbusJwtDecoder.withSecretKey(secretKey).macAlgorithm(MacAlgorithm.HS256).build();
        this.expirationHours = expirationHours;
    }

    public record IssuedToken(String value, Instant expiresAt) {
    }

    public IssuedToken generate(String username, Role role) {
        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant expiresAt = now.plus(expirationHours, ChronoUnit.HOURS);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(username)
                .claim(CLAIM_ROLE, role.name())
                .issuedAt(now)
                .expiresAt(expiresAt)
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new IssuedToken(token, expiresAt);
    }

    public Jwt decode(String token) {
        return decoder.decode(token);
    }

    public JwtDecoder decoder() {
        return decoder;
    }

    public JwtEncoder encoder() {
        return encoder;
    }
}
