package br.org.aerb.servico;

import br.org.aerb.domain.Atleta;
import br.org.aerb.repo.AtletaRepository;
import br.org.aerb.repo.ConfiguracaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;

/**
 * Mensalidade atrasada automática.
 *
 * Cada atleta guarda o último mês pago (ex.: "2026-12"). Até o dia do vencimento,
 * basta ter pago o mês anterior; depois do vencimento, precisa ter pago o mês atual.
 * Quem não pagou passa sozinho para ATRASADA; quem pagou fica EM_DIA.
 */
@Service
public class MensalidadeService {

    private static final Logger log = LoggerFactory.getLogger(MensalidadeService.class);
    private static final ZoneId FUSO = ZoneId.of("America/Recife");
    private static final String[] MESES = {"janeiro", "fevereiro", "março", "abril", "maio", "junho",
            "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"};

    private final AtletaRepository atletas;
    private final ConfiguracaoRepository configs;

    public MensalidadeService(AtletaRepository atletas, ConfiguracaoRepository configs) {
        this.atletas = atletas;
        this.configs = configs;
    }

    /** Último mês que precisa estar pago hoje para o atleta estar em dia. */
    public YearMonth mesExigido() {
        LocalDate hoje = LocalDate.now(FUSO);
        int vencimento = configs.findById(1L)
                .map(c -> c.getDiaVencimento())
                .filter(d -> d != null && d >= 1 && d <= 31)
                .orElse(10);
        YearMonth atual = YearMonth.from(hoje);
        return hoje.getDayOfMonth() > vencimento ? atual : atual.minusMonths(1);
    }

    /** Recalcula a situação da mensalidade de todos os atletas. */
    @Transactional
    public void atualizarTodos() {
        YearMonth exigido = mesExigido();
        int mudaram = 0;
        for (Atleta a : atletas.findAll()) {
            if (aplicar(a, exigido)) {
                atletas.save(a);
                mudaram++;
            }
        }
        if (mudaram > 0) {
            log.info("Mensalidades recalculadas: {} atleta(s) mudaram de situação", mudaram);
        }
    }

    /** Ao subir o site: quem ainda não tem mês pago registrado e estava em dia continua em dia. */
    @Transactional
    @EventListener(ApplicationReadyEvent.class)
    public void aoIniciar() {
        YearMonth exigido = mesExigido();
        for (Atleta a : atletas.findAll()) {
            if (a.getUltimoMesPago() == null) {
                a.setUltimoMesPago((a.getMensalidade() == Atleta.StatusMensalidade.ATRASADA
                        ? exigido.minusMonths(1) : exigido).toString());
                atletas.save(a);
            }
        }
        atualizarTodos();
    }

    /** Todo dia às 6h (horário de Recife). */
    @Scheduled(cron = "0 0 6 * * *", zone = "America/Recife")
    public void todoDia() {
        atualizarTodos();
    }

    /** Atleta novo começa em dia. */
    public void prepararNovo(Atleta a) {
        if (a.getUltimoMesPago() == null) {
            a.setUltimoMesPago(mesExigido().toString());
        }
        aplicar(a, mesExigido());
    }

    /** A diretoria clicou em "Em dia" / "Atrasada" na tabela. */
    public void alternar(Atleta a) {
        YearMonth exigido = mesExigido();
        if (a.getMensalidade() == Atleta.StatusMensalidade.EM_DIA) {
            a.setUltimoMesPago(exigido.minusMonths(1).toString());
        } else {
            YearMonth pago = lerMes(a.getUltimoMesPago());
            a.setUltimoMesPago((pago != null && pago.isAfter(exigido) ? pago : exigido).toString());
        }
        aplicar(a, exigido);
    }

    /** Um Pix foi pago: registra o mês pago e recalcula. */
    public void registrarPagamento(Atleta a, String mesReferencia) {
        YearMonth pago = lerMesReferencia(mesReferencia);
        if (pago == null) {
            pago = mesExigido();
        }
        YearMonth anterior = lerMes(a.getUltimoMesPago());
        if (anterior == null || pago.isAfter(anterior)) {
            a.setUltimoMesPago(pago.toString());
        }
        aplicar(a, mesExigido());
    }

    /** Recalcula um atleta depois de editar o cadastro. */
    public void recalcular(Atleta a) {
        aplicar(a, mesExigido());
    }

    /** Devolve true se a situação mudou. */
    private boolean aplicar(Atleta a, YearMonth exigido) {
        YearMonth pago = lerMes(a.getUltimoMesPago());
        Atleta.StatusMensalidade novo = pago != null && !pago.isBefore(exigido)
                ? Atleta.StatusMensalidade.EM_DIA
                : Atleta.StatusMensalidade.ATRASADA;
        if (novo != a.getMensalidade()) {
            a.setMensalidade(novo);
            return true;
        }
        return false;
    }

    private static YearMonth lerMes(String valor) {
        try {
            return valor == null || valor.isBlank() ? null : YearMonth.parse(valor);
        } catch (Exception e) {
            return null;
        }
    }

    /** "Dezembro/2026" → 2026-12 */
    static YearMonth lerMesReferencia(String texto) {
        if (texto == null) {
            return null;
        }
        String[] partes = texto.trim().toLowerCase().split("/");
        if (partes.length != 2) {
            return null;
        }
        List<String> nomes = List.of(MESES);
        int mes = nomes.indexOf(partes[0].trim()) + 1;
        try {
            int ano = Integer.parseInt(partes[1].trim());
            return mes > 0 ? YearMonth.of(ano, mes) : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
