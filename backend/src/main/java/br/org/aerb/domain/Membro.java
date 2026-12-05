package br.org.aerb.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/** Membro da diretoria: são os únicos que têm login. */
@Entity
@Getter
@Setter
public class Membro {

    public enum Cargo { PRESIDENTE, VICE_PRESIDENTE, TESOUREIRO, SECRETARIO, ADVOGADO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String senhaHash;

    @Enumerated(EnumType.STRING)
    private Cargo cargo;

    private boolean ativo = true;

    /** Presidente e vice podem assinar autorizações e gerenciar a diretoria. */
    public boolean isPresidenteOuVice() {
        return cargo == Cargo.PRESIDENTE || cargo == Cargo.VICE_PRESIDENTE;
    }
}
