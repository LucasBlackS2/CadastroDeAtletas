package br.org.aerb.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Serve o front-end React (pasta static). Qualquer rota que não seja da API
 * e não seja um arquivo devolve o index.html, para o React Router funcionar.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String caminho, Resource local) throws IOException {
                        if (caminho.startsWith("api/")) {
                            return null;
                        }
                        Resource index = new ClassPathResource("/static/index.html");
                        if (!caminho.isEmpty() && !caminho.endsWith("/")) {
                            Resource r = local.createRelative(caminho);
                            if (r.exists() && r.isReadable()) {
                                return r;
                            }
                        }
                        return index.exists() ? index : null;
                    }
                });
    }
}
