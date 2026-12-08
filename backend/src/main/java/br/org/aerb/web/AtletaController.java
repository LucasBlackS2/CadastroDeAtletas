package br.org.aerb.web;

import br.org.aerb.domain.Atleta;
import br.org.aerb.domain.Pagamento;
import br.org.aerb.domain.Punicao;
import br.org.aerb.repo.AtletaRepository;
import br.org.aerb.repo.PagamentoRepository;
import br.org.aerb.repo.PunicaoRepository;
import br.org.aerb.repo.ViagemAtletaRepository;
import br.org.aerb.servico.MensalidadeService;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

/** Cadastro de atletas e punições. Só a diretoria acessa (/api/painel). */
@RestController
@RequestMapping("/api/painel")
public class AtletaController {

    public record NovaPunicao(Long atletaId, Punicao.Tipo tipo, Integer torneiosFora, String motivo) {
    }

    private final AtletaRepository atletas;
    private final PunicaoRepository punicoes;
    private final ViagemAtletaRepository viagemAtletas;
    private final PagamentoRepository pagamentos;
    private final MensalidadeService mensalidade;

    public AtletaController(AtletaRepository atletas, PunicaoRepository punicoes,
                            ViagemAtletaRepository viagemAtletas, PagamentoRepository pagamentos,
                            MensalidadeService mensalidade) {
        this.atletas = atletas;
        this.punicoes = punicoes;
        this.viagemAtletas = viagemAtletas;
        this.pagamentos = pagamentos;
        this.mensalidade = mensalidade;
    }

    @GetMapping("/atletas")
    public List<Atleta> listar() {
        // Garante que os atrasos estão em dia mesmo se o servidor ficou dormindo
        mensalidade.atualizarTodos();
        return atletas.findAllByOrderByNomeAsc();
    }

    @GetMapping("/atletas/{id}")
    public Atleta buscar(@PathVariable Long id) {
        return achar(id);
    }

    @PostMapping("/atletas")
    public Atleta criar(@RequestBody Atleta a) {
        validar(a);
        a.setId(null);
        mensalidade.prepararNovo(a);
        return atletas.save(a);
    }

    @PutMapping("/atletas/{id}")
    public Atleta atualizar(@PathVariable Long id, @RequestBody Atleta dados) {
        validar(dados);
        Atleta a = achar(id);
        BeanUtils.copyProperties(dados, a, "id", "ultimoMesPago", "mensalidade");
        mensalidade.recalcular(a);
        return atletas.save(a);
    }

    @PostMapping("/atletas/{id}/mensalidade")
    public Atleta alternarMensalidade(@PathVariable Long id) {
        Atleta a = achar(id);
        mensalidade.alternar(a);
        return atletas.save(a);
    }

    @PostMapping("/atletas/{id}/liberar")
    public Atleta liberar(@PathVariable Long id) {
        Atleta a = achar(id);
        a.setSituacao(Atleta.Situacao.ATIVO);
        return atletas.save(a);
    }

    @Transactional
    @DeleteMapping("/atletas/{id}")
    public void excluir(@PathVariable Long id) {
        Atleta a = achar(id);
        punicoes.deleteByAtletaId(id);
        viagemAtletas.deleteByAtletaId(id);
        for (Pagamento p : pagamentos.findAll()) {
            if (p.getAtleta() != null && p.getAtleta().getId().equals(id)) {
                p.setAtleta(null);
                pagamentos.save(p);
            }
        }
        atletas.delete(a);
    }

    @GetMapping("/punicoes")
    public List<Punicao> punicoes() {
        return punicoes.findAllByOrderByDataDescIdDesc();
    }

    @Transactional
    @PostMapping("/punicoes")
    public Punicao registrar(@RequestBody NovaPunicao dados) {
        if (dados.atletaId() == null || dados.tipo() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escolha o atleta e o tipo de punição");
        }
        Atleta a = achar(dados.atletaId());
        Punicao p = new Punicao();
        p.setAtleta(a);
        p.setTipo(dados.tipo());
        p.setTorneiosFora(dados.torneiosFora() == null ? 0 : dados.torneiosFora());
        p.setMotivo(dados.motivo());
        p.setData(LocalDate.now());
        if (dados.tipo() == Punicao.Tipo.SUSPENSAO) {
            a.setSituacao(Atleta.Situacao.SUSPENSO);
            atletas.save(a);
        }
        return punicoes.save(p);
    }

    @DeleteMapping("/punicoes/{id}")
    public void excluirPunicao(@PathVariable Long id) {
        punicoes.deleteById(id);
    }

    private Atleta achar(Long id) {
        return atletas.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Atleta não encontrado"));
    }

    private void validar(Atleta a) {
        if (a.getNome() == null || a.getNome().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o nome do atleta");
        }
        if (a.getSituacao() == null) a.setSituacao(Atleta.Situacao.ATIVO);
        if (a.getMensalidade() == null) a.setMensalidade(Atleta.StatusMensalidade.EM_DIA);
    }
}
