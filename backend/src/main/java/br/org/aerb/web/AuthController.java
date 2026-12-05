package br.org.aerb.web;

import br.org.aerb.domain.Membro;
import br.org.aerb.repo.MembroRepository;
import br.org.aerb.seguranca.JwtService;
import br.org.aerb.seguranca.SecurityConfig;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class AuthController {

    public record Login(String email, String senha) {
    }

    public record Sessao(String token, Membro membro) {
    }

    public record TrocaSenha(String senhaAtual, String novaSenha) {
    }

    private final MembroRepository membros;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(MembroRepository membros, PasswordEncoder encoder, JwtService jwt) {
        this.membros = membros;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @PostMapping("/api/auth/login")
    public Sessao login(@RequestBody Login login) {
        String email = login.email() == null ? "" : login.email().trim();
        Membro m = membros.findByEmailIgnoreCase(email)
                .filter(Membro::isAtivo)
                .filter(x -> login.senha() != null && encoder.matches(login.senha(), x.getSenhaHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos"));
        return new Sessao(jwt.gerar(m), m);
    }

    @GetMapping("/api/painel/eu")
    public Membro eu() {
        return SecurityConfig.membroLogado();
    }

    @PostMapping("/api/painel/minha-senha")
    public void trocarSenha(@RequestBody TrocaSenha t) {
        Membro m = membros.findById(SecurityConfig.membroLogado().getId()).orElseThrow();
        if (t.senhaAtual() == null || !encoder.matches(t.senhaAtual(), m.getSenhaHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha atual incorreta");
        }
        if (t.novaSenha() == null || t.novaSenha().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A nova senha precisa ter pelo menos 6 caracteres");
        }
        m.setSenhaHash(encoder.encode(t.novaSenha()));
        membros.save(m);
    }
}
