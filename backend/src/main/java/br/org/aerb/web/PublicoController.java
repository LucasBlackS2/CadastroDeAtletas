package br.org.aerb.web;

import br.org.aerb.domain.*;
import br.org.aerb.repo.*;
import br.org.aerb.servico.PagamentoService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

/** Tudo que o público vê no site, sem login. */
@RestController
public class PublicoController {

    /** Resposta do Pix para o público: sem dados do cadastro do atleta. */
    public record PixResposta(String id, String status, BigDecimal valor, String mesReferencia,
                              String nomeAtleta, String qrTexto, String qrImagemUrl) {
        static PixResposta de(Pagamento p) {
            return new PixResposta(p.getId(), p.getStatus().name(), p.getValor(), p.getMesReferencia(),
                    p.getNomeAtleta(), p.getQrTexto(), p.getQrImagemUrl());
        }
    }

    private final ConfiguracaoRepository configs;
    private final NoticiaRepository noticias;
    private final EventoRepository eventos;
    private final ResultadoRepository resultados;
    private final AlbumRepository albuns;
    private final ArquivoRepository arquivos;
    private final PagamentoService pagamentos;

    public PublicoController(ConfiguracaoRepository configs, NoticiaRepository noticias, EventoRepository eventos,
                             ResultadoRepository resultados, AlbumRepository albuns, ArquivoRepository arquivos,
                             PagamentoService pagamentos) {
        this.configs = configs;
        this.noticias = noticias;
        this.eventos = eventos;
        this.resultados = resultados;
        this.albuns = albuns;
        this.arquivos = arquivos;
        this.pagamentos = pagamentos;
    }

    @GetMapping("/api/publico/config")
    public Configuracao config() {
        return configs.findById(1L).orElseGet(Configuracao::new);
    }

    @GetMapping("/api/publico/noticias")
    public List<Noticia> noticias() {
        return noticias.findAllByOrderByFixadaDescPublicadaEmDesc();
    }

    @GetMapping("/api/publico/noticias/{id}")
    public Noticia noticia(@PathVariable Long id) {
        return noticias.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/api/publico/eventos")
    public List<Evento> proximosEventos() {
        return eventos.findByDataHoraAfterOrderByDataHoraAsc(LocalDateTime.now().minusHours(3));
    }

    @GetMapping("/api/publico/resultados")
    public List<Resultado> resultados() {
        return resultados.findAllByOrderByDataDescIdDesc();
    }

    @GetMapping("/api/publico/albuns")
    public List<Album> albuns() {
        return albuns.findAllByOrderByDataDescIdDesc();
    }

    @GetMapping("/api/arquivos/{id}")
    public ResponseEntity<byte[]> arquivo(@PathVariable Long id) {
        Arquivo a = arquivos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!a.isPublico()) {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !(auth.getPrincipal() instanceof Membro)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
            }
        }
        MediaType tipo = a.getTipo() != null ? MediaType.parseMediaType(a.getTipo()) : MediaType.APPLICATION_OCTET_STREAM;
        CacheControl cache = a.isPublico() ? CacheControl.maxAge(7, TimeUnit.DAYS).cachePublic() : CacheControl.noStore();
        return ResponseEntity.ok().contentType(tipo).cacheControl(cache).body(a.getDados());
    }

    @PostMapping("/api/publico/pagamentos")
    public PixResposta pagar(@RequestBody PagamentoService.NovoPagamento dados) {
        return PixResposta.de(pagamentos.criar(dados));
    }

    @GetMapping("/api/publico/pagamentos/{id}")
    public PixResposta statusPagamento(@PathVariable String id) {
        return PixResposta.de(pagamentos.consultar(id));
    }

    /** URL que vai cadastrada no PagBank para o aviso automático de pagamento. */
    @PostMapping("/api/webhooks/pagbank")
    public ResponseEntity<Void> webhook(@RequestBody(required = false) JsonNode corpo) {
        if (corpo != null) {
            pagamentos.avisoPagBank(corpo.path("id").asText(null));
        }
        return ResponseEntity.ok().build();
    }
}
