package br.org.aerb.repo;

import br.org.aerb.domain.Evento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoRepository extends JpaRepository<Evento, Long> {
    java.util.List<Evento> findByDataHoraAfterOrderByDataHoraAsc(java.time.LocalDateTime agora);
    java.util.List<Evento> findAllByOrderByDataHoraDesc();
}
