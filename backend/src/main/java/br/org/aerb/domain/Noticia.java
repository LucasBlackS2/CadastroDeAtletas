package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Noticia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titulo;

    @Column(length = 500)
    private String resumo;

    @Column(columnDefinition = "text")
    private String texto;

    private String tag;          // Torneio, Resultado, Clube, Aviso...
    private boolean fixada;      // aviso fixado no topo
    private Long fotoId;
    private LocalDateTime publicadaEm = LocalDateTime.now();
}
