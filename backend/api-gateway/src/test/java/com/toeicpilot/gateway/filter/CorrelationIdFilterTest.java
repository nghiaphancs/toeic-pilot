package com.toeicpilot.gateway.filter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import reactor.core.publisher.Mono;

class CorrelationIdFilterTest {

    private final CorrelationIdFilter filter = new CorrelationIdFilter();

    @Test
    void generatesCorrelationIdWhenMissing() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.get("/api/v1/auth/login").build()
        );
        AtomicReference<String> downstreamHeader = new AtomicReference<>();

        filter.filter(exchange, ex -> {
            downstreamHeader.set(ex.getRequest().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
            return Mono.empty();
        }).block();

        assertNotNull(downstreamHeader.get());
        assertFalse(downstreamHeader.get().isBlank());
        assertEquals(
            downstreamHeader.get(),
            exchange.getResponse().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER)
        );
    }

    @Test
    void preservesExistingCorrelationId() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
            MockServerHttpRequest.get("/api/v1/users/me")
                .header(CorrelationIdFilter.CORRELATION_ID_HEADER, "req-12345")
                .build()
        );
        AtomicReference<String> downstreamHeader = new AtomicReference<>();

        filter.filter(exchange, ex -> {
            downstreamHeader.set(ex.getRequest().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
            return Mono.empty();
        }).block();

        assertEquals("req-12345", downstreamHeader.get());
        assertEquals(
            "req-12345",
            exchange.getResponse().getHeaders().getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER)
        );
    }
}

