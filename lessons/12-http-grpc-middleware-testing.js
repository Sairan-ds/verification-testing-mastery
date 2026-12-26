window.QA_LESSONS['12-http-grpc-middleware-testing'] = {
  lead: 'Если вы вызываете хендлер Go напрямую в обход роутера и цепочки middleware, тесты останутся зелёными даже при дыре в авторизации (IDOR), сломанном роутинге параметров, утечке стектрейса в 500 и зависании на гигантском теле запроса. Разбираем полный транспортный стек через httptest.NewServer, gRPC bufconn, матрицу AuthN/AuthZ и строгие контракты ошибок.',
  html: `
    <section class="lesson-section">
      <h2 id="handler-vs-full-stack">Почему тест «голого» хендлера пропускает дыры безопасности и роутинга</h2>
      <p>Частая картина в Go-сервисах: разработчик пишет тест, который вызывает напрямую <code>h.GetOrder(rec, reqWithInjectedUserCtx)</code>. Такой тест проверяет сам метод, но полностью слеп ко всему, что происходит вокруг него. Вы не заметите, что новый маршрут в <code>chi</code> или <code>net/http</code> случайно зарегистрировали вне группы с <code>AuthMiddleware</code>; что параметр пути <code>{order_id}</code> переименовали в <code>{id}</code> и роутер отдаёт пустую строку; что забыли ограничить размер тела запроса через <code>http.MaxBytesReader</code>; или что паника внутри сериализатора роняет весь сервер без <code>RecoveryMiddleware</code>.</p>
      <p>На транспортном слое Go-сервис нужно проверять <strong>через собранный роутер (или gRPC-сервер) со всем боевым стеком middleware и интерцепторов</strong>. Один и тот же конструктор <code>NewHTTPHandler(deps)</code> используется и в <code>cmd/server/main.go</code>, и в <code>httptest.NewServer</code> внутри теста — тогда расхождение конфигурации роутинга или прав между тестом и продакшеном становится физически невозможным.</p>

      <div class="widget-card" id="transportStackWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Полный стек HTTP / gRPC-запроса под тестированием</div>
            <div class="widget-subtitle">Кликните по любому слою (или выберите клавишей Enter), чтобы увидеть, что именно он проверяет и что ломается при обходе</div>
          </div>
          <span class="badge badge-cobalt">httptest · bufconn · AuthZ</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Схема прохождения запроса через все слои HTTP и gRPC транспорта в функциональном тесте">
              <defs>
                <marker id="qa12Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ВХОД, БЕЗОПАСНОСТЬ И ЛИМИТЫ</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ВАЛИДАЦИЯ, ХЕНДЛЕР И КОНТРАКТ ОТВЕТА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa12Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa12Arrow)" />
                <line class="svg-arrow" x1="364" y1="176" x2="412" y2="86" marker-end="url(#qa12Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa12Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa12Arrow)" />
              </g>

              <g class="svg-node active" data-node="wire" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Клиент и сеть</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">NewServer / bufconn</text>
              </g>

              <g class="svg-node" data-node="mw" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Recovery &amp; Timeout</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">Request-ID · deadline</text>
              </g>

              <g class="svg-node" data-node="auth" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. AuthN (JWT/Token) + AuthZ / IDOR проверка</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">401 Unauthenticated · 403/404 чужой ресурс</text>
              </g>

              <g class="svg-node" data-node="decode" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Лимит и парсинг</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">MaxBytes · strict JSON</text>
              </g>

              <g class="svg-node" data-node="handler" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Роутер и Handler</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">path/query → usecase</text>
              </g>

              <g class="svg-node" data-node="errmap" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Маппинг доменных ошибок и сериализация</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">стабильный JSON/status · 0 утечек SQL и стеков</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="transportStackInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="httptest-server-vs-recorder">httptest.NewServer против httptest.NewRecorder: где граница</h2>
      <p>В стандартной библиотеке <code>net/http/httptest</code> есть два инструмента, и их часто путают:</p>
      <ul>
        <li><strong><code>httptest.NewRecorder()</code></strong> не открывает сокет и просто записывает ответ в буфер памяти. Он хорош для точечной проверки одного middleware (например, парсера заголовка <code>X-Request-ID</code>) или простого хендлера, но пропускает реальную работу HTTP-стека: нормализацию заголовков, <code>Content-Length</code>, потоковое чтение, таймауты клиента, редиректы, закрытие тела и реальную отмену <code>r.Context()</code> при обрыве TCP.</li>
        <li><strong><code>httptest.NewServer(router)</code></strong> поднимает настоящий HTTP-сервер на случайном свободном порту <code>127.0.0.1:0</code> (ноль конфликтов портов при <code>t.Parallel()</code>!) и даёт готовый <code>srv.Client()</code>. Запуск занимает меньше миллисекунды, а тест проходит реальный клиентский транспорт. Не забывайте регистрировать <code>t.Cleanup(srv.Close)</code>, а не <code>defer</code>, если внутри есть параллельные подтесты.</li>
      </ul>

<pre><code>func TestOrdersAPI_FullRouterStack(t *testing.T) {
    t.Parallel()
    pool := NewTestDB(t)
    router := NewHTTPHandler(pool, testJWTVerifier)

    srv := httptest.NewServer(router)
    t.Cleanup(srv.Close)

    client := srv.Client()
    client.Timeout = 3 * time.Second

    req, err := http.NewRequest(http.MethodPost, srv.URL+"/api/v1/orders", strings.NewReader("{\"amount_cents\":-10}"))
    require.NoError(t, err)
    req.Header.Set("Authorization", "Bearer "+issueToken(t, "user-1", "customer"))
    req.Header.Set("Content-Type", "application/json")

    resp, err := client.Do(req)
    require.NoError(t, err)
    defer resp.Body.Close()

    require.Equal(t, http.StatusUnprocessableEntity, resp.StatusCode)
    require.Equal(t, "application/json", resp.Header.Get("Content-Type"))
    require.NotEmpty(t, resp.Header.Get("X-Request-ID"))
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="grpc-bufconn-testing">Тестирование gRPC в памяти через bufconn: интерцепторы и статусы</h2>
      <p>Для gRPC-сервисов самый частый антипаттерн — вызывать Go-метод <code>srv.GetOrder(ctx, req)</code> напрямую. Такой тест полностью обходит сериализацию Protobuf (включая <code>oneof</code>, <code>Timestamp</code> и <code>fieldmask</code>), метаданные <code>metadata.MD</code>, унарные и стримовые интерцепторы (AuthN, валидацию <code>protovalidate</code>, recovery, метрики) и преобразование ошибок в <code>google.golang.org/grpc/status</code>.</p>
      <p>В <code>gRPC-Go</code> для этого создан пакет <code>google.golang.org/grpc/test/bufconn</code>: он эмулирует сетевой <code>net.Listener</code> целиком в памяти без открытия TCP-портов. На стороне клиента в актуальном gRPC-Go используйте современный <code>grpc.NewClient("passthrough:///bufnet", ...)</code> (старый <code>grpc.DialContext</code> помечен устаревшим). Каждый тест получает полный gRPC-тракт с нулевой задержкой сети и стопроцентной изоляцией при <code>t.Parallel()</code>.</p>

<pre><code>func startBufconnServer(t *testing.T, svc pb.OrderServiceServer, interceptors ...grpc.UnaryServerInterceptor) pb.OrderServiceClient {
    t.Helper()
    lis := bufconn.Listen(1024 * 1024)
    srv := grpc.NewServer(grpc.ChainUnaryInterceptor(interceptors...))
    pb.RegisterOrderServiceServer(srv, svc)

    go func() {
        _ = srv.Serve(lis)
    }()

    dialer := func(ctx context.Context, _ string) (net.Conn, error) {
        return lis.DialContext(ctx)
    }
    conn, err := grpc.NewClient(
        "passthrough:///bufnet",
        grpc.WithContextDialer(dialer),
        grpc.WithTransportCredentials(insecure.NewCredentials()),
    )
    require.NoError(t, err)

    t.Cleanup(func() {
        _ = conn.Close()
        srv.GracefulStop()
        _ = lis.Close()
    })
    return pb.NewOrderServiceClient(conn)
}

func TestOrderGRPC_PermissionDeniedOnForeignOrder(t *testing.T) {
    t.Parallel()
    client := startBufconnServer(t, newTestOrderServer(t), recoveryInterceptor, authInterceptor)

    // Токен user-2 пытается прочитать заказ, принадлежащий user-1
    md := metadata.Pairs("authorization", "Bearer "+issueToken(t, "user-2", "customer"))
    ctx := metadata.NewOutgoingContext(context.Background(), md)

    _, err := client.GetOrder(ctx, &amp;pb.GetOrderRequest{OrderId: "ord-owned-by-user-1"})
    require.Equal(t, codes.PermissionDenied, status.Code(err))
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="authz-idor-matrix">Матрица AuthN/AuthZ и защита от IDOR на каждую ручку</h2>
      <p>По статистике OWASP API Security Top 10, уязвимость номер один в продакшен-API — <strong>BOLA / IDOR (Broken Object Level Authorization)</strong>: аутентифицированный пользователь <code>user-2</code> подставляет чужой идентификатор <code>/api/v1/orders/ord-105</code> и спокойно получает чужой заказ или отменяет чужую доставку. В ручном тестировании это проверяют редко, а кодинг-агенты почти никогда не пишут такой тест сами.</p>
      <p>Закрывается эта дыра железным правилом: <strong>каждый защищённый эндпоинт (HTTP и gRPC) обязан иметь табличный тест матрицы доступа из четырёх ролей</strong>:</p>
      <ol>
        <li><strong>Аноним / просроченный или поддельный JWT</strong> → строго <code>401 Unauthorized</code> (gRPC <code>codes.Unauthenticated</code>).</li>
        <li><strong>Авторизованный владелец ресурса (свой tenant / user_id)</strong> → <code>200 OK</code> (gRPC <code>codes.OK</code>).</li>
        <li><strong>Другой пользователь того же уровня (IDOR-атака на чужой ID)</strong> → <code>403 Forbidden</code> или <code>404 Not Found</code> (anti-enumeration, если сам факт существования ID — секрет), gRPC <code>codes.PermissionDenied</code> / <code>codes.NotFound</code>.</li>
        <li><strong>Недостаточная роль (обычный пользователь бьёт в админскую ручку)</strong> → <code>403 Forbidden</code> (gRPC <code>codes.PermissionDenied</code>).</li>
      </ol>

      <div class="widget-card" id="transportMatrixWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Планировщик покрытия транспортного слоя (HTTP / gRPC)</div>
            <div class="widget-subtitle">Оцените объём обязательных кейсов и закрытие угроз OWASP API под ваш профиль сервиса</div>
          </div>
          <span class="badge badge-accent">Transport Coverage Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="trPresets">
            <button type="button" class="preset-btn active" data-preset="public-read">Публичный каталог (read-only)</button>
            <button type="button" class="preset-btn" data-preset="customer-api">Личный кабинет клиента (B2C)</button>
            <button type="button" class="preset-btn" data-preset="b2b-billing">B2B-биллинг и мультитенант</button>
            <button type="button" class="preset-btn" data-preset="grpc-internal">Внутренний gRPC-сервис (bufconn)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Защищённых эндпоинтов / RPC-методов</span>
                <span class="calc-field-val" id="trEndpointsVal">6</span>
              </span>
              <input type="range" id="trEndpointsInput" min="1" max="30" step="1" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Ролей доступа в системе</span>
                <span class="calc-field-val" id="trRolesVal">2</span>
              </span>
              <input type="range" id="trRolesInput" min="1" max="6" step="1" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Граничных полей валидации на ручку</span>
                <span class="calc-field-val" id="trFieldsVal">3</span>
              </span>
              <input type="range" id="trFieldsInput" min="1" max="10" step="1" value="3" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Кодов доменных ошибок (404/409/422...)</span>
                <span class="calc-field-val" id="trErrsVal">3</span>
              </span>
              <input type="range" id="trErrsInput" min="1" max="8" step="1" value="3" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="trFullStackToggle" checked />
              <span>Полный стек роутера / <code>bufconn</code> с middleware</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="trIdorToggle" />
              <span>Матрица AuthN/AuthZ + IDOR (чужой ресурс)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="trLimitsToggle" />
              <span><code>MaxBytesReader</code>, таймаут контекста и recovery</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Обязательных кейсов в матрице</div>
              <div class="metric-value" id="trCasesVal">48</div>
              <div class="metric-hint" id="trCasesHint">Включая валидацию и коды ошибок</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Закрытие угроз OWASP API</div>
              <div class="metric-value" id="trSecVal">52%</div>
              <div class="metric-hint" id="trSecHint">Есть открытый риск IDOR</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время прогона (t.Parallel)</div>
              <div class="metric-value" id="trTimeVal">0.9 с</div>
              <div class="metric-hint" id="trTimeHint">Через NewServer / bufconn</div>
            </div>
          </div>

          <div class="bar-rows" id="trBars"></div>
          <div class="calc-verdict" id="trVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="error-contracts-and-timeouts">Контракты ошибок, лимиты тела и таймауты контекста</h2>
      <p>Клиенты (фронтенд, мобильные приложения и смежные сервисы) завязываются не только на 200 OK, но и на точную структуру ошибок. Если доменная ошибка <code>ErrDuplicateEmail</code> из-за пропущенной ветки <code>switch</code> улетает наружу как <code>500 Internal Server Error</code> с текстом <code>pq: duplicate key value violates unique constraint "users_email_idx"</code>, вы одновременно ломаете UX, зажигаете ложный алерт 5xx в мониторинге и раскрываете схему базы данных.</p>
      <p>Переключите вкладки ниже, чтобы сверить эталонные проверки контрактов ошибок для HTTP, gRPC и парсинга JSON.</p>

      <div class="widget-card" id="errorContractsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Контракт транспортного слоя: HTTP, gRPC и JSON edge cases</div>
            <div class="widget-subtitle">Что проверять в функциональных тестах каждого эндпоинта</div>
          </div>
          <span class="badge badge-violet">HTTP · gRPC · JSON Hardening</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="http">Маппинг HTTP-ошибок</button>
            <button type="button" class="tab-btn" data-tab="grpc">Маппинг gRPC-статусов</button>
            <button type="button" class="tab-btn" data-tab="json">JSON, MaxBytes и таймаут</button>
          </div>

          <div class="tab-panel active" data-panel="http">
            <p><strong>Обязательный контракт:</strong> единый формат тела ошибки (например, RFC 9457 Problem Details или <code>{code, message, request_id}</code>) и чёткая таблица маппинга: <code>ErrNotFound → 404</code>, <code>ErrConflict → 409</code>, <code>ErrValidation → 400/422</code>, <code>ErrRateLimit → 429 + Retry-After</code>.</p>
            <p><strong>Анти-утечка в тесте:</strong> при искусственной внутренней ошибке БД проверяйте, что статус <code>500</code>, тело содержит стабильный код <code>INTERNAL_ERROR</code> и <strong>не содержит</strong> слов <code>sql</code>, <code>postgres</code>, <code>relation</code> или путей к файлам <code>.go</code>.</p>
          </div>

          <div class="tab-panel" data-panel="grpc">
            <p><strong>Обязательный контракт:</strong> никогда не возвращайте из gRPC-метода сырую <code>fmt.Errorf(...)</code> — фреймворк превратит её в <code>codes.Unknown</code>. Тест проверяет точный <code>status.Code(err)</code>: <code>InvalidArgument</code>, <code>Unauthenticated</code>, <code>PermissionDenied</code>, <code>NotFound</code>, <code>AlreadyExists</code>, <code>FailedPrecondition</code>, <code>ResourceExhausted</code>.</p>
            <p><strong>Метаданные и детали:</strong> если клиенты читают <code>errdetails.BadRequest</code> с перечнем невалидных полей, проверяйте <code>st.Details()</code> прямо в bufconn-тесте.</p>
          </div>

          <div class="tab-panel" data-panel="json">
            <p><strong>Лимит тела:</strong> отправьте в POST-ручку тело на 2 МБ при лимите 1 МБ (<code>http.MaxBytesReader</code>) и убедитесь, что сервер мгновенно вернул <code>413 Request Entity Too Large</code>, не съев память на аллокацию.</p>
            <p><strong>Коварные кейсы JSON:</strong> неизвестные поля при <code>dec.DisallowUnknownFields()</code>, хвостовой мусор после первого JSON-объекта, пустое тело (<code>EOF</code>), разница между <code>0</code>, <code>null</code> и отсутствующим полем (для PATCH-запросов) и RFC3339-даты с разными часовыми поясами.</p>
            <p><strong>Отмена контекста:</strong> запустите запрос с <code>context.WithTimeout(ctx, 20*time.Millisecond)</code> к медленному зависимому слою и проверьте, что сервер прекращает работу, не утекает горутиной и корректно завершает запрос.</p>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Доменная ситуация</th>
              <th>HTTP-статус</th>
              <th>gRPC status.Code</th>
              <th>Обязательный ассерт в тесте</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Нет или невалидный токен</strong></td>
              <td class="mono">401 Unauthorized</td>
              <td class="mono">codes.Unauthenticated</td>
              <td>Запрос отсечён на уровне AuthMiddleware до обращения к БД.</td>
            </tr>
            <tr>
              <td><strong>Чужой ресурс (IDOR) / нет роли</strong></td>
              <td class="mono">403 или 404</td>
              <td class="mono">PermissionDenied / NotFound</td>
              <td>Тело ответа не раскрывает данные чужого объекта и не даёт 200 OK.</td>
            </tr>
            <tr>
              <td><strong>Невалидные поля / формат</strong></td>
              <td class="mono">400 или 422</td>
              <td class="mono">codes.InvalidArgument</td>
              <td>Стабильный код ошибки и список полей (или <code>errdetails.BadRequest</code>).</td>
            </tr>
            <tr>
              <td><strong>Конфликт уникальности / состояния</strong></td>
              <td class="mono">409 Conflict</td>
              <td class="mono">AlreadyExists / FailedPrecondition</td>
              <td>Ошибки <code>23505</code> и запрещённые переходы статусов не улетают как 500.</td>
            </tr>
            <tr>
              <td><strong>Сбой БД или паника в коде</strong></td>
              <td class="mono">500 Internal</td>
              <td class="mono">codes.Internal</td>
              <td>Чистый контракт без SQL, путей файлов и стектрейса; сервер остаётся жив.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Не забывайте проверять <strong>RecoveryMiddleware</strong> отдельным коротким тестом: подсуньте стаб зависимости, который вызывает <code>panic("boom")</code>. Тест должен убедиться, что соединение не оборвалось пустым EOF, клиент получил чистый <code>500</code> (или <code>codes.Internal</code> в gRPC) без стектрейса в теле ответа, а сам сервер продолжает обслуживать следующий запрос.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ai-transport-traps">Четыре ловушки ИИ в тестах HTTP и gRPC</h2>
      <p>Когда агент генерирует тесты на транспортный слой, он почти всегда срезает углы в одном из этих четырёх мест.</p>

      <div class="accordion-list" id="transportTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Инъекция user_id прямо в context вместо реального AuthMiddleware</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Тест кладёт пользователя через <code>context.WithValue(req.Context(), userKey, "u1")</code> и вызывает хендлер напрямую. Если в боевом роутере забыли повесить <code>AuthMiddleware</code> или поменяли имя заголовка с <code>Authorization</code> на <code>X-Auth</code>, тест останется зелёным. Всегда передавайте реальный тестовый токен через заголовок и гоняйте запрос через роутер.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Проверка только status == 200 без разбора тела ответа</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Статус 200 OK с пустым <code>{}</code>, перепутанным полем <code>total</code> вместо <code>total_cents</code> или сериализованным <code>null</code> вместо пустого массива <code>[]</code> сломает фронтенд и мобильный клиент. Всегда декодируйте и сверяйте реальный JSON/Protobuf-ответ.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Тест gRPC вызывает метод сервера как обычную Go-функцию</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Вызов <code>srv.CreateOrder(ctx, req)</code> обходит все интерцепторы, <code>metadata.MD</code>, кодирование Protobuf и проверку кодов <code>status.Code</code>. Перевод на <code>bufconn</code> занимает 15 строк хелпера и сразу включает весь реальный стек gRPC.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Нет ни одного теста на IDOR (доступ к чужому объекту)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>ИИ охотно проверяет «нет токена → 401» и «свой токен → 200», но почти никогда не создаёт второго пользователя <code>user-2</code>, который пытается прочитать, изменить или удалить ресурс <code>user-1</code>. Закрепите 4-строчную матрицу прав как обязательный шаблон для каждого PR.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, какие баги ловит полный стек транспорта и почему IDOR нельзя отдавать на волю случая.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: прогоните матрицу AuthN/AuthZ + IDOR на самой чувствительной ручке</div>
        <p>Выберите в своём Go-сервисе один защищённый HTTP-эндпоинт или gRPC-метод, работающий с пользовательскими данными (заказ, платёж, профиль, документ). Проверьте его через полный стек (<code>httptest.NewServer</code> или <code>bufconn</code>) на четырёх ролях: аноним, владелец, другой пользователь (IDOR) и лишённая прав роль — плюс один тест на тело больше лимита <code>MaxBytesReader</code> и один на внутреннюю ошибку БД без утечки SQL-деталей. Запишите, сколько пробелов нашлось, в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Go Standard Library — net/http/httptest Documentation (pkg.go.dev/net/http/httptest)</strong> — официальная спецификация <code>NewServer</code>, <code>NewRecorder</code> и изоляции тестовых HTTP-клиентов.</li>
        <li><strong>gRPC-Go — Testing with bufconn (pkg.go.dev/google.golang.org/grpc/test/bufconn)</strong> — руководство по in-memory тестированию gRPC-серверов с полным стеком интерцепторов.</li>
        <li><strong>OWASP API Security Top 10 (API1:2023 Broken Object Level Authorization)</strong> — разбор IDOR/BOLA и почему матрица доступа обязательна на каждом эндпоинте.</li>
        <li><strong>RFC 9457 — Problem Details for HTTP APIs</strong> — современный стандарт предсказуемого контракта ошибок в REST API.</li>
      </ul>
    </section>
  `,
  mount(rootEl, helpers) {
    function pluralRu(n, forms) {
      const abs = Math.abs(Math.round(n)) % 100;
      const last = abs % 10;
      if (abs > 10 && abs < 20) return forms[2];
      if (last > 1 && last < 5) return forms[1];
      if (last === 1) return forms[0];
      return forms[2];
    }

    /* 1. Interactive Transport Stack Diagram */
    const stackNodes = {
      wire: {
        title: '1. Клиент и транспорт (httptest.NewServer / bufconn)',
        badge: 'Реальный протокол без портовых конфликтов',
        desc: 'Запрос идёт через настоящий http.Client или gRPC-клиент. Проверяются заголовки, метаданные, сериализация по проводу, таймауты и отмена контекста.',
        leftLabel: 'HTTP',
        leftVal: 'httptest.NewServer(router) слушает 127.0.0.1:0 — безопасно для t.Parallel(), очистка через t.Cleanup(srv.Close).',
        rightLabel: 'gRPC',
        rightVal: 'bufconn.Listen(1 MiB) + grpc.NewClient("passthrough:///bufnet") — полный Protobuf и интерцепторы целиком в памяти.'
      },
      mw: {
        title: '2. Recovery, Timeout и Request-ID middleware',
        badge: 'Устойчивость процесса',
        desc: 'Первая линия защиты: перехватывает паники, задаёт верхний deadline на обработку и пробрасывает сквозной X-Request-ID в ответ и логи.',
        leftLabel: 'Тест на панику',
        leftVal: 'Подсуньте стаб с panic("boom"): клиент получает чистый 500/codes.Internal без стектрейса, сервер остаётся жив.',
        rightLabel: 'Тест на отмену',
        rightVal: 'Обрыв контекста клиента должен останавливать работу в БД/usecase и не оставлять зависших горутин.'
      },
      auth: {
        title: '3. AuthN (JWT/Token) и AuthZ / IDOR',
        badge: 'Главная зона риска OWASP API1',
        desc: 'Проверяет подлинность токена (401 / Unauthenticated) и право доступа именно к запрашиваемому объекту (403/404 / PermissionDenied).',
        leftLabel: 'Обязательная 4-строчная матрица',
        leftVal: 'Аноним (401), владелец (200), чужой пользователь того же уровня (403/404 IDOR), недостаточная роль (403).',
        rightLabel: 'Чего не делать',
        rightVal: 'Не подкладывайте user_id вручную в context в обход AuthMiddleware — пропустите ошибку регистрации маршрута.'
      },
      decode: {
        title: '4. Лимит тела (MaxBytesReader) и строгий парсинг',
        badge: 'Защита памяти и схемы',
        desc: 'Ограничивает размер входящего payload (413), отсекает неизвестные поля или хвостовой мусор JSON и проверяет типы/диапазоны параметров.',
        leftLabel: 'Граничные кейсы',
        leftVal: 'Тело 2 МБ при лимите 1 МБ → 413; пустое тело → 400; отрицательная сумма → 422; неверный Content-Type → 415.',
        rightLabel: 'Ловушка PATCH',
        rightVal: 'Отдельно проверяйте разницу между отсутствующим полем, null и явным нулём в частичном обновлении.'
      },
      handler: {
        title: '5. Роутер и Handler (path / query → usecase)',
        badge: 'Стык маршрутизации',
        desc: 'Проверяет, что маршрут правильно матчит HTTP-метод, извлекает path-параметры ({order_id}) и query-фильтры, и передаёт их в доменный слой.',
        leftLabel: 'Что ловит тест роутера',
        leftVal: 'Переименованный параметр пути, конфликт двух маршрутов (/orders/me vs /orders/{id}) и неверный HTTP-метод (405).',
        rightLabel: 'Единый конструктор',
        rightVal: 'Используйте одну функцию NewHTTPHandler(deps) в main.go и в тестах — исключите расхождение конфигурации.'
      },
      errmap: {
        title: '6. Маппинг доменных ошибок и сериализация ответа',
        badge: 'Чистый контракт без утечек',
        desc: 'Преобразует доменные ошибки в стабильные HTTP-коды и gRPC status.Code, формирует предсказуемый JSON и скрывает внутренние детали БД.',
        leftLabel: 'Проверка на утечки',
        leftVal: 'При 500-й ошибке убедитесь, что в ответе нет слов sql, postgres, pq: или стектрейса Go.',
        rightLabel: 'Пустые коллекции',
        rightVal: 'Проверяйте, что пустой список сериализуется в [] (а не в null), если это обещано клиентам в OpenAPI.'
      }
    };

    const inspectorEl = rootEl.querySelector('#transportStackInspector');
    const svgNodes = rootEl.querySelectorAll('#transportStackWidget .svg-node');

    function selectNode(key) {
      const d = stackNodes[key] || stackNodes.wire;
      svgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      inspectorEl.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${d.title}</div>
          <span class="badge badge-accent">${d.badge}</span>
        </div>
        <p style="margin: 0;">${d.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label">${d.leftLabel}</div>
            <div>${d.leftVal}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label">${d.rightLabel}</div>
            <div>${d.rightVal}</div>
          </div>
        </div>
      `;
    }

    svgNodes.forEach((n) => {
      n.addEventListener('click', () => selectNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectNode(n.dataset.node);
        }
      });
    });
    selectNode('wire');

    /* 2. Transport Coverage & Security Planner */
    const trPresets = {
      'public-read': { ep: 6, roles: 1, fields: 3, errs: 2, full: true, idor: false, limits: true },
      'customer-api': { ep: 10, roles: 3, fields: 4, errs: 4, full: true, idor: true, limits: true },
      'b2b-billing': { ep: 16, roles: 5, fields: 6, errs: 6, full: true, idor: true, limits: true },
      'grpc-internal': { ep: 12, roles: 2, fields: 4, errs: 5, full: true, idor: true, limits: true }
    };

    const epInput = rootEl.querySelector('#trEndpointsInput');
    const rolesInput = rootEl.querySelector('#trRolesInput');
    const fieldsInput = rootEl.querySelector('#trFieldsInput');
    const errsInput = rootEl.querySelector('#trErrsInput');
    const fullToggle = rootEl.querySelector('#trFullStackToggle');
    const idorToggle = rootEl.querySelector('#trIdorToggle');
    const limitsToggle = rootEl.querySelector('#trLimitsToggle');

    const epVal = rootEl.querySelector('#trEndpointsVal');
    const rolesVal = rootEl.querySelector('#trRolesVal');
    const fieldsVal = rootEl.querySelector('#trFieldsVal');
    const errsVal = rootEl.querySelector('#trErrsVal');

    const casesVal = rootEl.querySelector('#trCasesVal');
    const casesHint = rootEl.querySelector('#trCasesHint');
    const secVal = rootEl.querySelector('#trSecVal');
    const secHint = rootEl.querySelector('#trSecHint');
    const timeVal = rootEl.querySelector('#trTimeVal');
    const timeHint = rootEl.querySelector('#trTimeHint');
    const barsEl = rootEl.querySelector('#trBars');
    const verdictEl = rootEl.querySelector('#trVerdict');
    const presetBtns = rootEl.querySelectorAll('#trPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateTrPlanner() {
      const ep = Number(epInput.value);
      const roles = Number(rolesInput.value);
      const fields = Number(fieldsInput.value);
      const errs = Number(errsInput.value);
      const hasFull = fullToggle.checked;
      const hasIdor = idorToggle.checked;
      const hasLimits = limitsToggle.checked;

      epVal.textContent = `${ep} ${pluralRu(ep, ['ручка', 'ручки', 'ручек'])}`;
      rolesVal.textContent = `${roles} ${pluralRu(roles, ['роль', 'роли', 'ролей'])}`;
      fieldsVal.textContent = `${fields} ${pluralRu(fields, ['поле', 'поля', 'полей'])}`;
      errsVal.textContent = `${errs} ${pluralRu(errs, ['код', 'кода', 'кодов'])}`;

      const authCasesPerEp = hasIdor ? Math.max(2, roles + 1) : 1;
      const limitCases = hasLimits ? 4 + Math.ceil(ep * 0.4) : 0;
      const totalCases = ep * (1 + fields + errs + authCasesPerEp) + limitCases;

      // In-memory NewServer / bufconn is fast (~12 ms per case across 4 parallel workers)
      const perCaseMs = hasFull ? 14 : 5;
      const totalSec = (totalCases * perCaseMs) / 4 / 1000;

      // OWASP API coverage score
      let secScore = 18;
      if (hasFull) secScore += 24;
      if (hasIdor) secScore += 36;
      if (hasLimits) secScore += 18;
      if (roles === 1 && !hasIdor) secScore = Math.min(82, secScore + 26); // public API needs less AuthZ
      secScore = clamp(secScore, 15, 96);

      const contractScore = clamp(Math.round(35 + errs * 7 + fields * 3 + (hasFull ? 12 : 0)), 30, 98);
      const speedScore = clamp(Math.round(100 - totalSec * 4.5), 25, 99);

      casesVal.textContent = `${totalCases}`;
      casesHint.textContent = `~${Math.round(totalCases / ep)} ${pluralRu(Math.round(totalCases / ep), ['кейс', 'кейса', 'кейсов'])} на эндпоинт`;

      secVal.textContent = `${secScore}%`;
      secHint.textContent =
        secScore >= 85
          ? 'Сильный щит против BOLA/IDOR и DoS'
          : secScore >= 60
          ? 'Базовая защита, но есть пробелы'
          : 'Критический риск дыр в middleware/правах';

      timeVal.textContent = `${totalSec.toFixed(1)} с`;
      timeHint.textContent = hasFull ? 'Полный стек NewServer / bufconn (4 потока)' : 'Голый хендлер без middleware';

      const rows = [
        { label: 'Защита OWASP API', val: secScore, note: `${secScore}/100` },
        { label: 'Полнота контрактов', val: contractScore, note: `${contractScore}/100` },
        { label: 'Скорость прогона', val: speedScore, note: `${totalSec.toFixed(1)} с` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 75 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      if (!hasFull) {
        verdictEl.innerHTML = `<strong>Опасный срез углов:</strong> вызов хендлера напрямую экономит доли секунды, но оставляет непроверенными роутинг, AuthMiddleware и recovery (защита всего ${secScore}%). Переходите на <code>httptest.NewServer</code> / <code>bufconn</code>.`;
      } else if (roles > 1 && !hasIdor) {
        verdictEl.innerHTML = `<strong>Открытая дыра IDOR:</strong> в сервисе ${roles} ${pluralRu(roles, ['роль', 'роли', 'ролей'])} и ${ep} ${pluralRu(ep, ['защищённая ручка', 'защищённые ручки', 'защищённых ручек'])}, но нет матрицы доступа к чужим ресурсам. Включите 4-строчную проверку AuthN/AuthZ — это добавит меньше секунды к тестам.`;
      } else if (secScore >= 85) {
        verdictEl.innerHTML = `<strong>Боевой транспортный контур:</strong> ${totalCases} ${pluralRu(totalCases, ['кейс', 'кейса', 'кейсов'])} через реальный стек роутера/bufconn закрывают ${secScore}% угроз OWASP API и проходят всего за <strong>${totalSec.toFixed(1)} с</strong>.`;
      } else {
        verdictEl.innerHTML = `<strong>Рабочая база:</strong> добавьте проверки <code>MaxBytesReader</code>, таймаутов контекста и <code>RecoveryMiddleware</code>, чтобы поднять защиту с ${secScore}% до 90%+ практически бесплатно по времени.`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [epInput, rolesInput, fieldsInput, errsInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateTrPlanner();
      });
    });
    [fullToggle, idorToggle, limitsToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateTrPlanner();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = trPresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        epInput.value = p.ep;
        rolesInput.value = p.roles;
        fieldsInput.value = p.fields;
        errsInput.value = p.errs;
        fullToggle.checked = p.full;
        idorToggle.checked = p.idor;
        limitsToggle.checked = p.limits;
        updateTrPlanner();
      });
    });
    updateTrPlanner();

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#errorContractsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#errorContractsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Accordion */
    rootEl.querySelectorAll('#transportTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 questions, indices 0,1,2,3 evenly covered) */
    const quizData = [
      {
        q: '1. Почему в Go-сервисе лучше тестировать HTTP-эндпоинты через <code>httptest.NewServer(NewHTTPHandler(deps))</code>, а не вызовом метода <code>h.GetOrder(rec, req)</code> напрямую?',
        options: [
          'httptest.NewServer отключает сериализацию JSON для скорости.',
          'Вызов через собранный роутер одновременно проверяет маршрутизацию параметров, AuthMiddleware, Recovery, лимиты тела и реальную работу HTTP-клиента.',
          'httptest.NewRecorder запрещён к использованию с t.Parallel().',
          'Вызов хендлера напрямую не позволяет проверять статус 200.'
        ],
        answer: 1,
        explanation: 'Прямой вызов хендлера оставляет в слепой зоне всю конфигурацию роутера и цепочку middleware — именно там чаще всего прячутся дыры в правах и 404/405.'
      },
      {
        q: '2. Какую задачу решает пакет <code>google.golang.org/grpc/test/bufconn</code> в тестах gRPC-сервисов?',
        options: [
          'Генерирует .proto файлы из Go-структур.',
          'Заменяет PostgreSQL на in-memory хранилище.',
          'Эмулирует сетевое соединение в памяти, позволяя гонять реальный gRPC-клиент, сериализацию Protobuf, метаданные и все интерцепторы без открытия TCP-портов.',
          'Автоматически переводит gRPC-сервис в REST API.'
        ],
        answer: 2,
        explanation: 'bufconn даёт полную достоверность протокола gRPC и цепочки интерцепторов при нулевой задержке и полной изоляции для параллельных тестов.'
      },
      {
        q: '3. Авторизованный пользователь <code>user-2</code> запрашивает <code>GET /api/v1/invoices/inv-user-1</code>. Какую уязвимость закрывает этот тест-кейс и какой код ожидается?',
        options: [
          'Уязвимость IDOR / BOLA (OWASP API1); ожидается 403 Forbidden или 404 Not Found (anti-enumeration), но ни в коем случае не 200 OK.',
          'Уязвимость SQL-инъекции; ожидается 400 Bad Request.',
          'Проблему CORS; ожидается 204 No Content.',
          'Уязвимость XSS; ожидается 401 Unauthorized.'
        ],
        answer: 0,
        explanation: 'Наличие валидного токена не означает права на чужой объект. Проверка доступа второго пользователя к ресурсу первого — обязательный барьер против IDOR.'
      },
      {
        q: '4. Внутренняя ошибка PostgreSQL просочилась из репозитория в HTTP-хендлер. Что должен проверить негативный тест на этот случай?',
        options: [
          'Что клиент получил статус 200 и пустой массив.',
          'Что клиент получил статус 500 со стеком вызовов Go для удобства отладки.',
          'Что сервер упал с паникой и перезапустил контейнер.',
          'Что клиент получил стабильный 500 в едином формате ошибки без утечки SQL-запросов, имён таблиц и путей исходного кода.'
        ],
        answer: 3,
        explanation: 'Детали внутренней ошибки пишутся в структурированный лог с Request-ID, а наружу уходит безопасный контракт без раскрытия схемы БД.'
      },
      {
        q: '5. Что произойдёт в gRPC-сервисе, если метод вернёт обычную Go-ошибку <code>errors.New("order not found")</code> вместо <code>status.Error(codes.NotFound, ...)</code>?',
        options: [
          'gRPC автоматически преобразует её в codes.NotFound по тексту сообщения.',
          'Клиент получит codes.Unknown (код 2), и вызывающие сервисы не смогут отличить «не найдено» от внезапного сбоя сервера.',
          'Код не скомпилируется на этапе проверки типов.',
          'Интерцептор автоматически повторит запрос три раза.'
        ],
        answer: 1,
        explanation: 'gRPC не парсит текст ошибок: любая не-status ошибка уходит как codes.Unknown, ломая ретраи, мониторинг и обработку на клиентах.'
      },
      {
        q: '6. Зачем в тестах POST-эндпоинта отправлять запрос с телом 2 МБ при установленном лимите 1 МБ через <code>http.MaxBytesReader</code>?',
        options: [
          'Чтобы проверить, что сервер жёстко обрывает чтение и возвращает 413 Request Entity Too Large вместо неконтролируемого потребления RAM.',
          'Чтобы прогреть сборщик мусора перед остальными тестами.',
          'Чтобы проверить сжатие gzip на клиенте.',
          'Чтобы убедиться, что JSON-декодер поддерживает файлы больше 2 МБ.'
        ],
        answer: 0,
        explanation: 'Без MaxBytesReader злоумышленник или багованный клиент может прислать гигабайтный запрос и уронить под по OOM. Короткий тест на 413 закрепляет этот предохранитель.'
      }
    ];

    const quizEl = rootEl.querySelector('#lessonQuiz');
    const userAnswers = new Map();

    function renderQuiz() {
      const answeredCount = userAnswers.size;
      let correctCount = 0;
      userAnswers.forEach((chosen, idx) => {
        if (chosen === quizData[idx].answer) correctCount += 1;
      });

      const itemsHTML = quizData
        .map((item, qIdx) => {
          const chosen = userAnswers.has(qIdx) ? userAnswers.get(qIdx) : null;
          const optsHTML = item.options
            .map((opt, oIdx) => {
              let cls = 'quiz-opt';
              if (chosen !== null) {
                if (oIdx === item.answer) cls += ' correct';
                else if (oIdx === chosen) cls += ' wrong';
              }
              return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}" ${chosen !== null ? 'disabled' : ''}>${opt}</button>`;
            })
            .join('');

          const fbVisible = chosen !== null ? 'visible' : '';
          const fbPrefix =
            chosen === item.answer
              ? '<strong style="color: var(--emerald);">Верно.</strong> '
              : '<strong style="color: var(--rose);">Не совсем.</strong> ';

          return `
            <div class="quiz-item">
              <div class="quiz-q">${item.q}</div>
              <div class="quiz-options">${optsHTML}</div>
              <div class="quiz-feedback ${fbVisible}">${chosen !== null ? fbPrefix + item.explanation : ''}</div>
            </div>
          `;
        })
        .join('');

      quizEl.innerHTML = `
        ${itemsHTML}
        <div class="quiz-score-bar">
          <span>Отвечено: ${answeredCount} / ${quizData.length} · Верно: ${correctCount} ${pluralRu(correctCount, ['вопрос', 'вопроса', 'вопросов'])}</span>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить тест</button>
        </div>
      `;

      quizEl.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qIdx = Number(btn.dataset.q);
          const oIdx = Number(btn.dataset.o);
          if (userAnswers.has(qIdx)) return;
          userAnswers.set(qIdx, oIdx);
          renderQuiz();
        });
      });

      const resetBtn = quizEl.querySelector('#quizResetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          userAnswers.clear();
          renderQuiz();
        });
      }
    }

    renderQuiz();

    /* 6. Practice Notes button */
    const notesBtn = rootEl.querySelector('#practiceNotesBtn');
    if (notesBtn) {
      notesBtn.addEventListener('click', () => {
        const globalNotesBtn = document.getElementById('notesToggleBtn');
        if (globalNotesBtn) globalNotesBtn.click();
        else if (helpers && helpers.showToast) helpers.showToast('Откройте заметки клавишей N');
      });
    }
  }
};
