package com.utn.foodstore.service;

import com.utn.foodstore.dto.OrderCreateDto;
import com.utn.foodstore.dto.OrderDetailCreateDto;
import com.utn.foodstore.dto.OrderDto;
import com.utn.foodstore.dto.OrderEditDto;
import com.utn.foodstore.exception.BusinessException;
import com.utn.foodstore.exception.ResourceNotFoundException;
import com.utn.foodstore.model.Order;
import com.utn.foodstore.model.OrderDetail;
import com.utn.foodstore.model.Product;
import com.utn.foodstore.model.User;
import com.utn.foodstore.model.enums.PaymentMethod;
import com.utn.foodstore.model.enums.Status;
import com.utn.foodstore.repository.OrderRepository;
import com.utn.foodstore.repository.ProductRepository;
import com.utn.foodstore.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private OrderService orderService;

    // --- Constantes ---
    private static final Long VALID_ID = 1L;
    private static final Long INVALID_ID = 999L;

    // --- Mocks centralizados ---
    private User userMock;
    private Product product1;
    private Product product2;
    private OrderCreateDto validCreateDto;
    private Order orderMock;

    @BeforeEach
    void setUp() {
        userMock = User.builder().id(1L).name("Juan").lastName("Perez").build();

        product1 = Product.builder().id(1L).name("Producto 1").price(100.0).stock(10).available(true).build();
        product2 = Product.builder().id(2L).name("Producto 2").price(50.0).stock(20).available(true).build();

        List<OrderDetailCreateDto> detailCreate = List.of(
                new OrderDetailCreateDto(1L, 2),
                new OrderDetailCreateDto(2L, 3)
        );
        validCreateDto = new OrderCreateDto(1L, PaymentMethod.TARJETA, "Av. Falsa 123",
                "388123456", "Entregar rápido", Status.PENDIENTE, detailCreate);

        orderMock = Order.builder()
                .id(VALID_ID)
                .status(Status.PENDIENTE)
                .paymentMethod(PaymentMethod.TARJETA)
                .address("Av. Falsa 123")
                .phone("388123456")
                .user(userMock)
                .build();
    }

    // --- Métodos Helper ---
    private void mockUserAndProductsForCreate() {
        when(userRepository.findByIdOrThrow(1L)).thenReturn(userMock);
        when(productRepository.findAllById(List.of(1L, 2L))).thenReturn(List.of(product1, product2));
    }

    // ==========================================
    // TESTS para list()
    // ==========================================

    @Test
    void list_Scenario1_Success() {
        when(orderRepository.findAll()).thenReturn(List.of(orderMock));

        List<OrderDto> result = orderService.list();

        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        assertEquals(Status.PENDIENTE, result.get(0).status());
    }

    @Test
    void list_Empty() {
        when(orderRepository.findAll()).thenReturn(List.of());

        List<OrderDto> result = orderService.list();

        assertTrue(result.isEmpty());
    }

    // ==========================================
    // TESTS para getById()
    // ==========================================

    @Test
    void getById_Success() {
        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);

        OrderDto result = orderService.getById(VALID_ID);

        assertNotNull(result);
        assertEquals(VALID_ID, result.id());
    }

    @Test
    void getById_NotFound() {
        when(orderRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> orderService.getById(INVALID_ID));
    }

    // ==========================================
    // TESTS para listByUser()
    // ==========================================

    @Test
    void listByUser_Success() {
        when(userRepository.existsById(VALID_ID)).thenReturn(true);
        when(orderRepository.findByUser(VALID_ID)).thenReturn(List.of(orderMock));

        List<OrderDto> result = orderService.listByUser(VALID_ID);

        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        assertEquals(Status.PENDIENTE, result.get(0).status());
    }

    @Test
    void listByUser_Empty() {
        Long userIdWithoutOrders = 2L;
        when(userRepository.existsById(userIdWithoutOrders)).thenReturn(true);
        when(orderRepository.findByUser(userIdWithoutOrders)).thenReturn(List.of());

        List<OrderDto> result = orderService.listByUser(userIdWithoutOrders);

        assertTrue(result.isEmpty());
    }

    @Test
    void listByUser_UserNotFound() {
        when(userRepository.existsById(INVALID_ID)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> orderService.listByUser(INVALID_ID));
        verify(orderRepository, never()).findByUser(anyLong());
    }

    // ==========================================
    // TESTS para create()
    // ==========================================

    @Test
    void create_Success() {
        mockUserAndProductsForCreate();

        when(orderRepository.save(any(Order.class))).thenAnswer(i -> {
            Order o = i.getArgument(0);
            o.setId(1L);
            return o;
        });

        OrderDto result = orderService.create(validCreateDto);

        assertNotNull(result);
        assertEquals(Status.PENDIENTE, result.status());
        assertEquals(PaymentMethod.TARJETA, result.paymentMethod());
        assertEquals(LocalDate.now(), result.date());
        assertEquals(8, product1.getStock());
        assertEquals(17, product2.getStock());

        verify(productRepository).saveAll(any());
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    void create_UserNotFound() {
        OrderCreateDto notFoundDto = new OrderCreateDto(
                INVALID_ID,
                validCreateDto.paymentMethod(),
                validCreateDto.address(),
                validCreateDto.phone(),
                validCreateDto.notes(),
                validCreateDto.status(),
                validCreateDto.details()
        );

        when(userRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> orderService.create(notFoundDto));

        verify(orderRepository, never()).save(any());
    }

    @Test
    void create_ProductUnavailable() {
        product1.setAvailable(false);
        mockUserAndProductsForCreate();

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> orderService.create(validCreateDto));

        assertEquals("El producto " + product1.getName() + " no está disponible para la venta", ex.getMessage());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void create_InsufficientStock() {
        product1.setStock(1);
        mockUserAndProductsForCreate();

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> orderService.create(validCreateDto));

        assertEquals("Stock insuficiente para " + product1.getName() + ". Disponible: 1, Solicitado: 2", ex.getMessage());
        verify(orderRepository, never()).save(any());
    }

    // ==========================================
    // TESTS para update()
    // ==========================================

    @Test
    void update_Success() {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", PaymentMethod.TRANSFERENCIA);

        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArguments()[0]);

        OrderDto result = orderService.update(VALID_ID, editDto);

        assertEquals(Status.CONFIRMADO, result.status());
        assertEquals(PaymentMethod.TRANSFERENCIA, result.paymentMethod());
    }

    @Test
    void update_PartialUpdate() {
        OrderEditDto partialDto = new OrderEditDto("TERMINADO", null);

        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArguments()[0]);

        OrderDto result = orderService.update(VALID_ID, partialDto);

        assertEquals(Status.TERMINADO, result.status());
        assertEquals(PaymentMethod.TARJETA, result.paymentMethod());
    }

    @Test
    void update_NotFound() {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", null);
        when(orderRepository.findByIdOrThrow(INVALID_ID))
                .thenThrow(new ResourceNotFoundException(INVALID_ID));

        assertThrows(ResourceNotFoundException.class, () -> orderService.update(INVALID_ID, editDto));
        verify(orderRepository, never()).save(any());
    }

    @Test
    void update_CancelRestoresStock() {
        OrderDetail detail = OrderDetail.builder().product(product1).quantity(2).build();
        orderMock.setDetails(List.of(detail));

        OrderEditDto cancelDto = new OrderEditDto("CANCELADO", null);

        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);
        when(orderRepository.save(any(Order.class))).thenAnswer(i -> i.getArguments()[0]);

        OrderDto result = orderService.update(VALID_ID, cancelDto);

        assertEquals(Status.CANCELADO, result.status());
        assertEquals(12, product1.getStock());
        verify(productRepository, times(1)).save(product1);
    }

    @Test
    void update_ThrowsExceptionWhenAlreadyCanceled() {
        OrderEditDto editDto = new OrderEditDto("CONFIRMADO", null);
        orderMock.setStatus(Status.CANCELADO);

        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> orderService.update(VALID_ID, editDto));

        assertTrue(exception.getMessage().contains("No se puede cambiar el estado de este pedido"));

        verify(orderRepository, never()).save(any());
        verify(productRepository, never()).save(any());
    }

    @Test
    void update_ThrowsExceptionWhenAlreadyTerminated() {
        OrderEditDto editDto = new OrderEditDto("CANCELADO", null);
        orderMock.setStatus(Status.TERMINADO);

        when(orderRepository.findByIdOrThrow(VALID_ID)).thenReturn(orderMock);

        assertThrows(BusinessException.class, () -> orderService.update(VALID_ID, editDto));
        verify(orderRepository, never()).save(any());
    }

    // ==========================================
    // TESTS para delete()
    // ==========================================

    @Test
    void delete_Success() {
        when(orderRepository.existsById(VALID_ID)).thenReturn(true);
        doNothing().when(orderRepository).deleteById(VALID_ID);

        orderService.delete(VALID_ID);

        verify(orderRepository).deleteById(VALID_ID);
    }

    @Test
    void delete_NotFound() {
        when(orderRepository.existsById(INVALID_ID)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> orderService.delete(INVALID_ID));
        verify(orderRepository, never()).deleteById(anyLong());
    }
}