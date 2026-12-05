package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/** Dados do clube editáveis pela diretoria. Existe uma única linha (id = 1). */
@Entity
@Getter
@Setter
public class Configuracao {

    @Id
    private Long id = 1L;

    @Column(precision = 10, scale = 2)
    private BigDecimal valorMensalidade;
    private Integer diaVencimento;
    private String chavePix;

    @Column(columnDefinition = "text")
    private String historia;
    @Column(columnDefinition = "text")
    private String conquistas;

    private String endereco;
    private String telefone;
    private String email;
    private String instagram;

    /** Um horário por linha, ex.: "Ter e qui, 16h - Sub-13 e Sub-15". */
    @Column(columnDefinition = "text")
    private String horarios;
}
