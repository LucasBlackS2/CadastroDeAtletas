package br.org.aerb.servico;

import br.org.aerb.domain.Atleta;
import br.org.aerb.domain.Configuracao;
import br.org.aerb.domain.Pagamento;
import br.org.aerb.pagbank.PagBankClient;
import br.org.aerb.repo.AtletaRepository;
import br.org.aerb.repo.ConfiguracaoRepository;
import br.org.aerb.repo.PagamentoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PagamentoService {

    private static final Logger log = LoggerFactory.getLogger(PagamentoService.class);

    public record NovoPagamento(String nomeAtleta, Integer idade, String horario, String mesReferencia) {
    }

    private final PagamentoRepository pagamentos;
    private final AtletaRepository atletas;
    private final ConfiguracaoRepository configs;
    private final PagBankClient pagbank;
    private final MensalidadeService mensalidade;
    private final String urlPublica;

    public PagamentoService(PagamentoRepository pagamentos, AtletaRepository atletas,
                            ConfiguracaoRepository configs, PagBankClient pagbank,
                            MensalidadeService mensalidade,
                            @Value("${app.url-publica}") String urlPublica) {
        this.mensalidade = mensalidade;
        this.pagamentos = pagamentos;
        this.atletas = atletas;
        this.configs = configs;
        this.pagbank = pagbank;
        this.urlPublica = urlPublica.replaceAll("/+$", "");
    }

    @Transactional
    public Pagamento criar(NovoPagamento dados) {
        if (dados.nomeAtleta() == null || dados.nomeAtleta().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe o nome do atleta");
        }
        Configuracao cfg = configs.findById(1L).orElseThrow();
        BigDecimal valor = cfg.getValorMensalidade();
        if (valor == null || valor.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "A diretoria ainda não definiu o valor da mensalidade");
        }
        if (!pagbank.configurado()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "O pagamento por Pix ainda não está ativado. Fale com o tesoureiro.");
        }

        Pagamento p = new Pagamento();
        p.setId(UUID.randomUUID().toString());
        p.setNomeAtleta(dados.nomeAtleta().trim());
        p.setIdade(dados.idade());
        p.setHorario(dados.horario());
        p.setMesReferencia(dados.mesReferencia());
        p.setValor(valor);
        p.setAtleta(encontrarAtleta(p.getNomeAtleta()));

        try {
            var pix = pagbank.criarPix(p.getId(), "Mensalidade AERB " + p.getMesReferencia(), valor,
                    urlPublica + "/api/webhooks/pagbank");
            p.setPagbankPedidoId(pix.pedidoId());
            p.setQrTexto(pix.qrTexto());
            p.setQrImagemUrl(pix.qrImagemUrl());
        } catch (Exception e) {
            log.error("Erro ao gerar Pix no PagBank", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível gerar o Pix agora. Tente de novo.");
        }
        return pagamentos.save(p);
    }

    /** Status para a tela de pagamento. Se ainda estiver pendente, consulta o PagBank. */
    @Transactional
    public Pagamento consultar(String id) {
        Pagamento p = pagamentos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (p.getStatus() == Pagamento.Status.PENDENTE && p.getPagbankPedidoId() != null && pagbank.configurado()) {
            try {
                if (pagbank.estaPago(p.getPagbankPedidoId())) {
                    marcarPago(p, true);
                }
            } catch (Exception e) {
                log.warn("Não consegui consultar o PagBank: {}", e.getMessage());
            }
        }
        return p;
    }

    /** Aviso automático do PagBank. Nunca confia no aviso: confere o pedido direto na API. */
    @Transactional
    public void avisoPagBank(String pedidoId) {
        if (pedidoId == null || pedidoId.isBlank()) {
            return;
        }
        pagamentos.findByPagbankPedidoId(pedidoId).ifPresent(p -> {
            if (p.getStatus() == Pagamento.Status.PENDENTE && pagbank.estaPago(pedidoId)) {
                marcarPago(p, true);
            }
        });
    }

    @Transactional
    public Pagamento confirmarManual(String id) {
        Pagamento p = pagamentos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (p.getStatus() == Pagamento.Status.PENDENTE) {
            marcarPago(p, false);
        }
        return p;
    }

    @Transactional
    public Pagamento vincular(String id, Long atletaId) {
        Pagamento p = pagamentos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Atleta a = atletas.findById(atletaId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        p.setAtleta(a);
        if (p.getStatus() == Pagamento.Status.PAGO) {
            mensalidade.registrarPagamento(a, p.getMesReferencia());
        }
        return p;
    }

    public List<Pagamento> listar() {
        return pagamentos.findAllByOrderByCriadoEmDesc();
    }

    private void marcarPago(Pagamento p, boolean automatico) {
        p.setStatus(Pagamento.Status.PAGO);
        p.setPagoEm(LocalDateTime.now());
        p.setConfirmadoAutomaticamente(automatico);
        if (p.getAtleta() == null) {
            p.setAtleta(encontrarAtleta(p.getNomeAtleta()));
        }
        if (p.getAtleta() != null) {
            mensalidade.registrarPagamento(p.getAtleta(), p.getMesReferencia());
            atletas.save(p.getAtleta());
        }
    }

    /** Liga o pagamento ao atleta quando o nome bate exatamente com um só cadastro. */
    private Atleta encontrarAtleta(String nome) {
        List<Atleta> achados = atletas.findByNomeIgnoreCase(nome.trim());
        return achados.size() == 1 ? achados.get(0) : null;
    }
}
