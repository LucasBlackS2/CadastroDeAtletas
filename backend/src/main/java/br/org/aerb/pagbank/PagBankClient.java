package br.org.aerb.pagbank;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

/**
 * Integração com a API de Pedidos do PagBank (Pix com QR Code).
 * Documentação: https://developer.pagbank.com.br/reference/criar-pedido-pedido-com-qr-code
 *
 * O token fica SÓ na variável de ambiente PAGBANK_TOKEN, nunca no código.
 */
@Component
public class PagBankClient {

    public record PixGerado(String pedidoId, String qrTexto, String qrImagemUrl) {
    }

    private final String token;
    private final String clienteNome;
    private final String clienteEmail;
    private final String clienteDocumento;
    private final RestClient http;

    public PagBankClient(@Value("${pagbank.token}") String token,
                         @Value("${pagbank.url}") String url,
                         @Value("${pagbank.cliente.nome}") String clienteNome,
                         @Value("${pagbank.cliente.email}") String clienteEmail,
                         @Value("${pagbank.cliente.documento}") String clienteDocumento) {
        this.token = token == null ? "" : token.trim();
        this.clienteNome = clienteNome;
        this.clienteEmail = clienteEmail;
        this.clienteDocumento = clienteDocumento == null ? "" : clienteDocumento.replaceAll("\\D", "");
        this.http = RestClient.builder()
                .baseUrl(url)
                .defaultHeader("Authorization", "Bearer " + this.token)
                .defaultHeader("accept", "application/json")
                .build();
    }

    public boolean configurado() {
        return !token.isBlank();
    }

    /** Cria um pedido com QR Code Pix e devolve o copia e cola e a imagem do QR. */
    public PixGerado criarPix(String referencia, String descricao, BigDecimal valor, String urlAviso) {
        int centavos = valor.movePointRight(2).intValue();
        String expira = OffsetDateTime.now(ZoneOffset.ofHours(-3)).plusDays(1)
                .withNano(0).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);

        Map<String, Object> cliente = new java.util.HashMap<>();
        cliente.put("name", clienteNome);
        cliente.put("email", clienteEmail);
        if (!clienteDocumento.isBlank()) {
            cliente.put("tax_id", clienteDocumento);
        }

        Map<String, Object> corpo = new java.util.HashMap<>();
        corpo.put("reference_id", referencia);
        corpo.put("customer", cliente);
        corpo.put("items", List.of(Map.of("name", descricao, "quantity", 1, "unit_amount", centavos)));
        corpo.put("qr_codes", List.of(Map.of("amount", Map.of("value", centavos), "expiration_date", expira)));
        if (urlAviso.startsWith("https://")) {
            corpo.put("notification_urls", List.of(urlAviso));
        }

        JsonNode resp = http.post().uri("/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .body(corpo)
                .retrieve()
                .body(JsonNode.class);

        if (resp == null) {
            throw new IllegalStateException("PagBank não respondeu");
        }
        JsonNode qr = resp.path("qr_codes").path(0);
        String imagem = null;
        for (JsonNode link : qr.path("links")) {
            if ("QRCODE.PNG".equals(link.path("rel").asText())) {
                imagem = link.path("href").asText();
            }
        }
        return new PixGerado(resp.path("id").asText(), qr.path("text").asText(), imagem);
    }

    /** Consulta o pedido no PagBank e diz se o Pix já foi pago. */
    public boolean estaPago(String pedidoId) {
        JsonNode resp = http.get().uri("/orders/{id}", pedidoId).retrieve().body(JsonNode.class);
        if (resp == null) {
            return false;
        }
        for (JsonNode cobranca : resp.path("charges")) {
            if ("PAID".equalsIgnoreCase(cobranca.path("status").asText())) {
                return true;
            }
        }
        return false;
    }
}
