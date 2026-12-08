---
title: "Web application test from POJO to API"
description: "I wrote the same three payment tests as POJO, Spring, and API tests. Each version proved something the last one could not."
pubDate: 2026-12-08
tags: [payments]
heroImage: ../../assets/blog/web-application-test-from-pojo-to-api/zero-take-_0FRGiJdZY8-unsplash.jpg
heroAlt: "Dancers in blue and white Korean folk costumes perform with small drums and long ribbons on their hats"
heroCredit: "zero take"
heroCreditUrl: "https://unsplash.com/@zerotake"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/_0FRGiJdZY8"
---

I wrote the same three payment tests in three ways: first as POJO tests, then as Spring tests, and finally as API tests. Each version replaced some fake parts with real ones. The most useful lesson was that my POJO test passed partly because the test itself supplied the answer.

## Payment tests in my project

My team project, Kift, sells a gift coupon for 1,000 won, and PortOne handles the payments. I compared architectures for this code in [an earlier post](/blog/four-code-architectures-one-payment/). Since then, I have moved the payment code to [hexagonal architecture](/til/what-hexagonal-architecture-is/).

The three tests check these rules:

1. If a user prepares the same payment twice, the server saves it only once.
2. A user cannot pay for an expired order.
3. A user cannot complete another user's payment. The server returns 404.

The code below is shortened, and I translated the test names from Korean.

## POJO test

POJO means "plain old Java object". In a POJO test, I create the service with `new`. Spring does not start, and there is no database. Mockito mocks replace everything around the service:

```java
class PaymentServiceTest {
    OrderRepository orders = mock(OrderRepository.class);
    PaymentRepository payments = mock(PaymentRepository.class);
    UserRepository users = mock(UserRepository.class);
    PaymentClient portOne = mock(PaymentClient.class);

    PaymentService service = new PaymentService(
            payments, orders, mock(PortOneWebhookVerifier.class),
            users, portOne);
}
```

This is the first test. It prepares the same payment twice:

```java
@Test
void preparingTwiceSavesOnePayment() {
    givenOrderExpiringAt(LocalDateTime.now().plusHours(1));
    when(users.findByIdAndDeletedFalse(USER_ID))
            .thenReturn(Optional.of(buyer));
    when(payments.findByOrderId(ORDER_ID))
            .thenReturn(Optional.empty());
    when(payments.save(any(PaymentEntity.class)))
            .thenAnswer(call -> call.getArgument(0));

    PreparePaymentResponse first =
            service.prepare(ORDER_NO, USER_ID);

    ArgumentCaptor<PaymentEntity> captor =
            ArgumentCaptor.forClass(PaymentEntity.class);
    verify(payments).save(captor.capture());
    PaymentEntity saved = captor.getValue();

    when(payments.findByOrderId(ORDER_ID))
            .thenReturn(Optional.of(saved));
    PreparePaymentResponse second =
            service.prepare(ORDER_NO, USER_ID);

    assertThat(second.paymentId()).isEqualTo(first.paymentId());
    verify(payments, times(1)).save(any(PaymentEntity.class));
}
```

The whole class runs in about half a second, so I can run it after every small change. It works well for rules such as "an expired order cannot be paid".

The second test checks an expired order:

```java
@Test
void expiredOrderCannotBePaid() {
    givenOrderExpiringAt(LocalDateTime.now().minusMinutes(1));

    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> service.prepare(ORDER_NO, USER_ID));

    assertThat(error.getStatusCode())
            .isEqualTo(HttpStatus.CONFLICT);
    verifyNoInteractions(payments);
}
```

The third test sends a request from another user:

```java
@Test
void anotherUsersPaymentReturns404() {
    PaymentEntity payment = PaymentEntity.ready(
            "payment-1", ORDER_ID, USER_ID, 1_000);
    when(payments.findByPaymentId("payment-1"))
            .thenReturn(Optional.of(payment));

    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> service.complete("payment-1", 2L));

    assertThat(error.getStatusCode())
            .isEqualTo(HttpStatus.NOT_FOUND);
    verifyNoInteractions(portOne);
}
```

The first two tests use this method to create an order:

```java
private void givenOrderExpiringAt(LocalDateTime expiresAt) {
    OrderEntity order = OrderEntity.pending(
            ORDER_NO, USER_ID, 20L, 30L, 1, 1_000, expiresAt);
    // the database normally sets this ID
    setField(order, "id", ORDER_ID);
    when(orders.findLockedByOrderNoAndUserId(ORDER_NO, USER_ID))
            .thenReturn(Optional.of(order));
}
```

