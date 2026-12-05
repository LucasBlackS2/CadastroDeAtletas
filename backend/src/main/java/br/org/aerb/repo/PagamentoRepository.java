package br.org.aerb.repo;

import br.org.aerb.domain.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PagamentoRepository extends JpaRepository<Pagamento, String> {
    java.util.Optional<Pagamento> findByPagbankPedidoId(String pedidoId);
    java.util.List<Pagamento> findAllByOrderByCriadoEmDesc();
}
