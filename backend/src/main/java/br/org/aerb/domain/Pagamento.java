package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Mensalidade paga pelo site via Pix (PagBank). */
@Entity
@Getter
@Setter
public class Pagamento {

    public enum Status { PENDENTE, PAGO }

    /** UUID: o link de acompanhamento não pode ser adivinhado. */
    @Id
    private String id;

    @ManyToOne(fetch = FetchType.EAGER)
    private Atleta atleta;

    private String nomeAtleta;
    private Integer idade;
    private String horario;
    private String mesReferencia;

    @Column(precision = 10, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDENTE;

    private String pagbankPedidoId;

    @Column(length = 1000)
    private String qrTexto;

    @Column(length = 1000)
    private String qrImagemUrl;

    private LocalDateTime criadoEm = LocalDateTime.now();
    private LocalDateTime pagoEm;

    /** true quando o PagBank avisou; false quando a diretoria confirmou na mão. */
    private boolean confirmadoAutomaticamente;
}
