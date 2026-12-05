package br.org.aerb.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Atleta inscrito numa viagem. Só fica liberado com DUAS assinaturas:
 * a dos pais e a da diretoria do clube (presidente ou vice).
 */
@Entity
@Getter
@Setter
public class ViagemAtleta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Viagem viagem;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    private Atleta atleta;

    private boolean assinaturaPais;
    private LocalDateTime assinaturaPaisEm;

    private boolean assinaturaDiretoria;
    private String diretoriaNome;
    private String diretoriaCargo;
    private LocalDateTime assinaturaDiretoriaEm;

    public boolean isLiberado() {
        return assinaturaPais && assinaturaDiretoria;
    }
}