## What the POJO test can't prove

Look at this part of the test again:

```java
// The test says: "the second request finds the first payment"
when(payments.findByOrderId(ORDER_ID))
        .thenReturn(Optional.of(saved));
```

The second request has to find the payment that the first request saved. In this test, no database finds it. I told the mock to return it.

The test still proves something: if a payment exists, the service uses it again. However, it does not prove that the payment was saved or that the query can find it. For that, I needed a real database.

## Spring test

The Spring version starts the application and uses real repositories. Only the PortOne client and the webhook verifier are still mocks. In the code below, `-` marks what I removed and `+` marks what I added:

```diff
+@SpringBootTest
+@ActiveProfiles("test")
+@Transactional
+@RequiredArgsConstructor
+@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
 class PaymentServiceTest {
-    OrderRepository orders = mock(OrderRepository.class);
-    PaymentRepository payments = mock(PaymentRepository.class);
-    UserRepository users = mock(UserRepository.class);
-    PaymentClient portOne = mock(PaymentClient.class);
-
-    PaymentService service = new PaymentService(
-            payments, orders, mock(PortOneWebhookVerifier.class),
-            users, portOne);
+    private final PaymentService service;
+    private final OrderRepository orders;
+    private final PaymentRepository payments;
+    private final UserRepository users;
+
+    @MockitoBean PaymentClient portOne;
+    @MockitoBean PortOneWebhookVerifier webhookVerifier;
 }
```

The `test` profile connects to a separate MySQL database, so the tests never touch my development data:

```yaml
spring:
  datasource:
    jdbc-url: jdbc:mysql://localhost:3306/kift_order_payment_test?createDatabaseIfNotExist=true
  jpa:
    hibernate:
      ddl-auto: create-drop
```

The method that creates an order now saves real rows:

```diff
-private void givenOrderExpiringAt(LocalDateTime expiresAt) {
-    OrderEntity order = OrderEntity.pending(
-            ORDER_NO, USER_ID, 20L, 30L, 1, 1_000, expiresAt);
-    // the database normally sets this ID
-    setField(order, "id", ORDER_ID);
-    when(orders.findLockedByOrderNoAndUserId(ORDER_NO, USER_ID))
-            .thenReturn(Optional.of(order));
+private OrderEntity givenOrderExpiringAt(LocalDateTime expiresAt) {
+    UserEntity buyer = users.save(UserEntity.create(
+            "test@example.com", "encoded", "Hong Gildong",
+            "Gildong", "01000001111"));
+    return orders.save(OrderEntity.pending(
+            ORDER_NO, buyer.getId(),
+            20L, 30L, 1, 1_000, expiresAt));
 }
```

This is how the first test changed:

```diff
 @Test
 void preparingTwiceSavesOnePayment() {
-    givenOrderExpiringAt(LocalDateTime.now().plusHours(1));
-    when(users.findByIdAndDeletedFalse(USER_ID))
-            .thenReturn(Optional.of(buyer));
-    when(payments.findByOrderId(ORDER_ID))
-            .thenReturn(Optional.empty());
-    when(payments.save(any(PaymentEntity.class)))
-            .thenAnswer(call -> call.getArgument(0));
-
-    PreparePaymentResponse first =
-            service.prepare(ORDER_NO, USER_ID);
-
-    ArgumentCaptor<PaymentEntity> captor =
-            ArgumentCaptor.forClass(PaymentEntity.class);
-    verify(payments).save(captor.capture());
-    PaymentEntity saved = captor.getValue();
-
-    when(payments.findByOrderId(ORDER_ID))
-            .thenReturn(Optional.of(saved));
-    PreparePaymentResponse second =
-            service.prepare(ORDER_NO, USER_ID);
-
-    assertThat(second.paymentId()).isEqualTo(first.paymentId());
-    verify(payments, times(1)).save(any(PaymentEntity.class));
+    OrderEntity order = givenOrderExpiringAt(
+            LocalDateTime.now().plusHours(1));
+    long countBefore = payments.count();
+
+    PreparePaymentResponse first = service.prepare(
+            order.getOrderNo(), order.getUserId());
+    PreparePaymentResponse second = service.prepare(
+            order.getOrderNo(), order.getUserId());
+
+    assertThat(payments.count()).isEqualTo(countBefore + 1);
+    assertThat(first.paymentId()).isEqualTo(second.paymentId());
 }
```

