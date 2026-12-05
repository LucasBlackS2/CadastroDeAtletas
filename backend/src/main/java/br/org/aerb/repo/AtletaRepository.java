package br.org.aerb.repo;

import br.org.aerb.domain.Atleta;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AtletaRepository extends JpaRepository<Atleta, Long> {
    java.util.List<Atleta> findAllByOrderByNomeAsc();
    java.util.List<Atleta> findByNomeIgnoreCase(String nome);
}
