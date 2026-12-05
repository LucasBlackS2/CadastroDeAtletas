package br.org.aerb.seguranca;

import br.org.aerb.domain.Membro;
import br.org.aerb.repo.MembroRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtFiltro extends OncePerRequestFilter {

    private final JwtService jwt;
    private final MembroRepository membros;

    public JwtFiltro(JwtService jwt, MembroRepository membros) {
        this.jwt = jwt;
        this.membros = membros;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            Long id = jwt.validar(header.substring(7));
            if (id != null) {
                Membro m = membros.findById(id).orElse(null);
                if (m != null && m.isAtivo()) {
                    var auth = new UsernamePasswordAuthenticationToken(
                            m, null, List.of(new SimpleGrantedAuthority("ROLE_" + m.getCargo().name())));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
        }
        chain.doFilter(req, res);
    }
}
