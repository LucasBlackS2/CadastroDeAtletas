package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Resultado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate data;
    @Column(nullable = false)
    private String jogo;          // "Caio Ferreira x Fulano"
    private String placar;        // "2 x 0 (21-15, 21-18)"
    private String competicao;    // "Simples adulto · Etapa Regional"
    private boolean vitoria;
}
