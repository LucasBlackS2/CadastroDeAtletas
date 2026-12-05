package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Foto guardada no próprio banco. Assim o site funciona em hospedagens
 * gratuitas que não guardam arquivos em disco.
 */
@Entity
@Getter
@Setter
public class Arquivo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String tipo;

    /** Fotos de atletas são privadas: só a diretoria logada vê. */
    private boolean publico;

    @Column(nullable = false)
    private byte[] dados;
}
