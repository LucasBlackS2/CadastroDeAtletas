package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
public class Album {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titulo;
    private LocalDate data;

    /** Ids dos arquivos (fotos) do álbum. */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "album_foto", joinColumns = @JoinColumn(name = "album_id"))
    @Column(name = "arquivo_id")
    @OrderColumn(name = "posicao")
    private List<Long> fotos = new ArrayList<>();
}
