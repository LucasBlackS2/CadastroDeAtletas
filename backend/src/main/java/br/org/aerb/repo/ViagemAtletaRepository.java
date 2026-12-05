package br.org.aerb.repo;

import br.org.aerb.domain.ViagemAtleta;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ViagemAtletaRepository extends JpaRepository<ViagemAtleta, Long> {
    void deleteByAtletaId(Long atletaId);
}
