package br.org.aerb.web;

import br.org.aerb.domain.Atleta;
import br.org.aerb.domain.Membro;
import br.org.aerb.domain.Viagem;
import br.org.aerb.domain.ViagemAtleta;
import br.org.aerb.repo.AtletaRepository;
import br.org.aerb.repo.ViagemAtletaRepository;
import br.org.aerb.repo.ViagemRepository;
import br.org.aerb.seguranca.SecurityConfig;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Viagens e autorizações. O atleta só fica liberado com a assinatura
 * dos pais E da diretoria do clube (presidente ou vice).
 */
@RestController
@RequestMapping("/api/painel/viagens")
public class ViagemController {

    public record Inscricao(Long atletaId) {
    }

    private final ViagemRepository viagens;
    private final ViagemAtletaRepository inscritos;
    private final AtletaRepository atletas;

    public ViagemController(ViagemRepository viagens, ViagemAtletaRepository inscritos, AtletaRepository atletas) {
        this.viagens = viagens;
        this.inscritos = inscritos;
        this.atletas = atletas;
    }

    @GetMapping
    public List<Viagem> listar() {
        return viagens.findAllByOrderByIdaDesc();
    }

    @GetMapping("/{id}")
    public Viagem buscar(@PathVariable Long id) {
        return achar(id);
    }

    @PostMapping
    public Viagem criar(@RequestBody Viagem v) {
        if (v.getTorneio() == null || v.getTorneio().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o torneio");
        }
        v.setId(null);
        v.getAtletas().clear();
        return viagens.save(v);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        viagens.delete(achar(id));
    }

    @Transactional
    @PostMapping("/{id}/atletas")
    public Viagem inscrever(@PathVariable Long id, @RequestBody Inscricao dados) {
        Viagem v = achar(id);
        Atleta a = atletas.findById(dados.atletaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Atleta não encontrado"));
        boolean jaInscrito = v.getAtletas().stream().anyMatch(x -> x.getAtleta().getId().equals(a.getId()));
        if (jaInscrito) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Este atleta já está nesta viagem");
        }
        ViagemAtleta va = new ViagemAtleta();
        va.setViagem(v);
        va.setAtleta(a);
        v.getAtletas().add(va);
        return viagens.save(v);
    }

    @Transactional
    @DeleteMapping("/{id}/atletas/{inscricaoId}")
    public Viagem remover(@PathVariable Long id, @PathVariable Long inscricaoId) {
        Viagem v = achar(id);
        v.getAtletas().removeIf(x -> x.getId().equals(inscricaoId));
        return viagens.save(v);
    }

    /** Marca (ou desmarca) que os pais assinaram a autorização. */
    @Transactional
    @PostMapping("/inscricoes/{inscricaoId}/pais")
    public ViagemAtleta assinaturaPais(@PathVariable Long inscricaoId) {
        ViagemAtleta va = acharInscricao(inscricaoId);
        va.setAssinaturaPais(!va.isAssinaturaPais());
        va.setAssinaturaPaisEm(va.isAssinaturaPais() ? LocalDateTime.now() : null);
        return inscritos.save(va);
    }

    /** Assinatura da diretoria: só presidente ou vice. */
    @Transactional
    @PostMapping("/inscricoes/{inscricaoId}/diretoria")
    public ViagemAtleta assinaturaDiretoria(@PathVariable Long inscricaoId) {
        Membro m = SecurityConfig.exigirPresidenteOuVice();
        ViagemAtleta va = acharInscricao(inscricaoId);
        if (va.isAssinaturaDiretoria()) {
            va.setAssinaturaDiretoria(false);
            va.setDiretoriaNome(null);
            va.setDiretoriaCargo(null);
            va.setAssinaturaDiretoriaEm(null);
        } else {
            va.setAssinaturaDiretoria(true);
            va.setDiretoriaNome(m.getNome());
            va.setDiretoriaCargo(m.getCargo() == Membro.Cargo.PRESIDENTE ? "Presidente" : "Vice-presidente");
            va.setAssinaturaDiretoriaEm(LocalDateTime.now());
        }
        return inscritos.save(va);
    }

    private Viagem achar(Long id) {
        return viagens.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Viagem não encontrada"));
    }

    private ViagemAtleta acharInscricao(Long id) {
        return inscritos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
