package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/** Treino ou torneio da agenda. */
@Entity
@Getter
@Setter
public class Evento {

    public enum Tipo { TREINO, TORNEIO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private Tipo tipo = Tipo.TREINO;

    @Column(nullable = false)
    private String titulo;
    @Column(name = "local_evento")
    private String local;
    private LocalDateTime dataHora;
}
