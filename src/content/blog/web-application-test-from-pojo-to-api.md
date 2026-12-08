---
title: "Web application test from POJO to API"
description: "How to write a test in three steps, from POJO to Spring to API, and what each step proves."
pubDate: 2026-12-08
tags: [payments]
heroImage: ../../assets/blog/web-application-test-from-pojo-to-api/zero-take-_0FRGiJdZY8-unsplash.jpg
heroAlt: "Dancers in blue and white Korean folk costumes perform with small drums and long ribbons on their hats"
heroCredit: "zero take"
heroCreditUrl: "https://unsplash.com/@zerotake"
heroSource: "Unsplash"
heroSourceUrl: "https://unsplash.com/photos/_0FRGiJdZY8"
---

You can build a web application test in three steps: a POJO test, a Spring test, and an API test. Each step replaces some fake parts with real ones, so each test proves something the last one could not. This post shows how to write all three.

## The example

The example is the payment code from my team project, [Kift](/blog/four-code-architectures-one-payment/). It uses PortOne, an outside payment service. I wrote the same three tests at every step:

1. If a user prepares the same payment twice, the server saves it only once.
2. A user cannot pay for an expired order.
3. A user cannot complete another user's payment.

The code is shortened, and I translated the test names from Korean.

## Step 1: POJO test

POJO means "plain old Java object". A POJO test runs without Spring and without a database. Use it to check the rules inside one class.

1. Replace everything around the class with mocks.
2. Create the class yourself with `new`.
3. Tell the mocks what to return, call the method, and check the result.

The mocks and the service look like this:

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

Most tests need some data first. This method creates an order and tells the mock to return it:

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

The first test prepares the same payment twice:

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

The second test expects an exception, because the order has expired:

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

The third test calls the method with another user's ID:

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

## What the POJO test can't prove

Look at this part of the first test again:

```java
// The test says: "the second request finds the first payment"
when(payments.findByOrderId(ORDER_ID))
        .thenReturn(Optional.of(saved));
```

The second call has to find the payment that the first call saved. In this test, no database finds it. I told the mock to return it.

The test still proves something: if a payment exists, the service uses it again. However, it does not prove that the payment was saved or that the query can find it. For that, you need a real database.

## Step 2: Spring test

A Spring test starts the application and uses a real database. Use it to check that your classes, queries, and tables work together.

1. Add `@SpringBootTest` and let Spring create the service.
2. Connect to a separate test database.
3. Replace each `when(...)` with real saved data.
4. Keep mocks only for outside services.

The test class changes first:

```java
@SpringBootTest
@ActiveProfiles("test")
@Transactional
@RequiredArgsConstructor
@TestConstructor(autowireMode = TestConstructor.AutowireMode.ALL)
class PaymentServiceTest {
    private final PaymentService service;
    private final OrderRepository orders;
    private final PaymentRepository payments;
    private final UserRepository users;

    @MockitoBean PaymentClient portOne;
    @MockitoBean PortOneWebhookVerifier webhookVerifier;
}
```

`@Transactional` rolls back the data after each test. The `test` profile points to a separate MySQL database, so the tests never touch the development data:

```yaml
spring:
  datasource:
    jdbc-url: jdbc:mysql://localhost:3306/kift_order_payment_test?createDatabaseIfNotExist=true
  jpa:
    hibernate:
      ddl-auto: create-drop
```

The method that creates an order now saves real rows:

```java
private OrderEntity givenOrderExpiringAt(LocalDateTime expiresAt) {
    UserEntity buyer = users.save(UserEntity.create(
            "test@example.com", "encoded", "Hong Gildong",
            "Gildong", "01000001111"));
    return orders.save(OrderEntity.pending(
            ORDER_NO, buyer.getId(),
            20L, 30L, 1, 1_000, expiresAt));
}
```

The first test no longer needs `when(...)`. The second call finds the payment because the first call saved it in MySQL:

```java
@Test
void preparingTwiceSavesOnePayment() {
    OrderEntity order = givenOrderExpiringAt(
            LocalDateTime.now().plusHours(1));
    long countBefore = payments.count();

    PreparePaymentResponse first = service.prepare(
            order.getOrderNo(), order.getUserId());
    PreparePaymentResponse second = service.prepare(
            order.getOrderNo(), order.getUserId());

    assertThat(payments.count()).isEqualTo(countBefore + 1);
    assertThat(first.paymentId()).isEqualTo(second.paymentId());
}
```

