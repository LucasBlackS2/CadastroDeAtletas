package br.org.aerb.repo;

import br.org.aerb.domain.Noticia;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoticiaRepository extends JpaRepository<Noticia, Long> {
    java.util.List<Noticia> findAllByOrderByFixadaDescPublicadaEmDesc();
}
