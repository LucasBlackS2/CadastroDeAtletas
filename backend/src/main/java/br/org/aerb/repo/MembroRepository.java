package br.org.aerb.repo;

import br.org.aerb.domain.Membro;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MembroRepository extends JpaRepository<Membro, Long> {
    java.util.Optional<Membro> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
}