The second test checks the database instead of the mock:

```java
@Test
void expiredOrderCannotBePaid() {
    OrderEntity order = givenOrderExpiringAt(
            LocalDateTime.now().minusHours(1));

    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> service.prepare(
                    order.getOrderNo(), order.getUserId()));

    assertThat(error.getStatusCode())
            .isEqualTo(HttpStatus.CONFLICT);
    assertThat(payments.findByOrderId(order.getId())).isEmpty();
}
```

In the third test, the payment is a saved row:

```java
@Test
void anotherUsersPaymentReturns404() {
    OrderEntity order = givenOrderExpiringAt(
            LocalDateTime.now().plusHours(1));
    PaymentEntity payment = payments.save(
            PaymentEntity.ready("payment-1", order.getId(),
                    order.getUserId(), 1_000));

    ResponseStatusException error = assertThrows(
            ResponseStatusException.class,
            () -> service.complete(payment.getPaymentId(),
                    payment.getUserId() + 1L));

    assertThat(error.getStatusCode())
            .isEqualTo(HttpStatus.NOT_FOUND);
    verifyNoInteractions(portOne);
}
```

## Step 3: API test

A Spring test still calls a Java method, but a real user sends an HTTP request. An API test does the same. Use it to check the URL, the JSON, the login, and the status code.

1. Start the server on a random port.
2. Clean the database before each test.
3. Send a real request with a login token.
4. Check the response, and then check the database.

A shared parent class starts the server, cleans the database, and prepares the login token:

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
                "user1@example.com", "Kim", "user1", "USER");
        return RestAssured.given()
                .header("Authorization", "Bearer " + token)
                .contentType(ContentType.JSON);
    }
}
```

The rollback from the Spring test does not work here, because the server handles each request in its own thread and its own transaction. That is why `DatabaseCleanup` empties the tables.

Now the test class itself is small:

```java
class PaymentApiTest extends ApiTest {
    @Autowired OrderRepository orders;
    @Autowired PaymentRepository payments;

    @MockitoBean PaymentClient portOne;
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

The first test reads the payment ID from the JSON response:

```java
@Test
void preparingTwiceSavesOnePayment() {
    OrderEntity order = givenOrderExpiringAt(
            LocalDateTime.now().plusHours(1));

    String first = prepare(order).statusCode(200)
            .extract().path("data.paymentId");
    String second = prepare(order).statusCode(200)
            .extract().path("data.paymentId");

    assertThat(first).isNotBlank().isEqualTo(second);
    assertThat(payments.findAll()).singleElement();
}
```

The second test checked for a Java exception before. Now it checks the 409 response that the browser would receive:

```java
@Test
void expiredOrderCannotBePaid() {
    OrderEntity order = givenOrderExpiringAt(
            LocalDateTime.now().minusHours(1));

    prepare(order).statusCode(409);

    assertThat(payments.count()).isZero();
}
```

The third test logs in as user 1 and tries to complete a payment that belongs to user 999:

```java
@Test
void anotherUsersPaymentReturns404() {
    // user 999's payment
    payments.save(
            PaymentEntity.ready("payment-1", 10L, 999L, 1_000));

    loginRequest()
            .body("""
                    {"paymentId": "payment-1"}
                    """)
            .when().post("/api/v1/payments/complete")
            .then().statusCode(404);

    verifyNoInteractions(portOne);
}
```

## Three tests side by side

| Test | Use it to check | Still fake | Time for 3 tests |
|---|---|---|---|
| POJO | Rules inside one class | Everything around the class | 0.55 s |
| Spring | Saving and finding data | Outside services | 4.0 s |
| API | The whole request and response | Outside services | 3.8 s |

Each time is the median of three runs on my MacBook. The API tests were not slower than the Spring tests, because both spend most of their time starting Spring.

When I moved to the next step, I replaced the old tests. Next time I will keep the POJO tests, because they are fast and they check the rules directly.

## Is this TDD?

I was told that this order is a way of doing test-driven development (TDD). The order alone is not TDD. In TDD, you write a failing test first, then the code that makes it pass, and then you clean up. I wrote the payment code before these tests, so mine was not TDD.

TDD is about when you write a test. POJO, Spring, and API are about how much of the application a test covers. You can combine them: start with a failing POJO test, make it pass, and then move on to the Spring and API tests.

## Questions I still have

- How can I test that my database and an outside payment service always agree?
- When a POJO test and an API test check the same rule, should I keep both?
