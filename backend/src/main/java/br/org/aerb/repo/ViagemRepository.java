package br.org.aerb.repo;

import br.org.aerb.domain.Viagem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ViagemRepository extends JpaRepository<Viagem, Long> {
    java.util.List<Viagem> findAllByOrderByIdaDesc();
}
