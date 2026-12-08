package br.org.aerb.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Atleta {

    public enum Situacao { ATIVO, SUSPENSO }

    public enum StatusMensalidade { EM_DIA, ATRASADA }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;
    private LocalDate nascimento;
    private String categoria;       // Sub-13, Sub-15, Sub-17, Adulto
    private String modalidade;      // Simples, Duplas, Duplas mistas
    private String horarioTreino;

    // Família e contatos
    private String nomeMae;
    private String nomePai;
    private String whatsappResponsavel;
    private String contatoEmergencia;

    // Saúde e documentos
    @Column(length = 1000)
    private String saude;
    private LocalDate atestadoValidade;
    private String registroFederacao;
    private String escolaSerie;
    private String uniforme;
    private boolean autorizaImagem;

    private Long fotoId;

    // Desempenho
    private int campeonatos;
    private int partidas;
    private int vitorias;
    private int medalhas;

    @Enumerated(EnumType.STRING)
    private Situacao situacao = Situacao.ATIVO;

    @Enumerated(EnumType.STRING)
    private StatusMensalidade mensalidade = StatusMensalidade.EM_DIA;

    /** Último mês com mensalidade paga, no formato "2026-12". */
    @Column(length = 7)
    private String ultimoMesPago;

    public int getDerrotas() {
        return Math.max(0, partidas - vitorias);
    }
}
