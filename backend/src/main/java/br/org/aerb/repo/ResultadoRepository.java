package br.org.aerb.repo;

import br.org.aerb.domain.Resultado;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResultadoRepository extends JpaRepository<Resultado, Long> {
    java.util.List<Resultado> findAllByOrderByDataDescIdDesc();
}
