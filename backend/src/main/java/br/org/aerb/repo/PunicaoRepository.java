package br.org.aerb.repo;

import br.org.aerb.domain.Punicao;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PunicaoRepository extends JpaRepository<Punicao, Long> {
    java.util.List<Punicao> findAllByOrderByDataDescIdDesc();
    void deleteByAtletaId(Long atletaId);
}
