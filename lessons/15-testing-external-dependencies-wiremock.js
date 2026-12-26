window.QA_LESSONS['15-testing-external-dependencies-wiremock'] = {
  lead: 'Ходить из CI в живой sandbox банка или платёжного шлюза — верный способ получить флейки, а тестировать только 200 OK — проложить дорогу к каскадному падению прода. Разбираем симуляцию таймаутов, обрывов TCP, 429 Retry-After, переходов Circuit Breaker и проверку входящих HMAC-вебхуков через httptest и WireMock.',
  html: `
    <section class="lesson-section">
      <h2 id="why-external-apis-kill-services">Почему чужое API роняет ваш сервис быстрее собственной БД</h2>
      <p>Внешние провайдеры (эквайринг, службы доставки, SMS-шлюзы, CRM, налоговые API) — самая коварная часть архитектуры, потому что вы не контролируете ни их код, ни их доступность. Самые тяжёлые аварии случаются не тогда, когда партнёр честно отвечает <code>503 Service Unavailable</code> за 5 миллисекунд, а когда он начинает <em>молчать</em> по 40 секунд или вместо JSON присылает HTML-страницу балансировщика Cloudflare.</p>
      <p>Классический провал на Go: разработчик создаёт <code>http.Client{}</code> без явного <code>Timeout</code> и без дедлайна в <code>context.WithTimeout</code>. В обычном тесте на 200 OK всё мгновенно проходит. В пятницу вечером внешний банк подвисает на сокете — каждый входящий запрос занимает горутину и соединение к PostgreSQL, пул подключений исчерпывается за 90 секунд, и падает весь ваш сервис, включая эндпоинты, которые к банку не имеют никакого отношения.</p>
      <p>Вторая половина проблемы — обратная. Команда включает агрессивные ретраи (5 попыток без backoff и без джиттера), не проверяя их в тесте. Когда провайдер слегка деградирует на 10% трафика, ваш сервис умножает нагрузку на него в 6 раз и добивает партнёра окончательно. Поэтому границу внешнего API нужно проверять в CI на отказ так же строго, как и happy path.</p>

      <div class="widget-card" id="externalBoundaryWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Защитная граница внешнего API и входящих вебхуков</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть типовой отказ и как его воспроизвести в тесте</div>
          </div>
          <span class="badge badge-cobalt">Timeout · Retry · Breaker · HMAC</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть слоёв защиты при работе с внешним API и вебхуками от таймаутов и ретраев до WireMock и HMAC">
              <defs>
                <marker id="qa15Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ИСХОДЯЩИЙ КЛИЕНТ (ВАШ СЕРВИС)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СИМУЛЯЦИЯ СБОЕВ И ВХОДЯЩИЙ ВЕБХУК</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa15Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa15Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa15Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa15Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa15Arrow)" />
              </g>

              <g class="svg-node active" data-node="timeout" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Бюджет таймаута</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">context + http.Transport</text>
              </g>

              <g class="svg-node" data-node="retry" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Ретраи и Jitter</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">429 Retry-After / 5xx</text>
              </g>

              <g class="svg-node" data-node="breaker" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Circuit Breaker (Closed → Open → Half-Open)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">Fail-fast при деградации · защита пулов</text>
              </g>

              <g class="svg-node" data-node="wiremock" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. WireMock / httptest</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">Задержки, 502 HTML, 429</text>
              </g>

              <g class="svg-node" data-node="tcp" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Обрыв TCP / Drip</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">RST, обрезанный JSON</text>
              </g>

              <g class="svg-node" data-node="webhook" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Входящий вебхук: HMAC + Replay + Дубли</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">Подпись, окно времени, out-of-order, идемпотентность</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="externalInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="httptest-vs-wiremock">httptest.NewServer против WireMock: выбор инструмента</h2>
      <p>Для интеграционных тестов одного Go-сервиса стандартный <code>httptest.NewServer</code> часто лучше любого внешнего контейнера: он стартует за микросекунды, работает в памяти, поддерживает <code>t.Parallel()</code> и даёт полный доступ к сырому TCP-соединению через <code>http.Hijacker</code>. Но как только вам нужен чёрный ящик (black-box) — например, тестировать скомпилированный бинарник в Docker Compose, прогонять Playwright E2E или делиться сценариями сбоев между Go, Python и Java-сервисами — на сцену выходит <strong>WireMock</strong>.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Критерий</th>
              <th>Go <code>httptest.NewServer</code></th>
              <th>WireMock (Docker / Testcontainers)</th>
              <th>Живой Sandbox провайдера</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Скорость и стабильность в CI</strong></td>
              <td class="mono">~1 мс, 0% сетевых флейков</td>
              <td class="mono">~1–2 с старт контейнера</td>
              <td class="mono">Медленно, падает без причины</td>
            </tr>
            <tr>
              <td><strong>Симуляция 502 HTML, 429, TCP RST</strong></td>
              <td class="mono">Полная (включая Hijacker)</td>
              <td class="mono">Встроенные Faults + Scenarios</td>
              <td class="mono">Почти невозможно вызвать точно</td>
            </tr>
            <tr>
              <td><strong>Чёрный ящик / Playwright / Полиглот</strong></td>
              <td class="mono">Только внутри Go-процесса</td>
              <td class="mono">Да (общий HTTP Admin API)</td>
              <td class="mono">Да, но общие мусорные данные</td>
            </tr>
            <tr>
              <td><strong>Проверка реального контракта партнёра</strong></td>
              <td class="mono">Только ваши ожидания</td>
              <td class="mono">Запись/воспроизведение снапшотов</td>
              <td class="mono">Реальный ответ (хорош для nightly)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-note">
        <div class="callout-title">Правило разделения CI и Nightly</div>
        <p>В каждом PR ходите только в локальный <code>httptest</code> или WireMock — так пайплайн остаётся быстрым и детерминированным. Если у партнёра есть тестовый sandbox, гоняйте против него 2–3 минимальных контрактных теста раз в сутки по расписанию (nightly), чтобы вовремя заметить, что провайдер тихо поменял формат ответа.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="fault-simulation-code">Симуляция сбоев в коде: TCP reset, WireMock и Circuit Breaker</h2>
      <p>Недостаточно просто «повесить библиотеку ретраев и брейкера» — нужно убедиться, что ваш клиент действительно открывает брейкер после серии ошибок, не ретраит <code>400 Bad Request</code> и корректно сбрасывает контекст при зависании сокета.</p>

      <h3>Go: тест на обрыв TCP, 429 Retry-After и переходы Circuit Breaker</h3>
<pre><code>func TestPaymentClient_RetriesAndCircuitBreaker(t *testing.T) {
    var attempts atomic.Int32

    srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        n := attempts.Add(1)
        switch n {
        case 1:
            // Жёсткий обрыв TCP без HTTP-ответа (эмуляция падения балансировщика)
            hj, ok := w.(http.Hijacker)
            require.True(t, ok)
            conn, _, err := hj.Hijack()
            require.NoError(t, err)
            _ = conn.Close()
        case 2:
            w.Header().Set("Retry-After", "0")
            w.WriteHeader(http.StatusTooManyRequests)
            _, _ = w.Write([]byte("&lt;html&gt;Rate limited&lt;/html&gt;"))
        default:
            w.WriteHeader(http.StatusBadGateway)
        }
    }))
    defer srv.Close()

    client := payclient.New(payclient.Config{
        BaseURL:         srv.URL,
        Timeout:         150 * time.Millisecond,
        MaxRetries:      2, // 1 основная + 2 повтора = 3 попытки на вызов
        CBFailThreshold: 3, // Открыть Circuit Breaker после 3 проваленных вызовов
        CBOpenDuration:  200 * time.Millisecond,
    })

    // 3 провала переводят Circuit Breaker в состояние Open
    for i := 0; i &lt; 3; i++ {
        _, err := client.Charge(context.Background(), "idem-1", 5000)
        require.Error(t, err)
    }

    callsBeforeOpen := attempts.Load()

    // 4-й вызов обязан упасть мгновенно (fail-fast), НЕ делая HTTP-запросов
    _, err := client.Charge(context.Background(), "idem-2", 5000)
    require.ErrorIs(t, err, payclient.ErrCircuitOpen)
    require.Equal(t, callsBeforeOpen, attempts.Load(), "open breaker must not hit upstream")
}</code></pre>

      <h3>WireMock: сценарий с задержкой и сбоем сети (JSON mapping)</h3>
      <p>В WireMock легко описать многошаговый сценарий через <code>scenarioName</code>: первые два запроса рвут TCP-соединение (<code>CONNECTION_RESET_BY_PEER</code>) или отдают ответ медленными кусками (<code>chunkedDribbleDelay</code>), а третий возвращает <code>200 OK</code>:</p>
<pre><code>{
  "scenarioName": "BankGatewayRecovery",
  "requiredScenarioState": "Started",
  "newScenarioState": "SecondAttempt",
  "request": {
    "method": "POST",
    "urlPath": "/v1/charges",
    "headers": {
      "Idempotency-Key": { "matches": ".+" }
    }
  },
  "response": {
    "status": 502,
    "fixedDelayMilliseconds": 1800,
    "headers": { "Content-Type": "text/html" },
    "body": "&lt;h1&gt;502 Bad Gateway&lt;/h1&gt;"
  }
}</code></pre>
      <p>Обратите внимание на матчер заголовка <code>Idempotency-Key</code>: если ваш клиент забыл передать ключ идемпотентности при ретрае <code>POST /v1/charges</code>, WireMock вообще не сматчит заглушку и уронит тест с <code>404</code>. Повторная отправка неидемпотентного <code>POST</code> при таймауте — классический путь к двойному списанию денег.</p>
    </section>

    <section class="lesson-section">
      <h2 id="webhook-verification">Тестирование входящих вебхуков: подпись, replay и гонки</h2>
      <p>Входящие вебхуки от платёжных шлюзов и логистических провайдеров ломаются по четырём причинам, и почти каждую команда забывает проверить до продакшена:</p>
      <ul>
        <li><strong>Невалидная или поддельная подпись.</strong> Подпись обязана считаться по сырым байтам тела запроса (<code>rawBody</code> до парсинга JSON) и сверяться через <code>hmac.Equal</code> (constant-time), иначе возможны timing-атаки или ложные отказы из-за перестановки ключей JSON.</li>
        <li><strong>Replay-атака (повтор старого перехваченного вебхука).</strong> Если заголовок <code>X-Webhook-Timestamp</code> старше 5 минут (или сильно в будущем), хендлер должен вернуть <code>401/400</code>, даже если HMAC-подпись формально верна.</li>
        <li><strong>Дубликат доставки.</strong> Все крупные провайдеры гарантируют доставку <em>at-least-once</em>. Если ваш хендлер обрабатывает событие <code>evt_991</code> дважды (даже параллельно из двух горутин), заказ должен перейти в <code>PAID</code> ровно один раз и вернуть <code>200 OK</code>, чтобы провайдер прекратил ретраи.</li>
        <li><strong>Нарушение порядка событий (out-of-order).</strong> Событие <code>payment.succeeded</code> нередко приходит на секунду раньше <code>payment.pending</code>. Если код вслепую перезаписывает статус последним пришедшим вебхуком, оплаченный заказ откатится назад в <code>PENDING</code>.</li>
      </ul>
<pre><code>func TestWebhookHandler_SecurityAndIdempotency(t *testing.T) {
    raw := []byte("{\\"event_id\\":\\"evt_991\\",\\"order_id\\":\\"ord_7\\",\\"status\\":\\"PAID\\"}")
    now := time.Now().UTC()

    t.Run("rejects tampered body", func(t *testing.T) {
        sig := signHMAC(secret, now.Unix(), raw)
        tampered := []byte("{\\"event_id\\":\\"evt_991\\",\\"order_id\\":\\"ord_7\\",\\"status\\":\\"REFUNDED\\"}")
        rec := postWebhook(router, tampered, now.Unix(), sig)
        require.Equal(t, http.StatusUnauthorized, rec.Code)
    })

    t.Run("rejects stale timestamp replay", func(t *testing.T) {
        staleTs := now.Add(-10 * time.Minute).Unix()
        sig := signHMAC(secret, staleTs, raw)
        rec := postWebhook(router, raw, staleTs, sig)
        require.Equal(t, http.StatusUnauthorized, rec.Code)
    })

    t.Run("handles duplicate event idempotently", func(t *testing.T) {
        sig := signHMAC(secret, now.Unix(), raw)
        require.Equal(t, http.StatusOK, postWebhook(router, raw, now.Unix(), sig).Code)
        require.Equal(t, http.StatusOK, postWebhook(router, raw, now.Unix(), sig).Code)
        require.Equal(t, 1, countLedgerEntries(db, "ord_7"))
    })
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="resilience-sim-lab">Лаборатория: симулятор зависания шлюза и шторма ретраев</h2>
      <p>Посмотрите на физику каскадного отказа по закону Литтла (<code>Concurrency = RPS × Latency</code>). Когда внешний провайдер начинает отвечать 4–8 секунд, отсутствие жёсткого таймаута и Circuit Breaker мгновенно забивает все рабочие потоки вашего сервиса. Переключите пресеты или подвигайте параметры инцидента.</p>

      <div class="widget-card" id="resilienceSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор каскадного сбоя: таймауты, ретраи и Circuit Breaker</div>
            <div class="widget-subtitle">Оценка числа зависших горутин, множителя нагрузки на шлюз и выживаемости сервиса</div>
          </div>
          <span class="badge badge-accent">Stability Sim Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="c15Presets">
            <button type="button" class="preset-btn active" data-preset="no-timeouts">Дефолтный клиент (10 с, без CB)</button>
            <button type="button" class="preset-btn" data-preset="aggressive-retries">Шторм ретраев (4 повтора)</button>
            <button type="button" class="preset-btn" data-preset="balanced-cb">Таймаут 1 с + Backoff + CB</button>
            <button type="button" class="preset-btn" data-preset="strict-fintech">Жёсткий финтех-контур</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Входящий трафик на ваш сервис (RPS)</span>
                <span class="calc-field-val" id="c15RpsVal">100 RPS</span>
              </span>
              <input type="range" id="c15RpsInput" min="20" max="400" step="20" value="100" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Задержка внешнего шлюза во время сбоя (мс)</span>
                <span class="calc-field-val" id="c15LatencyVal">6000 мс</span>
              </span>
              <input type="range" id="c15LatencyInput" min="200" max="10000" step="200" value="6000" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Таймаут одной попытки HTTP-клиента (мс)</span>
                <span class="calc-field-val" id="c15TimeoutVal">10000 мс</span>
              </span>
              <input type="range" id="c15TimeoutInput" min="200" max="10000" step="200" value="10000" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Максимум повторов (retries) на запрос</span>
                <span class="calc-field-val" id="c15RetriesVal">0 повторов</span>
              </span>
              <input type="range" id="c15RetriesInput" min="0" max="5" step="1" value="0" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="c15JitterToggle" />
              <span>Экспоненциальный backoff с jitter</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="c15CbToggle" />
              <span>Circuit Breaker (открывается при аварии → fail-fast)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Зависших запросов в полёте</div>
              <div class="metric-value" id="c15InflightVal">600</div>
              <div class="metric-hint" id="c15InflightHint">По закону Литтла (пул 250 сокетов)</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Множитель нагрузки на шлюз</div>
              <div class="metric-value" id="c15AmpVal">1.0×</div>
              <div class="metric-hint" id="c15AmpHint">Реальный трафик к партнёру</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Худшее ожидание клиента</div>
              <div class="metric-value" id="c15WaitVal">6.0 с</div>
              <div class="metric-hint" id="c15WaitHint">Время до ответа или ошибки</div>
            </div>
          </div>

          <div class="bar-rows" id="c15Bars"></div>
          <div class="calc-verdict" id="c15Verdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="external-api-traps">Четыре ловушки внешних интеграций и матрица сбоев</h2>
      <p>Даже опытные команды оставляют дыры на границе внешнего клиента. Раскройте ловушки ниже и просмотрите вкладки с обязательными тест-кейсами для каждого класса отказов.</p>

      <div class="accordion-list" id="c15TrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Ретраи на <code>400</code>, <code>401</code>, <code>422</code> или неидемпотентный <code>POST</code></span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Повторять запрос при <code>400 Bad Request</code> или <code>422 Unprocessable Entity</code> бессмысленно — ответ не изменится, а клиент зря ждёт. Ещё опаснее ретраить <code>POST /payments</code> после таймаута без <code>Idempotency-Key</code>: шлюз мог уже списать деньги и не успеть вернуть ответ, а ваш повтор спишет сумму второй раз. В тестах проверяйте, что на 4xx ретрай не срабатывает (ровно 1 попытка), а на 5xx/таймауте уходит тот же <code>Idempotency-Key</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Чтение бесконечного тела ответа без <code>io.LimitReader</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если провайдер по ошибке отдал дамп на 100 МБ или бесконечный поток, прямой вызов <code>io.ReadAll(resp.Body)</code> мгновенно убьёт под по OOM. Ограничивайте чтение тела (например, <code>io.LimitReader(resp.Body, 1&lt;&lt;20)</code>) и не забывайте дочитывать и закрывать <code>resp.Body.Close()</code>, чтобы Go переиспользовал keep-alive соединения.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Дедлайн попытки есть, но нет общего дедлайна операции</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Таймаут одной попытки 3 секунды и 4 повтора с backoff дают почти 20 секунд ожидания — браузер пользователя и API Gateway к этому моменту уже разорвали соединение. Общий бюджет времени нужно передавать через <code>context.WithTimeout</code> сверху, а паузы backoff обязаны слушать <code>select { case &lt;-ctx.Done(): ... }</code>, а не блокироваться в <code>time.Sleep</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Проглоченный HTML вместо JSON в парсере ошибок</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Многие клиенты пытаются декодировать тело любой ошибки в <code>APIErrorJSON</code>. Когда перед провайдером срабатывает nginx или Cloudflare с <code>502 Bad Gateway</code> в HTML, парсер возвращает загадочную ошибку <code>invalid character '&lt;' looking for beginning of value</code> вместо понятной классификации временного сбоя 5xx. Всегда добавляйте тест с HTML-телом на 502/503.</p>
          </div>
        </div>
      </div>

      <div class="widget-card" id="c15FaultTabsWidget" style="margin-top: 22px;">
        <div class="widget-header">
          <div>
            <div class="widget-title">Чек-лист негативных сценариев на границе внешнего API</div>
            <div class="widget-subtitle">Переключите класс сбоя, чтобы увидеть, что именно должен проверить ваш автотест</div>
          </div>
          <span class="badge badge-violet">Fault Matrix</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="slow">Зависания и таймауты</button>
            <button type="button" class="tab-btn" data-tab="ratelimit">429 и шторм ретраев</button>
            <button type="button" class="tab-btn" data-tab="corrupt">Битый payload и TCP RST</button>
            <button type="button" class="tab-btn" data-tab="webhooks">Входящие вебхуки</button>
          </div>

          <div class="tab-panel active" data-panel="slow">
            <p><strong>Что эмулировать:</strong> ответ с задержкой больше таймаута клиента; медленную побайтовую отдачу (drip response); отмену родительского контекста посреди ожидания.</p>
            <p><strong>Что проверять:</strong> клиент возвращает контролируемую ошибку в пределах бюджета времени, не течёт горутинами (<code>goleak</code>) и корректно открывает Circuit Breaker после N таймаутов подряд.</p>
          </div>

          <div class="tab-panel" data-panel="ratelimit">
            <p><strong>Что эмулировать:</strong> серию ответов <code>429 Too Many Requests</code> с заголовком <code>Retry-After</code>; <code>400</code>/<code>401</code>/<code>422</code>; <code>503</code> с последующим <code>200</code> на третьей попытке.</p>
            <p><strong>Что проверять:</strong> 4xx (кроме 429 и 408) не ретраятся; число попыток строго ограничено; при повторах <code>POST</code> сохраняется исходный <code>Idempotency-Key</code>.</p>
          </div>

          <div class="tab-panel" data-panel="corrupt">
            <p><strong>Что эмулировать:</strong> обрыв TCP через <code>Hijacker</code>; <code>502</code> с HTML-страницей; <code>200 OK</code> с обрезанным JSON или неожиданным <code>null</code> вместо объекта.</p>
            <p><strong>Что проверять:</strong> отсутствие паник, осмысленная типизированная ошибка в логах и корректная классификация (временная сетевая ошибка vs постоянная ошибка данных).</p>
          </div>

          <div class="tab-panel" data-panel="webhooks">
            <p><strong>Что эмулировать:</strong> неверный HMAC, изменённый один байт тела, устаревший timestamp (старше 5 мин), двойную доставку одного <code>event_id</code> и приход <code>PENDING</code> после <code>PAID</code>.</p>
            <p><strong>Что проверять:</strong> отказ 401 на подделку и replay, 200 OK на дубликат без повторного эффекта в БД и запрет отката финального статуса назад.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите инженерное решение, которое удержит ваш сервис на ногах во время аварии внешнего провайдера.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: «Три пытки для вашего HTTP-клиента»</div>
        <p>Откройте любой HTTP-клиент внешнего API в вашем репозитории. Проверьте три вещи прямо сейчас: 1) заданы ли явный таймаут на клиенте и общий дедлайн в контексте; 2) что вернёт клиент, если замокать ответ <code>502</code> с телом <code>&lt;html&gt;Bad Gateway&lt;/html&gt;</code>; 3) не делает ли ретрай дубль на <code>400</code> или на <code>POST</code> без <code>Idempotency-Key</code>. Допишите хотя бы один тест на <code>httptest.NewServer</code> с обрывом соединения и запишите найденные пробелы в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>WireMock Documentation — Fault &amp; Delay Simulation, Stateful Scenarios</strong> — руководство по эмуляции задержек, обрывов TCP, drip-ответов и многошаговых сбоев.</li>
        <li><strong>Michael Nygard — «Release It! Design and Deploy Production-Ready Software» (2nd ed.)</strong> — классика паттернов устойчивости: Timeouts, Circuit Breaker, Bulkheads и защита от каскадных отказов.</li>
        <li><strong>AWS Builders’ Library — «Timeouts, retries, and backoff with jitter» (Marc Brooker)</strong> — математика ретраев, метастабильных штормов и джиттера.</li>
        <li><strong>Go Standard Library — <code>net/http/httptest</code> &amp; <code>crypto/hmac</code></strong> — тестирование HTTP-границ, перехват сокетов и безопасная проверка подписей вебхуков.</li>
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

    /* 1. Interactive External Boundary SVG Diagram */
    const boundaryNodes = {
      timeout: {
        title: '1. Жёсткий бюджет таймаута (Context + Transport)',
        badge: 'Первая линия обороны',
        desc: 'Дефолтный http.Client{} в Go ждёт ответа бесконечно. У каждого внешнего клиента должны быть настроены DialContext timeout, TLSHandshakeTimeout, ResponseHeaderTimeout и общий дедлайн операции в context.',
        leftLabel: 'Как проверить в тесте',
        leftVal: 'Отдать задержку больше таймаута в httptest/WireMock и убедиться, что клиент завершается в срок без утечки горутин.',
        rightLabel: 'Цена пропуска',
        rightVal: 'При зависании партнёра все горутины и коннекты БД выстраиваются в очередь и сервис падает целиком.'
      },
      retry: {
        title: '2. Ограниченные ретраи, Jitter и 429 Retry-After',
        badge: 'Только на временные сбои',
        desc: 'Повторять можно только сетевые ошибки, 429, 408 и 5xx — и только для идемпотентных операций (GET или POST с Idempotency-Key). Пауза обязана расти экспоненциально со случайным джиттером и прерываться по ctx.Done().',
        leftLabel: 'Что проверить в тесте',
        leftVal: '400/422 дают ровно 1 попытку; 503 → 503 → 200 завершается успехом с тем же Idempotency-Key.',
        rightLabel: 'Главная опасность',
        rightVal: 'Синхронные ретраи без джиттера создают эффект «стада» и добивают провайдера во время восстановления.'
      },
      breaker: {
        title: '3. Circuit Breaker (Closed → Open → Half-Open)',
        badge: 'Предохранитель каскада',
        desc: 'Если доля ошибок или таймаутов внешнего шлюза превысила порог, брейкер размыкает цепь и мгновенно возвращает ошибку (fail-fast), не тратя секунды на ожидание мёртвого провайдера. Спустя паузу в состоянии Half-Open пропускает пробные запросы.',
        leftLabel: 'Что проверять',
        leftVal: 'После перехода в Open число обращений к httptest/WireMock равно 0; после cooldown пробный 200 возвращает состояние в Closed.',
        rightLabel: 'Частая ошибка',
        rightVal: 'Считать бизнес-ошибки 404/422 как сбой инфраструктуры и открывать брейкер на валидных отказах клиентов.'
      },
      wiremock: {
        title: '4. WireMock и httptest: локальный полигон сбоев',
        badge: 'Детерминированный CI',
        desc: 'Эмулирует любые ответы партнёра локально: фиксированные и логнормальные задержки, HTML 502 вместо JSON, 429 с Retry-After и последовательности отказов. Работает без интернета и учётных записей sandbox.',
        leftLabel: 'Когда httptest',
        leftVal: 'Внутри go test для быстрых параллельных проверок одного Go-клиента.',
        rightLabel: 'Когда WireMock',
        rightVal: 'Для black-box интеграции в Docker Compose, E2E в Playwright и общих сценариев нескольких сервисов.'
      },
      tcp: {
        title: '5. Обрыв TCP (RST), обрезанный JSON и медленный поток',
        badge: 'Реальная физика сети',
        desc: 'В продакшене сеть редко отвечает красивым JSON-объектом ошибки. Балансировщик может разорвать соединение на середине ответа или отдавать тело по 10 байт в секунду.',
        leftLabel: 'Как воспроизвести',
        leftVal: 'В Go — через http.Hijacker и conn.Close(); в WireMock — Fault.CONNECTION_RESET_BY_PEER и chunkedDribbleDelay.',
        rightLabel: 'Что ловит тест',
        rightVal: 'Отсутствие паник парсера, лимит размера ответа (io.LimitReader) и корректную обработку EOF.'
      },
      webhook: {
        title: '6. Входящий вебхук: HMAC, Replay и идемпотентность',
        badge: 'Обратная граница сервиса',
        desc: 'Провайдер шлёт вам HTTP POST о смене статуса платежа или доставки. Хендлер обязан проверять HMAC по сырым байтам, отбрасывать старый timestamp, дедуплицировать event_id и не откатывать финальные статусы.',
        leftLabel: 'Обязательные тесты',
        leftVal: 'Подмена 1 байта → 401; timestamp -10 мин → 401; дубль события → 200 без дубля проводки; out-of-order не ломает статус.',
        rightLabel: 'Ловушка продакшена',
        rightVal: 'Возврат 500 на дубликат заставляет провайдера бесконечно штормить ваш эндпоинт повторными вебхуками.'
      }
    };

    const inspectorEl = rootEl.querySelector('#externalInspector');
    const svgNodes = rootEl.querySelectorAll('#externalBoundaryWidget .svg-node');

    function selectBoundaryNode(key) {
      const d = boundaryNodes[key] || boundaryNodes.timeout;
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
      n.addEventListener('click', () => selectBoundaryNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectBoundaryNode(n.dataset.node);
        }
      });
    });
    selectBoundaryNode('timeout');

    /* 2. Interactive Resilience & Cascade Failure Simulator */
    const presets = {
      'no-timeouts': { rps: 100, latency: 6000, timeout: 10000, retries: 0, jitter: false, cb: false },
      'aggressive-retries': { rps: 160, latency: 4000, timeout: 3000, retries: 4, jitter: false, cb: false },
      'balanced-cb': { rps: 200, latency: 5000, timeout: 1000, retries: 2, jitter: true, cb: true },
      'strict-fintech': { rps: 300, latency: 8000, timeout: 600, retries: 1, jitter: true, cb: true }
    };

    const rpsInput = rootEl.querySelector('#c15RpsInput');
    const latencyInput = rootEl.querySelector('#c15LatencyInput');
    const timeoutInput = rootEl.querySelector('#c15TimeoutInput');
    const retriesInput = rootEl.querySelector('#c15RetriesInput');
    const jitterToggle = rootEl.querySelector('#c15JitterToggle');
    const cbToggle = rootEl.querySelector('#c15CbToggle');

    const rpsVal = rootEl.querySelector('#c15RpsVal');
    const latencyVal = rootEl.querySelector('#c15LatencyVal');
    const timeoutVal = rootEl.querySelector('#c15TimeoutVal');
    const retriesVal = rootEl.querySelector('#c15RetriesVal');

    const inflightVal = rootEl.querySelector('#c15InflightVal');
    const inflightHint = rootEl.querySelector('#c15InflightHint');
    const ampVal = rootEl.querySelector('#c15AmpVal');
    const ampHint = rootEl.querySelector('#c15AmpHint');
    const waitVal = rootEl.querySelector('#c15WaitVal');
    const waitHint = rootEl.querySelector('#c15WaitHint');
    const barsEl = rootEl.querySelector('#c15Bars');
    const verdictEl = rootEl.querySelector('#c15Verdict');
    const presetBtns = rootEl.querySelectorAll('#c15Presets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const rps = Number(rpsInput.value);
      const latencyMs = Number(latencyInput.value);
      const timeoutMs = Number(timeoutInput.value);
      const retries = Number(retriesInput.value);
      const hasJitter = jitterToggle.checked;
      const hasCb = cbToggle.checked;

      rpsVal.textContent = `${rps} RPS`;
      latencyVal.textContent = `${latencyMs} мс`;
      timeoutVal.textContent = `${timeoutMs} мс`;
      retriesVal.textContent = `${retries} ${pluralRu(retries, ['повтор', 'повтора', 'повторов'])}`;

      const isTimingOut = latencyMs > timeoutMs;
      const attemptMs = Math.min(latencyMs, timeoutMs);

      // Total backoff delay across retries (ms)
      let backoffTotalMs = 0;
      for (let i = 0; i < retries; i++) {
        backoffTotalMs += hasJitter ? 120 * Math.pow(2, i) * 0.7 : 80;
      }

      // Effective attempts during incident
      const rawAttempts = isTimingOut ? 1 + retries : 1;
      // With Circuit Breaker open (~85% requests fail-fast in 5ms, ~15% probe)
      const effectiveMultiplier = hasCb && (isTimingOut || latencyMs >= 2500) ? 0.15 : rawAttempts;
      const userWaitSec =
        hasCb && (isTimingOut || latencyMs >= 2500)
          ? Math.max(0.05, (attemptMs * 0.15 + 15) / 1000)
          : (attemptMs * rawAttempts + (isTimingOut ? backoffTotalMs : 0)) / 1000;

      // Little's Law: concurrent in-flight requests = RPS * avg duration in sec
      const inflight = Math.max(1, Math.round(rps * userWaitSec));
      const poolLimit = 250;
      const poolUsagePct = clamp(Math.round((inflight / poolLimit) * 100), 2, 100);

      // Upstream load amplification score (100 = healthy/protected, low = storm)
      const upstreamSafety = clamp(Math.round(100 - Math.max(0, effectiveMultiplier - 1) * 24 - (!hasJitter && retries >= 2 && isTimingOut ? 18 : 0)), 5, 98);
      // Service survival score
      const survivalScore = clamp(
        Math.round(100 - (inflight / poolLimit) * 58 - Math.max(0, userWaitSec - 2) * 5 + (hasCb ? 18 : 0)),
        4,
        98
      );
      const uxScore = clamp(Math.round(100 - userWaitSec * 11), 5, 98);

      inflightVal.textContent = `${inflight} ${pluralRu(inflight, ['запрос', 'запроса', 'запросов'])}`;
      inflightHint.textContent =
        inflight > poolLimit
          ? `Переполнение пула (${poolLimit}): сервис ложится`
          : inflight > poolLimit * 0.65
          ? `Опасная загрузка пула (${poolUsagePct}%)`
          : `Пул свободен (${poolUsagePct}% от ${poolLimit})`;

      ampVal.textContent = `${effectiveMultiplier.toFixed(1)}×`;
      ampHint.textContent =
        effectiveMultiplier <= 0.5
          ? 'Circuit Breaker разгрузил упавший шлюз'
          : effectiveMultiplier <= 1.2
          ? 'Без усиления нагрузки на партнёра'
          : `Шторм: шлюз получает ${Math.round(rps * effectiveMultiplier)} RPS`;

      waitVal.textContent = `${userWaitSec.toFixed(2)} с`;
      waitHint.textContent =
        userWaitSec <= 1.2
          ? 'Быстрый ответ или fail-fast'
          : userWaitSec <= 3.5
          ? 'Заметная деградация UX'
          : 'Клиенты и балансировщик рвут соединения';

      const rows = [
        { label: 'Запас пула потоков', val: clamp(100 - poolUsagePct, 2, 98), note: `${inflight} / ${poolLimit}` },
        { label: 'Бережность к шлюзу', val: upstreamSafety, note: `${effectiveMultiplier.toFixed(1)}× RPS` },
        { label: 'Выживаемость сервиса', val: survivalScore, note: `${survivalScore}/100` },
        { label: 'Предсказуемость UX', val: uxScore, note: `${userWaitSec.toFixed(1)} с` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 70 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      let verdict = '';
      if (inflight > poolLimit && !hasCb) {
        verdict = `<strong>Каскадное падение:</strong> ${inflight} ${pluralRu(inflight, ['одновременный запрос', 'одновременных запроса', 'одновременных запросов'])} переполняют пул (${poolLimit}), пока каждый вызов ждёт ${userWaitSec.toFixed(1)} с. Уменьшите таймаут попытки, ограничьте ретраи и включите Circuit Breaker — и закрепите это тестом на <code>httptest</code> / WireMock.`;
      } else if (effectiveMultiplier >= 2.5) {
        verdict = `<strong>Шторм ретраев:</strong> ${retries} ${pluralRu(retries, ['повтор', 'повтора', 'повторов'])} без Circuit Breaker разгоняют трафик на ослабленный шлюз в ${effectiveMultiplier.toFixed(1)}× (${Math.round(rps * effectiveMultiplier)} RPS). Добавьте экспоненциальный backoff с jitter и брейкер.`;
      } else if (hasCb && survivalScore >= 75) {
        verdict = `<strong>Устойчивая граница:</strong> при задержке провайдера ${latencyMs} мс Circuit Breaker переводит сбойный путь в fail-fast (${userWaitSec.toFixed(2)} с), оставляя в полёте всего ${inflight} ${pluralRu(inflight, ['запрос', 'запроса', 'запросов'])} и защищая остальные эндпоинты сервиса.`;
      } else {
        verdict = `<strong>Умеренный риск:</strong> в полёте держится ${inflight} ${pluralRu(inflight, ['запрос', 'запроса', 'запросов'])} при ожидании ${userWaitSec.toFixed(2)} с. Проверьте в CI, что при росте RPS вдвое или обрыве TCP клиент не уходит в переполнение пула.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [rpsInput, latencyInput, timeoutInput, retriesInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [jitterToggle, cbToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        rpsInput.value = p.rps;
        latencyInput.value = p.latency;
        timeoutInput.value = p.timeout;
        retriesInput.value = p.retries;
        jitterToggle.checked = p.jitter;
        cbToggle.checked = p.cb;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#c15TrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Fault Matrix Tabs */
    const tabBtns = rootEl.querySelectorAll('#c15FaultTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#c15FaultTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 5. Quiz (6 questions, answers covering 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Платёжный шлюз прислал <code>POST /charge</code> с таймаутом на 3-й секунде, и ваш HTTP-клиент автоматически повторил запрос. Какое условие в тесте защитит от двойного списания денег у клиента?',
        options: [
          'Проверить, что задержка между попытками равна ровно 1 секунде.',
          'Увеличить таймаут клиента с 3 до 60 секунд.',
          'Поменять метод запроса с <code>POST</code> на <code>GET</code>.',
          'Проверить в <code>httptest</code> / WireMock, что все повторные попытки отправляются с тем же самым заголовком <code>Idempotency-Key</code>.'
        ],
        answer: 3,
        explanation: 'После сетевого таймаута вы не знаете, успел ли провайдер провести списание. Повторять неидемпотентный POST безопасно только с тем же Idempotency-Key.'
      },
      {
        q: '2. Внешний сервис возвращает <code>422 Unprocessable Entity</code> (неверный ИНН). Сколько попыток должен сделать грамотно настроенный HTTP-клиент с ретраями?',
        options: [
          '3 попытки с экспоненциальным backoff, вдруг провайдер передумает.',
          'Ровно 1 попытку: клиентские ошибки 4xx (кроме 429 и 408) не временные и не должны ретраиться или открывать Circuit Breaker.',
          'Бесконечное число попыток до отмены контекста.',
          '2 попытки, если включён jitter.'
        ],
        answer: 1,
        explanation: 'Ошибки 400/401/403/404/422 говорят о проблеме в самом запросе. Повторять их бесполезно, а учитывать их в счётчике Circuit Breaker опасно — один клиент с кривыми данными отключит интеграцию для всех.'
      },
      {
        q: '3. Как в интеграционном тесте проверить, что Circuit Breaker реально переходит в состояние <code>Open</code> и экономит ресурсы при падении внешнего шлюза?',
        options: [
          'Прочитать конфиг брейкера и проверить, что порог больше нуля.',
          'Отправить 1 успешный запрос и убедиться, что ответ 200 OK.',
          'Отдать серию 5xx/таймаутов до превышения порога, затем сделать ещё один вызов клиента и проверить, что вернулась ошибка <code>ErrCircuitOpen</code>, а счётчик реальных запросов в <code>httptest</code>/WireMock не увеличился.',
          'Запустить нагрузку на живой sandbox провайдера в CI.'
        ],
        answer: 2,
        explanation: 'Главный смысл открытого брейкера — fail-fast без сетевого обращения. Проверка счётчика обращений на локальном сервере доказывает, что вызов реально перехвачен локально.'
      },
      {
        q: '4. При проверке входящего вебхука от эквайринга клиент перехватил реальный запрос двухнедельной давности и отправил его на ваш эндпоинт повторно (replay-атака). Подпись HMAC совпадает. Что должно остановить этот запрос?',
        options: [
          'Проверка окна свежести заголовка <code>X-Webhook-Timestamp</code> (например, не старше 5 минут), который включён в подписываемую строку HMAC, плюс дедупликация по <code>event_id</code>.',
          'Проверка заголовка <code>User-Agent</code> на слово Stripe.',
          'Использование HTTPS — TLS полностью исключает повторную отправку старого запроса.',
          'Парсинг JSON в Go-структуру с флагом <code>DisallowUnknownFields</code>.'
        ],
        answer: 0,
        explanation: 'Один только HMAC тела не защищает от повторной отправки старого валидного запроса. В подпись включают timestamp и проверяют его допустимое отклонение от текущего времени, а event_id сохраняют для дедупликации.'
      },
      {
        q: '5. Партнёрский шлюз прислал вам два вебхука по одному заказу не по порядку: сначала <code>payment.succeeded</code>, а через секунду запоздавший <code>payment.pending</code>. Как должен повести себя хендлер в тесте?',
        options: [
          'Перезаписать статус заказа на <code>PENDING</code>, потому что этот вебхук пришёл позже.',
          'Игнорировать переход из финального статуса <code>PAID</code> назад в <code>PENDING</code> и вернуть <code>200 OK</code>, чтобы провайдер не ставил событие в бесконечный ретрай.',
          'Вернуть <code>500 Internal Server Error</code>, чтобы провайдер переслал оба события заново.',
          'Удалить заказ из базы данных.'
        ],
        answer: 1,
        explanation: 'Порядок доставки вебхуков в сети не гарантирован. Модель переходов статусов должна быть монотонной (финальный статус не откатывается к промежуточному), а ответ 200 OK подтверждает провайдеру, что событие обработано.'
      },
      {
        q: '6. Когда стоит предпочесть <code>httptest.NewServer</code> вместо контейнера WireMock в Go-проекте?',
        options: [
          'Когда нужно тестировать скомпилированный Docker-образ сервиса как чёрный ящик в связке с Playwright.',
          'Когда тесты пишут на Java и Python в одном репозитории.',
          'Когда нужно быстро, параллельно и без Docker проверить Go-клиент на таймауты, ретраи, 502 HTML и сырой обрыв TCP через <code>Hijacker</code>.',
          'Никогда: <code>httptest</code> устарел и не поддерживает HTTP-заголовки.'
        ],
        answer: 2,
        explanation: 'Для тестов внутри Go-процесса httptest.NewServer быстрее на порядки, не требует Docker и даёт прямой контроль над TCP-сокетом. WireMock выигрывает в black-box и мультисервисных сценариях.'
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
