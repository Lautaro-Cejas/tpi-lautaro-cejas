package com.utn.foodstore.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.utn.foodstore.dto.*;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    // --- Constantes ---
    private static final String BASE_URL = "/api/orders";
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;

    // --- Mocks centralizados ---
    private OrderCreateDto validCreateDto;
    private OrderDto validResponseDto;

    @BeforeEach
    void setUp() {
        List<OrderDetailCreateDto> detailCreate = List.of(
                new OrderDetailCreateDto(1L, 2),
                new OrderDetailCreateDto(2L, 3)
        );

        validCreateDto = new OrderCreateDto(
                1L,
                PaymentMethod.TARJETA,
                "Av. Falsa 123",
                "388123456",
                "Entregar rápido",
                Status.PENDIENTE,
                detailCreate
        );
        List<OrderDetailDto> detailResp = List.of(
                new OrderDetailDto("Producto 1", 2, 100.0, 200.0),
                new OrderDetailDto("Producto 2", 3, 50.0, 150.0)
        );
        validResponseDto = new OrderDto(
                VALID_ID,
                LocalDate.now(),
                Status.PENDIENTE,
                350.0,
                PaymentMethod.TARJETA,
                "Av. Falsa 123",
                "388123456",
                "Entregar rápido",
                detailResp,
                1L,
                "Juan",
                "Perez"
        );
    }

    // --- Métodos Helper para peticiones con Body ---
    private ResultActions performPost(Object body) throws Exception {
        return mockMvc.perform(post(BASE_URL)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    private ResultActions performPut(Long id, Object body) throws Exception {
        return mockMvc.perform(put(BASE_URL + "/{id}", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    // ==========================================
    // Listar pedidos (GET)
    // ==========================================

    @Test
    void list_Success() throws Exception {
        when(orderService.list()).thenReturn(List.of(validResponseDto));

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].total").value(350.0))
                .andExpect(jsonPath("$[0].details").isArray());
    }

    @Test
    void list_Empty() throws Exception {
        when(orderService.list()).thenReturn(List.of());

        mockMvc.perform(get(BASE_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    // ==========================================
    // Obtener pedido por ID (GET)
    // ==========================================

    @Test
    void getById_Success() throws Exception {
        when(orderService.getById(VALID_ID)).thenReturn(validResponseDto);

        mockMvc.perform(get(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(VALID_ID))
                .andExpect(jsonPath("$.details").isArray());
    }

    @Test
    void getById_NotFound() throws Exception {
        when(orderService.getById(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }

    // ==========================================
    // Listar pedidos por usuario (GET)
    // ==========================================

    @Test
    void listByUser_Success() throws Exception {
        when(orderService.listByUser(VALID_ID)).thenReturn(List.of(validResponseDto));

        mockMvc.perform(get(BASE_URL + "/user/{userId}", VALID_ID))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].details").isArray());
    }

    @Test
    void listByUser_Empty() throws Exception {
        when(orderService.listByUser(2L)).thenReturn(List.of());

        mockMvc.perform(get(BASE_URL + "/user/{userId}", 2L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void listByUser_UserNotFound() throws Exception {
        when(orderService.listByUser(INVALID_ID)).thenThrow(new ResourceNotFoundException(INVALID_ID));

        mockMvc.perform(get(BASE_URL + "/user/{userId}", INVALID_ID))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }

    // ==========================================
    // Crear pedido (POST)
    // ==========================================

    @Test
    void create_Success() throws Exception {
        when(orderService.create(any(OrderCreateDto.class))).thenReturn(validResponseDto);

        performPost(validCreateDto)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(350.0))
                .andExpect(jsonPath("$.details[0].subtotal").value(200.0));
    }

    @Test
    void create_UserNotFound() throws Exception {
        when(orderService.create(any(OrderCreateDto.class))).thenThrow(new ResourceNotFoundException(INVALID_ID));

        OrderCreateDto notFoundDto = new OrderCreateDto(
                INVALID_ID,
                PaymentMethod.TARJETA,
                validCreateDto.address(),
                validCreateDto.phone(),
                validCreateDto.notes(),
                Status.PENDIENTE,
                validCreateDto.details()
        );
        performPost(notFoundDto)
                .andExpect(status().isNotFound());
    }

    @Test
    void create_ProductUnavailable() throws Exception {
        when(orderService.create(any(OrderCreateDto.class))).thenThrow(new IllegalArgumentException("El producto 'Producto X' no está disponible para la venta"));

        performPost(validCreateDto)
                .andExpect(status().isBadRequest());
    }

    @Test
    void create_InsufficientStock() throws Exception {
        when(orderService.create(any(OrderCreateDto.class))).thenThrow(new IllegalArgumentException("Stock insuficiente para 'Producto X'. Disponible: 5, Solicitado: 10"));

        performPost(validCreateDto)
                .andExpect(status().isBadRequest())
        ;
    }

    @Test
    void create_EmptyDetails() throws Exception {
        OrderCreateDto emptyDetailsDto = new OrderCreateDto(
                1L,
                PaymentMethod.TARJETA,
                "Av. Falsa 123",
                "388123456",
                "",
                Status.PENDIENTE,
                List.of()
        );

        performPost(emptyDetailsDto)
                .andExpect(status().isBadRequest());
    }

    @Test
    void create_MissingStatus() throws Exception {
        OrderCreateDto noStatusDto = new OrderCreateDto(
                1L,
                PaymentMethod.TARJETA,
                "Av. Falsa 123",
                "388123456",
                "",
                null,
                validCreateDto.details()
        );
        performPost(noStatusDto)
                .andExpect(status().isBadRequest());
    }

    @Test
    void create_MissingPaymentMethod() throws Exception {
        OrderCreateDto noPaymentDto = new OrderCreateDto(
                1L,
                null,
                "Av. Falsa 123",
                "388123456",
                "",
                Status.PENDIENTE,
                validCreateDto.details()
        );
        performPost(noPaymentDto)
                .andExpect(status().isBadRequest());
    }

    // ==========================================
    // Actualizar pedido (PUT)
    // ==========================================

    @Test
    void update_Success() throws Exception {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", PaymentMethod.TRANSFERENCIA);
        OrderDto updatedResponse = new OrderDto(
                VALID_ID,
                LocalDate.now(),
                Status.CONFIRMADO,
                350.0,
                PaymentMethod.TRANSFERENCIA,
                validResponseDto.address(),
                validResponseDto.phone(),
                validResponseDto.notes(),
                validResponseDto.details(),
                1L,
                "Juan",
                "Perez"
        );
        when(orderService.update(eq(VALID_ID), any(OrderEditDto.class))).thenReturn(updatedResponse);

        performPut(VALID_ID, editDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMADO"))
                .andExpect(jsonPath("$.paymentMethod").value("TRANSFERENCIA"));
    }

    @Test
    void update_Partial() throws Exception {
        OrderEditDto partialDto = new OrderEditDto("TERMINADO", null);
        OrderDto partialResponse = new OrderDto(
                VALID_ID,
                LocalDate.now(),
                Status.TERMINADO,
                350.0,
                PaymentMethod.TARJETA,
                validResponseDto.address(),
                validResponseDto.phone(),
                validResponseDto.notes(),
                validResponseDto.details(),
                1L,
                "Juan",
                "Perez"
        );

        when(orderService.update(eq(VALID_ID), any(OrderEditDto.class))).thenReturn(partialResponse);

        performPut(VALID_ID, partialDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("TERMINADO"))
                .andExpect(jsonPath("$.paymentMethod").value("TARJETA"));
    }

    @Test
    void update_NotFound() throws Exception {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", null);
        when(orderService.update(eq(INVALID_ID), any(OrderEditDto.class))).thenThrow(new ResourceNotFoundException(INVALID_ID));

        performPut(INVALID_ID, editDto)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }

    @Test
    void update_CancelSuccess() throws Exception {
        OrderEditDto cancelDto = new OrderEditDto("CANCELADO", null);
        OrderDto cancelResponse = new OrderDto(
                VALID_ID,
                LocalDate.now(),
                Status.CANCELADO,
                350.0,
                PaymentMethod.TARJETA,
                validResponseDto.address(),
                validResponseDto.phone(),
                validResponseDto.notes(),
                validResponseDto.details(),
                1L,
                "Juan",
                "Perez"
        );

        when(orderService.update(eq(VALID_ID), any(OrderEditDto.class))).thenReturn(cancelResponse);

        performPut(VALID_ID, cancelDto)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADO"));
    }

    @Test
    void update_WhenAlreadyCanceled() throws Exception {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", null);

        when(orderService.update(eq(VALID_ID), any(OrderEditDto.class)))
                .thenThrow(new BusinessException("No se puede cambiar el estado de este pedido"));

        performPut(VALID_ID, editDto)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("No se puede cambiar el estado de este pedido"));
    }

    // ==========================================
    // Eliminar Pedido (DELETE)
    // ==========================================

    @Test
    void delete_Success() throws Exception {
        doNothing().when(orderService).delete(VALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", VALID_ID))
                .andExpect(status().isNoContent());
    }

    @Test
    void delete_NotFound() throws Exception {
        doThrow(new ResourceNotFoundException(INVALID_ID)).when(orderService).delete(INVALID_ID);

        mockMvc.perform(delete(BASE_URL + "/{id}", INVALID_ID))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Entidad con id " + INVALID_ID + " no encontrada"));
    }
}