package br.org.aerb.config;

import br.org.aerb.domain.Configuracao;
import br.org.aerb.domain.Membro;
import br.org.aerb.repo.ConfiguracaoRepository;
import br.org.aerb.repo.MembroRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Na primeira vez que o site sobe, cria o login do presidente e os dados do clube. */
@Component
public class DadosIniciais implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DadosIniciais.class);

    private final MembroRepository membros;
    private final ConfiguracaoRepository configs;
    private final PasswordEncoder encoder;

    @Value("${app.admin.nome}") private String adminNome;
    @Value("${app.admin.email}") private String adminEmail;
    @Value("${app.admin.senha}") private String adminSenha;

    public DadosIniciais(MembroRepository membros, ConfiguracaoRepository configs, PasswordEncoder encoder) {
        this.membros = membros;
        this.configs = configs;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (membros.count() == 0) {
            Membro m = new Membro();
            m.setNome(adminNome);
            m.setEmail(adminEmail.trim().toLowerCase());
            m.setSenhaHash(encoder.encode(adminSenha));
            m.setCargo(Membro.Cargo.PRESIDENTE);
            membros.save(m);
            log.warn("Login inicial criado: {} (troque a senha no painel)", adminEmail);
        }
        if (!configs.existsById(1L)) {
            Configuracao c = new Configuracao();
            c.setDiaVencimento(10);
            c.setInstagram("realbonito_");
            c.setHistoria("A Associação Esportiva Real Bonito (AERB) é um clube de badminton sem fins lucrativos, fundado em 2018 em Bonito, Pernambuco.");
            c.setHorarios("Ter e qui, 16h - Sub-13 e Sub-15\nSeg e qua, 17h - Sub-17\nTer e sex, 19h - Adulto");
            configs.save(c);
        }
    }
}
