package br.org.aerb.web;

import br.org.aerb.domain.*;
import br.org.aerb.repo.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/** Tudo que a diretoria publica no site: notícias, agenda, resultados, fotos e dados do clube. */
@RestController
@RequestMapping("/api/painel")
public class ConteudoController {

    public record NovasFotos(List<Long> arquivos) {
    }

    private final NoticiaRepository noticias;
    private final EventoRepository eventos;
    private final ResultadoRepository resultados;
    private final AlbumRepository albuns;
    private final ArquivoRepository arquivos;
    private final ConfiguracaoRepository configs;

    public ConteudoController(NoticiaRepository noticias, EventoRepository eventos, ResultadoRepository resultados,
                              AlbumRepository albuns, ArquivoRepository arquivos, ConfiguracaoRepository configs) {
        this.noticias = noticias;
        this.eventos = eventos;
        this.resultados = resultados;
        this.albuns = albuns;
        this.arquivos = arquivos;
        this.configs = configs;
    }

    // ---------- Fotos (upload) ----------

    @PostMapping("/arquivos")
    public Map<String, Long> enviar(@RequestParam("arquivo") MultipartFile arquivo,
                                    @RequestParam(value = "publico", defaultValue = "true") boolean publico) throws IOException {
        String tipo = arquivo.getContentType();
        if (tipo == null || !tipo.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem (JPG, PNG ou WEBP)");
        }
        Arquivo a = new Arquivo();
        a.setNome(arquivo.getOriginalFilename());
        a.setTipo(tipo);
        a.setPublico(publico);
        a.setDados(arquivo.getBytes());
        return Map.of("id", arquivos.save(a).getId());
    }

    // ---------- Notícias ----------

    @PostMapping("/noticias")
    public Noticia criarNoticia(@RequestBody Noticia n) {
        exigir(n.getTitulo(), "Informe o título da notícia");
        n.setId(null);
        if (n.getPublicadaEm() == null) n.setPublicadaEm(LocalDateTime.now());
        return noticias.save(n);
    }

    @PutMapping("/noticias/{id}")
    public Noticia editarNoticia(@PathVariable Long id, @RequestBody Noticia dados) {
        Noticia n = noticias.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        exigir(dados.getTitulo(), "Informe o título da notícia");
        n.setTitulo(dados.getTitulo());
        n.setResumo(dados.getResumo());
        n.setTexto(dados.getTexto());
        n.setTag(dados.getTag());
        n.setFixada(dados.isFixada());
        n.setFotoId(dados.getFotoId());
        return noticias.save(n);
    }

    @DeleteMapping("/noticias/{id}")
    public void excluirNoticia(@PathVariable Long id) {
        noticias.deleteById(id);
    }

    // ---------- Agenda (treinos e torneios) ----------

    @GetMapping("/eventos")
    public List<Evento> todosEventos() {
        return eventos.findAllByOrderByDataHoraDesc();
    }

    @PostMapping("/eventos")
    public Evento criarEvento(@RequestBody Evento e) {
        exigir(e.getTitulo(), "Informe o título");
        if (e.getDataHora() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe a data e a hora");
        e.setId(null);
        return eventos.save(e);
    }

    @DeleteMapping("/eventos/{id}")
    public void excluirEvento(@PathVariable Long id) {
        eventos.deleteById(id);
    }

    // ---------- Resultados ----------

    @PostMapping("/resultados")
    public Resultado criarResultado(@RequestBody Resultado r) {
        exigir(r.getJogo(), "Informe o jogo");
        r.setId(null);
        return resultados.save(r);
    }

    @DeleteMapping("/resultados/{id}")
    public void excluirResultado(@PathVariable Long id) {
        resultados.deleteById(id);
    }

    // ---------- Galeria ----------

    @PostMapping("/albuns")
    public Album criarAlbum(@RequestBody Album a) {
        exigir(a.getTitulo(), "Informe o nome do álbum");
        a.setId(null);
        return albuns.save(a);
    }

    @PostMapping("/albuns/{id}/fotos")
    public Album adicionarFotos(@PathVariable Long id, @RequestBody NovasFotos novas) {
        Album a = albuns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (novas.arquivos() != null) a.getFotos().addAll(novas.arquivos());
        return albuns.save(a);
    }

    @DeleteMapping("/albuns/{id}")
    public void excluirAlbum(@PathVariable Long id) {
        Album a = albuns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        List<Long> fotos = List.copyOf(a.getFotos());
        albuns.delete(a);
        arquivos.deleteAllById(fotos);
    }

    // ---------- Dados do clube e mensalidade ----------

    @GetMapping("/config")
    public Configuracao config() {
        return configs.findById(1L).orElseGet(Configuracao::new);
    }

    @PutMapping("/config")
    public Configuracao salvarConfig(@RequestBody Configuracao c) {
        c.setId(1L);
        return configs.save(c);
    }

    private static void exigir(String valor, String mensagem) {
        if (valor == null || valor.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
        }
    }
}