Every `when(...)` line is gone. The second call finds the payment because the first call saved it in MySQL. `@Transactional` rolls back the data after each test.

In the expired order test, I now check the database instead of the mock:

```diff
 @Test
 void expiredOrderCannotBePaid() {
-    givenOrderExpiringAt(LocalDateTime.now().minusMinutes(1));
+    OrderEntity order = givenOrderExpiringAt(
+            LocalDateTime.now().minusHours(1));

     ResponseStatusException error = assertThrows(
             ResponseStatusException.class,
-            () -> service.prepare(ORDER_NO, USER_ID));
+            () -> service.prepare(
+                    order.getOrderNo(), order.getUserId()));

     assertThat(error.getStatusCode())
             .isEqualTo(HttpStatus.CONFLICT);
-    verifyNoInteractions(payments);
+    assertThat(payments.findByOrderId(order.getId())).isEmpty();
 }
```

In the third test, the payment is a saved row, not a value from a mock:

```diff
 @Test
 void anotherUsersPaymentReturns404() {
-    PaymentEntity payment = PaymentEntity.ready(
-            "payment-1", ORDER_ID, USER_ID, 1_000);
-    when(payments.findByPaymentId("payment-1"))
-            .thenReturn(Optional.of(payment));
+    OrderEntity order = givenOrderExpiringAt(
+            LocalDateTime.now().plusHours(1));
+    PaymentEntity payment = payments.save(
+            PaymentEntity.ready("payment-1", order.getId(),
+                    order.getUserId(), 1_000));

     ResponseStatusException error = assertThrows(
             ResponseStatusException.class,
-            () -> service.complete("payment-1", 2L));
+            () -> service.complete(payment.getPaymentId(),
+                    payment.getUserId() + 1L));

     assertThat(error.getStatusCode())
             .isEqualTo(HttpStatus.NOT_FOUND);
     verifyNoInteractions(portOne);
 }
```

## API test

The Spring test still calls a Java method. A real user sends an HTTP request, so the last version does the same with REST Assured. All API tests share this parent class:

```java
@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public class ApiTest {
    @Autowired private DatabaseCleanup databaseCleanup;
    @Autowired private JWTUtil jwtUtil;
    @LocalServerPort private int port;

    @BeforeEach
    void setUp() {
        RestAssured.port = port;
        // empties the order and payment tables
        databaseCleanup.execute();
    }

    protected RequestSpecification loginRequest() {
        String token = jwtUtil.createAccessToken(
                "user1@gmail.com", "Kim", "user1", "USER");
        return RestAssured.given()
                .header("Authorization", "Bearer " + token)
                .contentType(ContentType.JSON);
    }
}
```

The rollback from the Spring test does not work here. The server handles each request in its own thread and its own transaction. Instead, `DatabaseCleanup` empties the order and payment tables before each test.

The test class itself became smaller:

```diff
-@SpringBootTest
-@ActiveProfiles("test")
-@Transactional
-@RequiredArgsConstructor
-@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
-class PaymentServiceTest {
-    private final PaymentService service;
-    private final OrderRepository orders;
-    private final PaymentRepository payments;
-    private final UserRepository users;
+class PaymentApiTest extends ApiTest {
+    @Autowired OrderRepository orders;
+    @Autowired PaymentRepository payments;

     @MockitoBean PaymentClient portOne;
-    @MockitoBean PortOneWebhookVerifier webhookVerifier;
 }
```

This method sends the request:

```java
private ValidatableResponse prepare(OrderEntity order) {
    return loginRequest()
            .body("""
                    {"orderNo": "%s"}
                    """.formatted(order.getOrderNo()))
            .when().post("/api/v1/payments")
            .then();
}
```

With it, the expired order test becomes short:

```diff
 @Test
 void expiredOrderCannotBePaid() {
     OrderEntity order = givenOrderExpiringAt(
             LocalDateTime.now().minusHours(1));

-    ResponseStatusException error = assertThrows(
-            ResponseStatusException.class,
-            () -> service.prepare(
-                    order.getOrderNo(), order.getUserId()));
-
-    assertThat(error.getStatusCode())
-            .isEqualTo(HttpStatus.CONFLICT);
-    assertThat(payments.findByOrderId(order.getId())).isEmpty();
+    prepare(order).statusCode(409);
+
+    assertThat(payments.count()).isZero();
 }
```

