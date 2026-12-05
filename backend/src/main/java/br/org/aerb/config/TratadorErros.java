package br.org.aerb.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/** Devolve os erros como {"mensagem": "..."} para o front-end mostrar. */
@RestControllerAdvice
public class TratadorErros {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> status(ResponseStatusException e) {
        String msg = e.getReason() != null ? e.getReason() : "Erro";
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("mensagem", msg));
    }
}
