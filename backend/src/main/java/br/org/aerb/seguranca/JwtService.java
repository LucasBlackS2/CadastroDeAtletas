package br.org.aerb.seguranca;

import br.org.aerb.domain.Membro;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey chave;
    private final long horas;

    public JwtService(@Value("${app.jwt.segredo}") String segredo,
                      @Value("${app.jwt.horas}") long horas) {
        byte[] bytes = segredo.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET precisa ter pelo menos 32 caracteres");
        }
        this.chave = Keys.hmacShaKeyFor(bytes);
        this.horas = horas;
    }

    public String gerar(Membro m) {
        Instant agora = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(m.getId()))
                .claim("cargo", m.getCargo().name())
                .issuedAt(Date.from(agora))
                .expiration(Date.from(agora.plus(horas, ChronoUnit.HOURS)))
                .signWith(chave)
                .compact();
    }

    /** Retorna o id do membro, ou null se o token for inválido ou estiver vencido. */
    public Long validar(String token) {
        try {
            Claims c = Jwts.parser().verifyWith(chave).build().parseSignedClaims(token).getPayload();
            return Long.valueOf(c.getSubject());
        } catch (Exception e) {
            return null;
        }
    }
}