In the first two versions, this test checked for a Java exception. Here it checks the 409 response that the browser would receive. The request also goes through the URL, the JSON body, and the login token.

The first test now reads the payment ID from the JSON response:

```diff
 @Test
 void preparingTwiceSavesOnePayment() {
     OrderEntity order = givenOrderExpiringAt(
             LocalDateTime.now().plusHours(1));
-    long countBefore = payments.count();
-
-    PreparePaymentResponse first = service.prepare(
-            order.getOrderNo(), order.getUserId());
-    PreparePaymentResponse second = service.prepare(
-            order.getOrderNo(), order.getUserId());
-
-    assertThat(payments.count()).isEqualTo(countBefore + 1);
-    assertThat(first.paymentId()).isEqualTo(second.paymentId());
+
+    String first = prepare(order).statusCode(200)
+            .extract().path("data.paymentId");
+    String second = prepare(order).statusCode(200)
+            .extract().path("data.paymentId");
+
+    assertThat(first).isNotBlank().isEqualTo(second);
+    assertThat(payments.findAll()).singleElement();
 }
```

The third test sends a request as user 1 for a payment that belongs to user 999:

```diff
 @Test
 void anotherUsersPaymentReturns404() {
-    OrderEntity order = givenOrderExpiringAt(
-            LocalDateTime.now().plusHours(1));
-    PaymentEntity payment = payments.save(
-            PaymentEntity.ready("payment-1", order.getId(),
-                    order.getUserId(), 1_000));
-
-    ResponseStatusException error = assertThrows(
-            ResponseStatusException.class,
-            () -> service.complete(payment.getPaymentId(),
-                    payment.getUserId() + 1L));
-
-    assertThat(error.getStatusCode())
-            .isEqualTo(HttpStatus.NOT_FOUND);
+    // user 999's payment
+    payments.save(
+            PaymentEntity.ready("payment-1", 10L, 999L, 1_000));
+
+    loginRequest()
+            .body("""
+                    {"paymentId": "payment-1"}
+                    """)
+            .when().post("/api/v1/payments/complete")
+            .then().statusCode(404);
+
     verifyNoInteractions(portOne);
 }
```

## Three tests side by side

| Test | Real parts | Fake parts | Time for 3 tests |
|---|---|---|---|
| POJO | `PaymentService`, entities | Repositories, PortOne, webhook verifier | 0.55 s |
| Spring | + Spring beans, MySQL | PortOne, webhook verifier | 4.0 s |
| API | + HTTP, login token, JSON | PortOne | 3.8 s |

Each time is the median of three runs on my MacBook. The API tests were not slower than the Spring tests, because both spend most of their time starting Spring.

## Is this TDD?

I was told that moving from POJO to Spring to API tests is a way of doing test-driven development (TDD). My commits show a different order:

```text
Dec 2  a068f93  PaymentService
Dec 6  3948dc2  POJO tests
Dec 6  8352c36  Spring tests
Dec 8  b82d0b2  API tests
```

In TDD, I would write a failing test first, then the code that makes it pass, and then clean up. I wrote `PaymentService` four days before its first test, so this was not TDD.

The two ideas answer different questions. TDD is about when I write a test. POJO, Spring, and API are about how much of the application a test covers. They work well together: I can start with a failing POJO test and then widen the scope.

## What I'd do differently

**I would keep the POJO tests.** Each new version replaced the old one, so the fast tests are gone. The three types prove different things, and the payment rules should have fast tests.

**I would test the riskiest code first.** This part of `PaymentService` decides whether a user gets a coupon or a refund, and it has no tests yet:

```java
if (paid.amount() != payment.getAmount()) {
    refund(payment, paid, "Wrong amount");
    return;
}
if (paid.paidAt().isAfter(expiredAt)) {
    refund(payment, paid, "Paid too late");
    return;
}
payment.markPaid(paid.transactionId());
order.markPaid();
```

A wrong amount and a late payment are both simple to create with a mock. My next step is to write those two POJO tests.

## Questions I still have

- How can I test that our database and PortOne always agree, for example when a refund succeeds but our server fails before saving it?
- When a POJO test and an API test check the same rule, should I keep both?
