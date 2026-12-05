package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Punicao {

    public enum Tipo { ADVERTENCIA, SUSPENSAO, MULTA }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    private Atleta atleta;

    @Enumerated(EnumType.STRING)
    private Tipo tipo;

    private int torneiosFora;
    private String motivo;
    private LocalDate data = LocalDate.now();
}
