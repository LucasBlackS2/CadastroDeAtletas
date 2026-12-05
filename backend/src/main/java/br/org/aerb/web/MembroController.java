package br.org.aerb.web;

import br.org.aerb.domain.Membro;
import br.org.aerb.repo.MembroRepository;
import br.org.aerb.seguranca.SecurityConfig;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Membros da diretoria (os logins do painel). */
@RestController
@RequestMapping("/api/painel/membros")
public class MembroController {

    public record NovoMembro(String nome, String email, String senha, Membro.Cargo cargo) {
    }

    private final MembroRepository membros;
    private final PasswordEncoder encoder;

    public MembroController(MembroRepository membros, PasswordEncoder encoder) {
        this.membros = membros;
        this.encoder = encoder;
    }

    @GetMapping
    public List<Membro> listar() {
        return membros.findAll().stream().filter(Membro::isAtivo).toList();
    }

    @PostMapping
    public Membro cadastrar(@RequestBody NovoMembro dados) {
        SecurityConfig.exigirPresidenteOuVice();
        if (dados.nome() == null || dados.nome().isBlank() || dados.email() == null || dados.email().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe nome e e-mail");
        }
        if (dados.senha() == null || dados.senha().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha precisa ter pelo menos 6 caracteres");
        }
        if (dados.cargo() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha o cargo");
        }
        String email = dados.email().trim().toLowerCase();
        Membro m = membros.findByEmailIgnoreCase(email).orElse(null);
        if (m != null && m.isAtivo()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Já existe um membro com este e-mail");
        }
        if (m == null) {
            m = new Membro();
        }
        m.setNome(dados.nome().trim());
        m.setEmail(email);
        m.setSenhaHash(encoder.encode(dados.senha()));
        m.setCargo(dados.cargo());
        m.setAtivo(true);
        return membros.save(m);
    }

    @DeleteMapping("/{id}")
    public void remover(@PathVariable Long id) {
        Membro eu = SecurityConfig.exigirPresidenteOuVice();
        if (eu.getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Você não pode remover o seu próprio login");
        }
        Membro m = membros.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        m.setAtivo(false);
        membros.save(m);
    }
}
