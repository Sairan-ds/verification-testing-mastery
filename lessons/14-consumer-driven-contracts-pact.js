window.QA_LESSONS['14-consumer-driven-contracts-pact'] = {
  lead: 'Общий staging из 25 микросервисов вечно лежит: одна команда накатила сырую миграцию, и релизы встали у всех. Разбираем, как Consumer-Driven Contracts (Pact) и матрица can-i-deploy заменяют хрупкий стенд, где Pact окупается с лихвой, а где честнее остаться на OpenAPI и Buf.',
  html: `
    <section class="lesson-section">
      <h2 id="staging-bottleneck">Почему общий staging ломает график релизов</h2>
      <p>В компании из двух команд общий staging-стенд выглядит разумно: выкатили оба сервиса, прогнали десяток E2E-сценариев, убедились, что всё работает, и поехали в прод. Когда микросервисов становится пятнадцать, математика ломается. Если каждый сервис нестабилен хотя бы 5% рабочего времени (идёт деплой, кто-то тестирует новую ветку, обновились тестовые данные), то вероятность застать весь стенд рабочим целиком падает до <code>0.95¹⁵ ≈ 46%</code>.</p>
      <p>Половину недели разработчики тратят не на продукт, а на выяснение в общем чате, кто сломал <code>billing-service</code> на стейдже и почему упали E2E-тесты соседней команды. В итоге команды начинают либо пропускать проверки («на стейдже вечно красное, поехали так»), либо копить изменения в релизные поезда раз в две недели. Оба варианта резко увеличивают риск инцидента в продакшене.</p>
      <p>Контрактное тестирование от потребителя (<strong>Consumer-Driven Contracts, CDC</strong>) разрывает эту связку. Вместо того чтобы поднимать 25 живых сервисов ради проверки одного API-вызова, каждый потребитель фиксирует в лёгком контракте ровно те поля и статусы, которые он реально читает. Провайдер проверяет эти контракты у себя в CI за секунды — без запуска потребителей и без общего стенда.</p>

      <div class="widget-card" id="pactFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Цикл Consumer-Driven Contracts в Pact</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть артефакт, владельца и гарантию шага</div>
          </div>
          <span class="badge badge-cobalt">Consumer → Broker → Provider</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть шагов работы Pact от теста потребителя через Pact Broker до проверки can-i-deploy">
              <defs>
                <marker id="qa14Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">CI ПОТРЕБИТЕЛЯ (CONSUMER)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">BROKER И CI ПРОВАЙДЕРА (PROVIDER)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa14Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa14Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa14Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa14Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa14Arrow)" />
              </g>

              <g class="svg-node active" data-node="consumer" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Тест потребителя</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">Реальный HTTP-клиент</text>
              </g>

              <g class="svg-node" data-node="mock" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Pact Mock Server</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">Пишет pact.json</text>
              </g>

              <g class="svg-node" data-node="publish" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Публикация в Pact Broker</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">git SHA + branch · webhook провайдеру</text>
              </g>

              <g class="svg-node" data-node="verify" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Provider Verify</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">StateHandlers + реальный API</text>
              </g>

              <g class="svg-node" data-node="matrix" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Матрица Broker</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">Consumer SHA × Provider SHA</text>
              </g>

              <g class="svg-node" data-node="deploy" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Гейт can-i-deploy + record-deployment</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">Независимый деплой в prod без staging</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="pactInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="pact-mechanics">Как Pact работает под капотом: Broker, States и can-i-deploy</h2>
      <p>Главная идея Pact часто пугает на бумаге, но технически она элементарна. Вся работа делится на две независимые половины, связанные общим реестром <strong>Pact Broker</strong>:</p>
      <ol>
        <li><strong>Запись ожиданий на стороне потребителя.</strong> В тесте потребителя поднимается локальный Pact Mock Server. Вы задаёте минимальное ожидание: «если при состоянии <code>order 42 exists</code> отправить <code>GET /orders/42</code>, я ожидаю 200 и поля <code>id</code> (строка) и <code>total_cents</code> (целое число)». Тест вызывает ваш настоящий HTTP-клиент против этого локального сервера. Если клиент корректно распарсил ответ, Pact сохраняет JSON-файл контракта и публикует его в Broker с привязкой к git SHA и ветке.</li>
        <li><strong>Воспроизведение на стороне провайдера.</strong> Когда меняется код провайдера (или когда Broker шлёт вебхук о новом контракте), в CI провайдера запускается верификатор. Он скачивает все актуальные контракты для веток <code>deployedOrReleased</code> и <code>main</code>, подготавливает состояние через <code>StateHandler</code> (например, вставляет заказ 42 в тестовый Postgres) и проигрывает записанные запросы против настоящего роутера провайдера.</li>
        <li><strong>Проверка <code>can-i-deploy</code> перед выкаткой.</strong> Перед деплоем любого сервиса пайплайн спрашивает Pact Broker: «совместим ли мой текущий SHA со всеми версиями сервисов, которые прямо сейчас крутятся в <code>production</code>?». Если хотя бы один живой потребитель не верифицирован с вашей новой версией, деплой останавливается автоматически. После успешного релиза пайплайн вызывает <code>record-deployment</code>, обновляя снимок продакшена в матрице.</li>
      </ol>

      <div class="callout callout-accent">
        <div class="callout-title">Почему провайдер может безопасно удалять неиспользуемые поля</div>
        <p>У Schema-First (OpenAPI) есть ограничение: <code>oasdiff</code> запретит удалить поле <code>legacy_weight_grams</code>, даже если им никто не пользуется уже два года — схема не знает, кто именно читает ответ. Pact Broker хранит контракты каждого живого потребителя. Если ни один сервис в матрице не упоминает <code>legacy_weight_grams</code>, провайдер видит это сразу и безопасно убирает мёртвое поле.</p>
      </div>

      <h3>Асинхронные контракты (Message Pact) и гибрид Bi-Directional</h3>
      <p>Pact умеет проверять не только HTTP, но и асинхронные события Kafka или RabbitMQ (<strong>Message Pact</strong>). Потребитель описывает ожидаемый JSON-конверт события <code>OrderPaid</code> и прогоняет его через свой настоящий обработчик <code>Processor</code>, а провайдер в CI вызывает свою функцию-генератор события и проверяет, что полученный payload удовлетворяет контракту — вообще без запуска брокера Kafka.</p>
      <p>Если провайдер уже держит качественную OpenAPI-спецификацию и не хочет писать <code>StateHandlers</code> под каждого потребителя, выручает <strong>Bi-Directional Contract Testing</strong>: провайдер публикует проверенную тестами OpenAPI-схему, потребители публикуют свои Pact-ожидания, а Broker математически сопоставляет их как подмножество. Это снимает самую дорогую часть поддержки Pact, сохраняя матрицу <code>can-i-deploy</code>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="pact-go-and-ci">Pact в Go и CI: минимальный рабочий пример</h2>
      <p>Секрет здорового Pact-теста — использовать мягкие матчеры типов (<code>matchers.Like</code>, <code>matchers.Regex</code>), а не жёсткие строки вроде <code>"Иван Петров"</code>. Контракт проверяет форму обмена и типы данных, а не совпадение конкретного имени из базы.</p>

      <h3>Сторона потребителя (Go, pact-go/v2)</h3>
<pre><code>func TestOrderClientContract(t *testing.T) {
    mockProvider, err := consumer.NewV3Pact(consumer.MockHTTPProviderConfig{
        Consumer: "billing-service",
        Provider: "orders-service",
    })
    require.NoError(t, err)

    err = mockProvider.
        AddInteraction().
        Given("order 42 exists with status PAID").
        UponReceiving("a request to fetch order summary").
        WithRequest("GET", "/api/v1/orders/42").
        WillRespondWith(200, func(b *consumer.V3ResponseBuilder) {
            b.Header("Content-Type", matchers.Term("application/json", "application/json.*"))
            b.JSONBody(matchers.Map{
                "id":          matchers.String("42"),
                "status":      matchers.Regex("PAID", "^(CREATED|PAID|CANCELLED)$"),
                "total_cents": matchers.Integer(15900),
            })
        }).
        ExecuteTest(t, func(cfg consumer.MockServerConfig) error {
            client := ordersclient.New(fmt.Sprintf("http://%s:%d", cfg.Host, cfg.Port))
            order, callErr := client.GetOrder(context.Background(), "42")
            require.NoError(t, callErr)
            require.Equal(t, int64(15900), order.TotalCents)
            return nil
        })
    require.NoError(t, err)
}</code></pre>

      <h3>Сторона провайдера (StateHandler) и CI-гейт can-i-deploy</h3>
<pre><code>// Provider verification: поднимаем реальный роутер на тестовой БД (Testcontainers)
verifier := provider.NewVerifier()
err := verifier.VerifyProvider(t, provider.VerifyRequest{
    ProviderBaseURL:            testServer.URL,
    Provider:                   "orders-service",
    ProviderVersion:            os.Getenv("GIT_SHA"),
    ProviderBranch:             os.Getenv("GIT_BRANCH"),
    BrokerURL:                  os.Getenv("PACT_BROKER_BASE_URL"),
    PublishVerificationResults: os.Getenv("CI") == "true",
    ConsumerVersionSelectors: []provider.Selector{
        &amp;provider.ConsumerVersionSelector{DeployedOrReleased: true},
        &amp;provider.ConsumerVersionSelector{MainBranch: true},
    },
    StateHandlers: models.StateHandlers{
        "order 42 exists with status PAID": func(setup bool, s models.ProviderState) (models.ProviderStateResponse, error) {
            if setup {
                return nil, seedOrderInPostgres(db, "42", "PAID", 15900)
            }
            return nil, cleanupOrderInPostgres(db, "42")
        },
    },
})
require.NoError(t, err)</code></pre>

<pre><code># Гейт перед деплоем в production (GitHub Actions / GitLab CI)
pact-broker can-i-deploy \\
  --pacticipant orders-service \\
  --version "$GIT_SHA" \\
  --to-environment production \\
  --retry-while-unknown 6 \\
  --retry-interval 10

# После успешной выкатки обновляем снимок продакшена
pact-broker record-deployment \\
  --pacticipant orders-service \\
  --version "$GIT_SHA" \\
  --environment production</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="schema-vs-pact-vs-staging">OpenAPI/Buf против Pact против общего Staging</h2>
      <p>На практике главная ошибка — внедрять Pact «потому что так делают в больших книгах» в команде из пяти человек, где OpenAPI + <code>oasdiff</code> закрывают 95% рисков за сотую часть цены. Переключите вкладки и сравните три подхода в таблице.</p>

      <div class="widget-card" id="c14CompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три стратегии верификации границ между сервисами</div>
            <div class="widget-subtitle">Где каждая стратегия даёт максимум пользы и где начинает мешать</div>
          </div>
          <span class="badge badge-violet">Schema-First · Pact · Staging</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="schema">OpenAPI / Buf (Schema-First)</button>
            <button type="button" class="tab-btn" data-tab="pact">Consumer-Driven (Pact)</button>
            <button type="button" class="tab-btn" data-tab="staging">Общий Staging E2E</button>
          </div>

          <div class="tab-panel active" data-panel="schema">
            <p><strong>Оптимально:</strong> 1–5 команд, публичное API (где потребители неизвестны), монорепозиторий или общие proto-контракты. Запуск <code>oasdiff</code> / <code>buf breaking</code> занимает 2 секунды и не требует отдельного сервера вроде Pact Broker.</p>
            <p><strong>Ограничение:</strong> схема консервативна — она не знает, кто реально читает конкретное поле, поэтому старые поля приходится держать годами. Чтобы исключить дрейф, нужна генерация кода или валидация ответов в тестах.</p>
          </div>

          <div class="tab-panel" data-panel="pact">
            <p><strong>Оптимально:</strong> 5+ независимых команд, у каждого внутреннего провайдера несколько потребителей с разным графиком релизов, частые деплои и хронически сломанный staging. Даёт точное знание, какие поля реально используются в проде.</p>
            <p><strong>Ограничение:</strong> нужно поддерживать Pact Broker, писать <code>StateHandlers</code> у провайдера и учить все команды не пихать бизнес-логику в контракты. Не подходит для публичных API с внешними клиентами, которые не публикуют свои пакты в ваш Broker.</p>
          </div>

          <div class="tab-panel" data-panel="staging">
            <p><strong>Оптимально:</strong> короткий smoke-прогон 3–5 главных сквозных путей после деплоя на препрод (проверить ingress, DNS, права IAM, реальные сертификаты и сетевые политики Kubernetes).</p>
            <p><strong>Ограничение:</strong> как основной барьер совместимости на каждый PR — самый дорогой и хрупкий вариант. Падение чужого сервиса блокирует чужие релизы, а разбор причины съедает часы.</p>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Критерий</th>
              <th>OpenAPI / Buf + валидация</th>
              <th>Pact (CDC + Broker)</th>
              <th>Общий Staging E2E</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Скорость сигнала в PR</strong></td>
              <td class="mono">2–15 сек</td>
              <td class="mono">15–60 сек</td>
              <td class="mono">15–60 мин</td>
            </tr>
            <tr>
              <td><strong>Знает реальных потребителей</strong></td>
              <td class="mono">Нет</td>
              <td class="mono">Да (точная матрица)</td>
              <td class="mono">Только что выкачено на стенд</td>
            </tr>
            <tr>
              <td><strong>Подходит для публичного API</strong></td>
              <td class="mono">Да (основной выбор)</td>
              <td class="mono">Нет</td>
              <td class="mono">Частично</td>
            </tr>
            <tr>
              <td><strong>Цена внедрения и поддержки</strong></td>
              <td class="mono">Низкая</td>
              <td class="mono">Средняя / высокая</td>
              <td class="mono">Очень высокая при росте</td>
            </tr>
            <tr>
              <td><strong>Независимый деплой сервисов</strong></td>
              <td class="mono">Да (при строгом diff)</td>
              <td class="mono">Да (через can-i-deploy)</td>
              <td class="mono">Плохо (очередь на стенд)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cdc-roi-lab">Лаборатория: окупится ли Pact в вашей архитектуре</h2>
      <p>Подберите параметры вашей организации: число команд-потребителей, размер микросервисного стенда, частоту релизов и потери от простоев staging. Модель сравнит накладные расходы на поддержку Pact с экономией времени команды и подскажет оптимальный инструмент.</p>

      <div class="widget-card" id="cdcRoiWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор выбора: Schema-First против Pact против Staging</div>
            <div class="widget-subtitle">Оценка «налога на общий стенд» и порога окупаемости Pact Broker</div>
          </div>
          <span class="badge badge-accent">CDC ROI Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="c14Presets">
            <button type="button" class="preset-btn active" data-preset="small-team">Стартап (2 команды)</button>
            <button type="button" class="preset-btn" data-preset="platform-api">Платформа + 7 команд</button>
            <button type="button" class="preset-btn" data-preset="mesh-scale">Крупный mesh (32 сервиса)</button>
            <button type="button" class="preset-btn" data-preset="monolith-bff">Монорепа с OpenAPI/Buf</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Независимых команд-потребителей у провайдера</span>
                <span class="calc-field-val" id="c14TeamsVal">1 команда</span>
              </span>
              <input type="range" id="c14TeamsInput" min="1" max="20" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Сервисов, связанных на общем staging</span>
                <span class="calc-field-val" id="c14ServicesVal">4 сервиса</span>
              </span>
              <input type="range" id="c14ServicesInput" min="2" max="40" step="2" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Релизов в неделю по всем сервисам</span>
                <span class="calc-field-val" id="c14DeploysVal">6 релизов</span>
              </span>
              <input type="range" id="c14DeploysInput" min="2" max="60" step="2" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Часов простоя/отладки staging в неделю</span>
                <span class="calc-field-val" id="c14DowntimeVal">2 часа</span>
              </span>
              <input type="range" id="c14DowntimeInput" min="0" max="24" step="2" value="2" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="c14SchemaToggle" />
              <span>Уже есть единый OpenAPI / Protobuf с <code>oasdiff</code> / <code>buf</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="c14AsyncToggle" />
              <span>Разные репозитории и полностью независимый график релизов</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Потери на общий staging / мес</div>
              <div class="metric-value" id="c14StagingTaxVal">8 ч</div>
              <div class="metric-hint" id="c14StagingTaxHint">Инженерное время на разбор стенда</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Оценка окупаемости Pact</div>
              <div class="metric-value" id="c14RoiVal">Рано</div>
              <div class="metric-hint" id="c14RoiHint">С учётом Broker и StateHandlers</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Рекомендуемый основной барьер</div>
              <div class="metric-value" id="c14RecVal">OpenAPI / Buf</div>
              <div class="metric-hint" id="c14RecHint">Минимальная цена за максимум защиты</div>
            </div>
          </div>

          <div class="bar-rows" id="c14Bars"></div>
          <div class="calc-verdict" id="c14Verdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="pact-antipatterns">Четыре ошибки, из-за которых Pact выбрасывают через полгода</h2>
      <p>У команд, которые разочаровались в Consumer-Driven Contracts, сценарий провала почти всегда одинаковый. Раскройте каждый антипаттерн до того, как разворачивать Pact Broker.</p>

      <div class="accordion-list" id="c14TrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ошибка 1. Проверка бизнес-логики провайдера внутри контракта</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Потребитель записывает в Pact 15 вариантов расчёта скидок и налогов: «при заказе на 1000 и промокоде VIP верни ровно 850». Провайдер меняет формулу скидки по задаче бизнеса — и контракт падает, хотя формат API не менялся. В Pact проверяют только контракт обмена (структуру, типы, коды ошибок и обязательные поля), а формулы остаются во внутренних тестах провайдера.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 2. Жёсткие точные значения вместо матчеров типов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если потребитель прописал точный timestamp <code>"2026-04-12T10:00:00Z"</code> или конкретный UUID без <code>matchers.Regex</code> / <code>matchers.Like</code>, тест провайдера превращается в хрупкую подгонку сидов БД. Контракт обязан проверять формат (ISO-8601, UUID, целое число), а не совпадение случайного значения.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 3. Хрупкие StateHandlers поверх общей тестовой базы</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Когда провайдер прогоняет верификацию против общей неизолированной базы, контракты разных потребителей начинают конфликтовать за одни и те же ID записей. <code>StateHandlers</code> должны работать поверх чистого Testcontainers-инстанса или откатываемой транзакции, создавая минимальную фикстуру для каждого состояния.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 4. Запуск Pact без гейта <code>can-i-deploy</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Команда публикует пакты в Broker, но деплой в продакшен не вызывает <code>can-i-deploy</code> и <code>record-deployment</code>. Через месяц матрица превращается в кладбище красных кружочков, на которые никто не смотрит. Без блокирующей проверки перед релизом Pact — это просто лишняя джоба в CI.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите архитектурное решение, которое даёт независимые релизы без лишней инфраструктуры.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: «Аудит границ одного сервиса»</div>
        <p>Выберите самый критичный бэкенд-сервис вашей команды. Выпишите в заметки список всех его реальных потребителей (веб-админка, мобильное приложение, соседние сервисы, внешние партнёры) и ответьте на три вопроса: 1) какие поля ответа можно удалить прямо сейчас и быть уверенным, что никто не упадёт; 2) блокирует ли падение соседнего сервиса на staging ваш релиз; 3) достаточно ли здесь связки <code>oasdiff</code>/<code>buf</code> + валидация ответов, или у сервиса уже 4+ независимых внутренних команд, где нужен Pact Broker.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Pact Documentation — Consumer-Driven Contract Testing &amp; Pact Broker</strong> — полная спецификация матчеров, верификации провайдера и матрицы <code>can-i-deploy</code>.</li>
        <li><strong>Martin Fowler — «ContractTest» &amp; «IntegrationContractTest»</strong> — разбор того, как контрактные тесты заменяют дорогой E2E-стенд между сервисами.</li>
        <li><strong>Ian Robinson — «Consumer-Driven Contracts: A Service Evolution Pattern»</strong> — первоисточник паттерна CDC и эволюции контрактов в распределённых командах.</li>
        <li><strong>PactFlow — Bi-Directional Contract Testing (OpenAPI + Pact)</strong> — гибридный подход, связывающий OpenAPI-схему провайдера с ожиданиями потребителей.</li>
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

    /* 1. Interactive Pact Cycle SVG Diagram */
    const pactNodes = {
      consumer: {
        title: '1. Тест на стороне потребителя (Consumer Test)',
        badge: 'Быстрый · без сети и провайдера',
        desc: 'Потребитель тестирует свой настоящий HTTP-клиент или SDK, описывая только те поля ответа, которые он действительно парсит. Остальные 40 полей провайдера в контракт не попадают.',
        leftLabel: 'Что проверяется',
        leftVal: 'Реальная сериализация запроса клиента, заголовки, парсинг ответа и обработка ошибок (404/409).',
        rightLabel: 'Чего не писать',
        rightVal: 'Сложные бизнес-формулы провайдера и жёсткие статические ID вместо матчеров типов.'
      },
      mock: {
        title: '2. Локальный Pact Mock Server',
        badge: 'Генератор pact.json',
        desc: 'В момент прогона теста Pact поднимает локальный HTTP-сервер, проверяет, что клиент действительно выполнил заявленный запрос, и записывает взаимодействие в JSON-файл контракта.',
        leftLabel: 'Отличие от обычного мока',
        leftVal: 'Обычный мок может врать годами. Pact-мок порождает проверяемый артефакт, который обязан пройти против реального провайдера.',
        rightLabel: 'Гарантия на выходе',
        rightVal: 'Если клиент изменил путь или поле запроса, новый pact.json обновится автоматически.'
      },
      publish: {
        title: '3. Публикация контракта в Pact Broker',
        badge: 'Версионирование по git SHA',
        desc: 'CI потребителя загружает pact.json в Broker с тегом ветки и коммитом. Broker сравнивает содержимое с предыдущим: если контракт изменился, отправляет вебхук в CI провайдера.',
        leftLabel: 'Ключевое преимущество',
        leftVal: 'Провайдер сразу узнаёт, что потребитель начал зависеть от нового поля или статуса — ещё до мержа ветки.',
        rightLabel: 'Важная настройка',
        rightVal: 'Используйте --branch и --version=$GIT_SHA, а не статические строки вроде "latest".'
      },
      verify: {
        title: '4. Верификация на стороне провайдера (Provider Verify)',
        badge: 'Реальный роутер + StateHandlers',
        desc: 'CI провайдера скачивает контракты всех активных потребителей, настраивает нужные записи в тестовой БД через StateHandlers и проигрывает реальные HTTP-запросы к своему сервису.',
        leftLabel: 'Pending & WIP Pacts',
        leftVal: 'Новые контракты из веток потребителей не ломают сборку провайдера, пока не влиты, но их статус уже виден в Broker.',
        rightLabel: 'Узкое место',
        rightVal: 'Поддержка StateHandlers требует дисциплины: на каждое состояние должна быть чистая изолированная фикстура.'
      },
      matrix: {
        title: '5. Матрица совместимости в Pact Broker',
        badge: 'Consumer SHA × Provider SHA',
        desc: 'Broker хранит историю всех проверок и список версий, которые сейчас развёрнуты в каждом окружении (staging, production). По матрице видно, какие пары версий проверены вместе.',
        leftLabel: 'Ответ на главный вопрос',
        leftVal: 'Можно ли удалить старое поле? Матрица точно показывает, какой живой потребитель всё ещё его читает.',
        rightLabel: 'Условие точности',
        rightVal: 'После каждого деплоя пайплайн обязан вызывать record-deployment, иначе Broker не знает состав прода.'
      },
      deploy: {
        title: '6. Блокирующий гейт can-i-deploy',
        badge: 'Финальный стоп-кран перед prod',
        desc: 'Перед выкаткой любого сервиса CI спрашивает Broker: проверена ли эта версия со всеми версиями партнёров в production? Ответ «нет» останавливает деплой до согласования контракта.',
        leftLabel: 'Что заменяет',
        leftVal: 'Убирает необходимость синхронно деплоить пачку сервисов на общий staging и ждать зелёного E2E-стенда.',
        rightLabel: 'Безопасный порядок',
        rightVal: 'Сначала выкатывают совместимого провайдера (Expand), затем потребителя, затем удаляют старое поле (Contract).'
      }
    };

    const inspectorEl = rootEl.querySelector('#pactInspector');
    const svgNodes = rootEl.querySelectorAll('#pactFlowWidget .svg-node');

    function selectPactNode(key) {
      const d = pactNodes[key] || pactNodes.consumer;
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
      n.addEventListener('click', () => selectPactNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPactNode(n.dataset.node);
        }
      });
    });
    selectPactNode('consumer');

    /* 2. Comparison Tabs */
    const tabBtns = rootEl.querySelectorAll('#c14CompareWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#c14CompareWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. Interactive CDC ROI Calculator */
    const presets = {
      'small-team': { teams: 1, services: 4, deploys: 6, downtime: 2, schema: false, asyncRel: false },
      'platform-api': { teams: 7, services: 18, deploys: 30, downtime: 12, schema: true, asyncRel: true },
      'mesh-scale': { teams: 14, services: 32, deploys: 50, downtime: 18, schema: false, asyncRel: true },
      'monolith-bff': { teams: 3, services: 10, deploys: 16, downtime: 6, schema: true, asyncRel: false }
    };

    const teamsInput = rootEl.querySelector('#c14TeamsInput');
    const servicesInput = rootEl.querySelector('#c14ServicesInput');
    const deploysInput = rootEl.querySelector('#c14DeploysInput');
    const downtimeInput = rootEl.querySelector('#c14DowntimeInput');
    const schemaToggle = rootEl.querySelector('#c14SchemaToggle');
    const asyncToggle = rootEl.querySelector('#c14AsyncToggle');

    const teamsVal = rootEl.querySelector('#c14TeamsVal');
    const servicesVal = rootEl.querySelector('#c14ServicesVal');
    const deploysVal = rootEl.querySelector('#c14DeploysVal');
    const downtimeVal = rootEl.querySelector('#c14DowntimeVal');

    const stagingTaxVal = rootEl.querySelector('#c14StagingTaxVal');
    const stagingTaxHint = rootEl.querySelector('#c14StagingTaxHint');
    const roiVal = rootEl.querySelector('#c14RoiVal');
    const roiHint = rootEl.querySelector('#c14RoiHint');
    const recVal = rootEl.querySelector('#c14RecVal');
    const recHint = rootEl.querySelector('#c14RecHint');
    const barsEl = rootEl.querySelector('#c14Bars');
    const verdictEl = rootEl.querySelector('#c14Verdict');
    const presetBtns = rootEl.querySelectorAll('#c14Presets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const teams = Number(teamsInput.value);
      const services = Number(servicesInput.value);
      const deploys = Number(deploysInput.value);
      const downtime = Number(downtimeInput.value);
      const hasSchema = schemaToggle.checked;
      const isAsync = asyncToggle.checked;

      teamsVal.textContent = `${teams} ${pluralRu(teams, ['команда', 'команды', 'команд'])}`;
      servicesVal.textContent = `${services} ${pluralRu(services, ['сервис', 'сервиса', 'сервисов'])}`;
      deploysVal.textContent = `${deploys} ${pluralRu(deploys, ['релиз', 'релиза', 'релизов'])}`;
      downtimeVal.textContent = `${downtime} ${pluralRu(downtime, ['час', 'часа', 'часов'])}`;

      // Monthly staging tax in engineering hours
      const stagingTaxMonth = Math.round(downtime * 4.3 + Math.max(0, services - 6) * 0.9 * (deploys / 20));
      // Pact ongoing monthly overhead (Broker + StateHandlers maintenance)
      const pactOverheadMonth = Math.round(10 + teams * 1.4);

      // Fit scores (0..100)
      const stagingFit = clamp(Math.round(92 - services * 2.1 - downtime * 2.4 - deploys * 0.4), 8, 95);
      const schemaFit = clamp(
        Math.round(78 + (hasSchema ? 14 : 4) - Math.max(0, teams - 5) * 2.5 - (isAsync ? 8 : 0)),
        35,
        96
      );
      const pactFit = clamp(
        Math.round(
          22 +
            teams * 4.4 +
            Math.min(24, services * 0.8) +
            Math.min(18, downtime * 1.1) +
            (isAsync ? 14 : -10) -
            (hasSchema && teams <= 4 ? 12 : 0)
        ),
        12,
        96
      );

      stagingTaxVal.textContent = `${stagingTaxMonth} ч`;
      stagingTaxHint.textContent =
        stagingTaxMonth >= 45
          ? 'Стенд стал главным тормозом релизов'
          : stagingTaxMonth >= 20
          ? 'Заметные потери на координацию'
          : 'Приемлемые затраты на стенд';

      const netSaved = stagingTaxMonth * 0.65 - pactOverheadMonth;
      if (pactFit >= 72 && netSaved > 6) {
        roiVal.textContent = 'Окупится быстро';
        roiHint.textContent = `Экономия ~${Math.round(netSaved)} ч/мес после запуска`;
      } else if (pactFit >= 52) {
        roiVal.textContent = 'Погранично';
        roiHint.textContent = 'Рассмотрите гибрид OpenAPI + Pact';
      } else {
        roiVal.textContent = 'Оверинжиниринг';
        roiHint.textContent = `Поддержка ~${pactOverheadMonth} ч/мес не отобьётся`;
      }

      if (pactFit > schemaFit && pactFit >= 65) {
        recVal.textContent = 'Pact + can-i-deploy';
        recHint.textContent = 'Для развязки независимых команд';
      } else if (hasSchema || schemaFit >= 65) {
        recVal.textContent = 'OpenAPI / Buf';
        recHint.textContent = 'Плюс тонкий smoke на staging';
      } else {
        recVal.textContent = 'Schema + Smoke';
        recHint.textContent = 'Сначала внедрите oasdiff / buf';
      }

      const rows = [
        { label: 'Пригодность Schema-First', val: schemaFit, note: `${schemaFit}/100` },
        { label: 'Пригодность Pact (CDC)', val: pactFit, note: `${pactFit}/100` },
        { label: 'Жизнеспособность Staging', val: stagingFit, note: `${stagingFit}/100` }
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
      if (pactFit > schemaFit && pactFit >= 65) {
        verdict = `<strong>Pact оправдан:</strong> при ${teams} ${pluralRu(teams, ['команде-потребителе', 'командах-потребителях', 'командах-потребителях'])}, ${services} ${pluralRu(services, ['сервисе', 'сервисах', 'сервисах'])} и потерях ~${stagingTaxMonth} ч/мес на общий стенд Pact Broker с <code>can-i-deploy</code> снимет зависимость команд от staging и покажет реально используемые поля.`;
      } else if (teams <= 3) {
        verdict = `<strong>Pact пока лишний:</strong> при ${teams} ${pluralRu(teams, ['команде', 'командах', 'командах'])} поддержка Broker и <code>StateHandlers</code> (~${pactOverheadMonth} ч/мес) съест больше времени, чем принесёт пользы. Достаточно строгого <code>oasdiff</code> / <code>buf breaking</code> и валидации ответов в тестах.`;
      } else {
        verdict = `<strong>Гибридная зона:</strong> оставьте <code>oasdiff</code> / <code>buf</code> как стандарт по умолчанию, а Pact внедряйте точечно на 1–2 самых горячих внутренних провайдерах с наибольшим числом потребителей и частыми релизами (${deploys} в неделю).`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [teamsInput, servicesInput, deploysInput, downtimeInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [schemaToggle, asyncToggle].forEach((el) => {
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
        teamsInput.value = p.teams;
        servicesInput.value = p.services;
        deploysInput.value = p.deploys;
        downtimeInput.value = p.downtime;
        schemaToggle.checked = p.schema;
        asyncToggle.checked = p.asyncRel;
        updateCalc();
      });
    });
    updateCalc();

    /* 4. Accordion */
    rootEl.querySelectorAll('#c14TrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 questions, answers covering 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Провайдер <code>orders-service</code> отдаёт 25 полей в JSON. Потребитель <code>notifications-service</code> читает только <code>order_id</code> и <code>customer_phone</code>. Какие поля он должен описать в своём Pact-контракте?',
        options: [
          'Все 25 полей из OpenAPI, чтобы контракт был максимально полным.',
          'Только <code>order_id</code> и <code>customer_phone</code> с матчерами типов — так провайдер сможет свободно развивать остальные 23 поля.',
          'Ни одного поля: достаточно проверить HTTP-статус 200.',
          'Только поля, которые хранятся в первичном ключе БД провайдера.'
        ],
        answer: 1,
        explanation: 'Смысл Consumer-Driven Contracts — минимальные ожидания. Если каждый потребитель укажет все 25 полей, провайдер лишится гибкости и контракт станет тормозом.'
      },
      {
        q: '2. Зачем в пайплайне деплоя вызывать <code>pact-broker record-deployment</code> после успешной выкатки сервиса в продакшен?',
        options: [
          'Чтобы автоматически перезапустить поды в Kubernetes.',
          'Чтобы сгенерировать документацию Swagger UI.',
          'Чтобы очистить базу данных тестового стенда.',
          'Чтобы Pact Broker знал, какие именно версии сервисов сейчас работают в <code>production</code>, и мог корректно отвечать на <code>can-i-deploy</code>.'
        ],
        answer: 3,
        explanation: 'Команда can-i-deploy проверяет совместимость кандидата именно с теми версиями партнёров, которые реально развёрнуты в целевом окружении. Без record-deployment матрица слепа.'
      },
      {
        q: '3. У вас публичное REST API для 400 внешних компаний-партнёров. Стоит ли внедрять классический Pact вместо OpenAPI + <code>oasdiff</code>?',
        options: [
          'Нет: внешние партнёры не будут писать Pact-тесты и публиковать их в ваш внутренний Broker — для публичного API нужен строгий Schema-First (OpenAPI + oasdiff + Schemathesis).',
          'Да: нужно выдать всем 400 партнёрам доступ на запись в ваш Pact Broker.',
          'Да: Pact автоматически скачивает исходный код всех партнёров.',
          'Ничего не нужно: достаточно ручной проверки в Postman.'
        ],
        answer: 0,
        explanation: 'Классический Pact работает внутри организации, где потребители контролируются вашими командами и публикуют пакты в общий Broker. Для внешних клиентов стандарт — строгий OpenAPI/Protobuf и версионирование.'
      },
      {
        q: '4. При верификации контракта провайдеру нужно ответить <code>200 OK</code> на запрос <code>GET /orders/42</code>, но в свежей тестовой базе заказа 42 нет. Как это решается в Pact?',
        options: [
          'Зашить заказ 42 напрямую в продакшен-код контроллера.',
          'Отключить проверку <code>GET</code>-запросов и тестировать только <code>POST</code>.',
          'Описать в контракте <code>Given("order 42 exists")</code> и реализовать на стороне провайдера <code>StateHandler</code>, который создаёт фикстуру в изолированной тестовой БД.',
          'Направить верификатор прямо на базу данных продакшена.'
        ],
        answer: 2,
        explanation: 'Provider States (Given + StateHandler) отделяют описание нужного состояния от деталей хранения: потребитель называет бизнес-условие, а провайдер сам готовит данные в своей тестовой БД.'
      },
      {
        q: '5. Почему в команде из 6 разработчиков (2 сервиса в одном репозитории) внедрение Pact Broker чаще всего приносит больше боли, чем пользы?',
        options: [
          'Потому что Pact не поддерживает язык Go.',
          'Потому что Pact запрещает использовать PostgreSQL в тестах.',
          'Потому что Pact работает только на Windows.',
          'Потому что затраты на Broker, вебхуки и StateHandlers выше, чем в 2-секундном гейте <code>oasdiff</code>/<code>buf</code> + общие контракты в монорепе.'
        ],
        answer: 3,
        explanation: 'Pact окупается при росте организационной сложности — когда много независимых команд и сервисов застревают на общем staging. В маленькой команде Schema-First проще и быстрее.'
      },
      {
        q: '6. Команда потребителя добавила в Pact-контракт проверку точной суммы скидки <code>1537</code> при сложной акции «3 по цене 2». Провайдер обновил правила акции, и контракт упал. В чём ошибка?',
        options: [
          'Нужно было отключить <code>can-i-deploy</code> на время акции.',
          'В контракт протащили бизнес-логику провайдера вместо формы и типов данных; для расчёта скидок нужны внутренние тесты провайдера, а в Pact — матчер <code>matchers.Integer</code>.',
          'Провайдер вообще не имеет права менять формулы скидок без новой версии API v2.',
          'Нужно было заменить Pact на скриншот-тесты в Playwright.'
        ],
        answer: 1,
        explanation: 'Контрактный тест проверяет, что стороны понимают формат и структуру друг друга. Проверка конкретных бизнес-расчётов внутри Pact превращает контракты в хрупкий дубликат функциональных тестов провайдера.'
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
