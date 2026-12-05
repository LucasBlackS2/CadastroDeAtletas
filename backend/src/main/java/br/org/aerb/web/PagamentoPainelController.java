package br.org.aerb.web;

import br.org.aerb.domain.Pagamento;
import br.org.aerb.pagbank.PagBankClient;
import br.org.aerb.servico.PagamentoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/painel/pagamentos")
public class PagamentoPainelController {

    private final PagamentoService servico;
    private final PagBankClient pagbank;

    public PagamentoPainelController(PagamentoService servico, PagBankClient pagbank) {
        this.servico = servico;
        this.pagbank = pagbank;
    }

    @GetMapping
    public List<Pagamento> listar() {
        return servico.listar();
    }

    /** Diz ao painel se o Pix automático do PagBank está ligado. */
    @GetMapping("/status-pagbank")
    public Map<String, Boolean> statusPagBank() {
        return Map.of("configurado", pagbank.configurado());
    }

    /** Plano B: se o aviso automático falhar, a diretoria confirma na mão. */
    @PostMapping("/{id}/confirmar")
    public Pagamento confirmar(@PathVariable String id) {
        return servico.confirmarManual(id);
    }

    @PostMapping("/{id}/vincular/{atletaId}")
    public Pagamento vincular(@PathVariable String id, @PathVariable Long atletaId) {
        return servico.vincular(id, atletaId);
    }
}
