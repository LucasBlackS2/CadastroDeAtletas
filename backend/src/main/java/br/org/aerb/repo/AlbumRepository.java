package br.org.aerb.repo;

import br.org.aerb.domain.Album;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlbumRepository extends JpaRepository<Album, Long> {
    java.util.List<Album> findAllByOrderByDataDescIdDesc();
}
