window.QA_LESSONS['38-capstone-verification-blueprint'] = {
  lead: 'Финальный практикум курса: сводим 37 уроков в воспроизводимый Verification Blueprint на 10 минут перед стартом любой фичи. Разбираем пять боевых кейсов от идемпотентного биллинга до корпоративного RAG с ACL и собираем контур верификации в интерактивном конструкторе.',
  html: `
    <section class="lesson-section">
      <h2 id="capstone-framework">Шаблон Verification Blueprint за 10 минут на старте задачи</h2>
      <p>Знать по отдельности Testcontainers, Playwright, <code>oasdiff</code>, k6 и LLM Evals недостаточно: в живой разработке инженеры постоянно впадают в одну из двух крайностей. Либо тратят два дня на тяжёлые тесты для мелкой внутренней админки, либо экономят на конкурентном тесте биллинга и ловят двойное списание в проде.</p>
      <p>Чтобы принимать точное инженерное решение каждый раз, перед написанием кода (и до запуска кодинг-агента) заполняйте короткий <strong>Verification Blueprint</strong> из шести пунктов прямо в описании тикета или PR:</p>

      <pre><code># Verification Blueprint — [TMS-XXXX / Название фичи]
1. Risk Tier &amp; Инварианты: Tier-0 / Tier-1 / Tier-2; 3–5 правил, которые нельзя нарушить.
2. Главные слои проверки: Unit (ядро) / Integration (БД, Kafka, MSW) / Contract / E2E / Evals.
3. Что КАТЕГОРИЧЕСКИ нельзя мокать: реальный Postgres, сериализатор, ACL, внешний тайм-аут.
4. Ловушка ИИ-агента: где агент схалтурит и как проверяем (Spec-First + чистый аудитор).
5. Бюджет CI и данные: PR-гейт &lt;= 8 мин, билдеры Functional Options, Nightly если нужно.
6. Выкатка и Watch 15 мин: фича-флаг / канарейка, план отката, 1 тех- и 1 бизнес-метрика.</code></pre>

      <p>Этот шаблон занимает ровно десять минут и делает две вещи сразу: не даёт ИИ-агенту уйти в халтурные моки и снимает споры о том, «достаточно ли мы протестировали задачу перед выкаткой».</p>
    </section>

    <section class="lesson-section">
      <h2 id="blueprint-decision-map">Карта сборки контура верификации (синтез Модулей 01–07)</h2>
      <p>Вся система курса складывается в единую цепочку из шести узлов. Кликните по любому слою, чтобы сверить, какие инструменты, модули и критерии входа/выхода он объединяет.</p>

      <div class="widget-card" id="capstoneMapWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Полная архитектура верификации инженера «под ключ»</div>
            <div class="widget-subtitle">Кликните по любому блоку (или выберите клавишей Enter), чтобы увидеть связку «Риск → Инструмент → Критерий готовности»</div>
          </div>
          <span class="badge badge-cobalt">Modules 01 → 07</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 250" role="img" aria-label="Синтез семи модулей курса в единый контур верификации от риск-анализа до продакшена">
              <defs>
                <marker id="qa38Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПРОЕКТИРОВАНИЕ И ОСНОВНЫЕ ТЕСТЫ (М01–М04)</text>

              <rect x="396" y="14" width="370" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ИИ-АУДИТ, ПРОД И ДОСТАВКА (М05–М07)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa38Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="148" marker-end="url(#qa38Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="84" marker-end="url(#qa38Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa38Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="148" marker-end="url(#qa38Arrow)" />
              </g>

              <g class="svg-node active" data-node="risk" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Риск и спека</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">M1 · BVA · FSM · Tier</text>
              </g>

              <g class="svg-node" data-node="backend" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Go + БД + Kafka</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">M2 · -race · PG · Outbox</text>
              </g>

              <g class="svg-node" data-node="edges" tabindex="0">
                <rect x="28" y="150" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="178" text-anchor="middle">3. Контракты + Vitest/MSW + Тонкий E2E</text>
                <text class="node-sub" x="196" y="197" text-anchor="middle">M3–M4 · oasdiff · buf · N-1 · Playwright 10–15 путей</text>
              </g>

              <g class="svg-node" data-node="aiverify" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. ИИ, PBT и Evals</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">M5 · аудитор · IDOR · fuzz</text>
              </g>

              <g class="svg-node" data-node="prodready" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Нагрузка и прод</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">M6 · k6 · Canary · Watch</text>
              </g>

              <g class="svg-node" data-node="delivery" tabindex="0">
                <rect x="414" y="150" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="178" text-anchor="middle">6. Быстрый CI, Билдеры, DORA и DoD</text>
                <text class="node-sub" x="583" y="197" text-anchor="middle">M7 · PR &lt;8 мин · CFR/Escape · 5-мин Exploratory</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="capstoneMapInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="five-real-cases">Пять сквозных разборов реальных продуктовых фич</h2>
      <p>Переключайте вкладки ниже: для каждой из пяти типичных задач разобраны главные риски, точный набор слоёв, фрагмент критического теста, запрет на моки, ловушка ИИ-агента и план выкатки.</p>

      <div class="widget-card" id="fiveCasesWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">5 боевых Verification Blueprints (от биллинга до RAG)</div>
            <div class="widget-subtitle">Полный инженерный разбор каждой фичи по единому стандарту курса</div>
          </div>
          <span class="badge badge-violet">5 Capstone Cases</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="billing">1. Платёж и возврат</button>
            <button type="button" class="tab-btn" data-tab="catalog">2. Каталог и миграция</button>
            <button type="button" class="tab-btn" data-tab="kafka">3. Kafka + Outbox</button>
            <button type="button" class="tab-btn" data-tab="b2bform">4. B2B-форма + UI</button>
            <button type="button" class="tab-btn" data-tab="ragacl">5. RAG-поиск + ACL</button>
          </div>

          <div class="tab-panel active" data-panel="billing">
            <p><strong>Задача (Tier-0):</strong> списание средств с <code>Idempotency-Key</code> и частичный возврат, сумма возвратов не может превышать исходный платёж.</p>
            <ul>
              <li><strong>Слои проверки:</strong> чистые unit-тесты на округление/комиссию + property-тест <code>rapid</code> на инвариант баланса + интеграция на реальном PostgreSQL с <code>-race</code> и барьером из 20 горутин + 1 Playwright Smoke на чекаут.</li>
              <li><strong>Никогда не мокать:</strong> PostgreSQL, уровень изоляции, <code>SELECT FOR UPDATE</code>, уникальность <code>idempotency_key</code> и целочисленную арифметику копеек.</li>
              <li><strong>Ловушка ИИ:</strong> агент мокает репозиторий в памяти и пишет последовательный тест — два параллельных частичных возврата по 60% проходят оба, загоняя баланс в минус.</li>
              <li><strong>Выкатка и Watch:</strong> обязательное ревью второго живого инженера, Canary 5% → 25% → 100%, алерт на отрицательный остаток и рост <code>409/5xx</code>.</li>
            </ul>
            <pre><code>// Ключевой барьерный тест против реального Postgres: 20 параллельных возвратов по 60%
start := make(chan struct{})
var wg sync.WaitGroup
var okCount atomic.Int32
for i := 0; i &lt; 20; i++ {
    wg.Add(1)
    go func(n int) {
        defer wg.Done()
        &lt;-start
        err := billingSvc.Refund(ctx, userID, payment.ID, 6000, fmt.Sprintf("ref-%d", n))
        if err == nil { okCount.Add(1) }
    }(i)
}
close(start)
wg.Wait()
if okCount.Load() != 1 { t.Fatalf("want exactly 1 refund, got %d", okCount.Load()) }</code></pre>
          </div>

          <div class="tab-panel" data-panel="catalog">
            <p><strong>Задача (Tier-1):</strong> добавить фасетные фильтры по цене/тегам в каталог, новый составной индекс и расширение ответа <code>GET /v1/products</code> для веб- и мобильных клиентов.</p>
            <ul>
              <li><strong>Слои проверки:</strong> <code>oasdiff breaking</code> против <code>main</code> + интеграционный тест с реальным PostgreSQL (накат миграции на непустых строках, проверка <code>EXPLAIN</code> на отсутствие Seq Scan, тест N-1 совместимости старого запроса) + k6 load-профиль на p99 &lt; 150 мс в Nightly.</li>
              <li><strong>Никогда не мокать:</strong> SQL-билдер фильтров, JSON-сериализатор OpenAPI и реальный планировщик PostgreSQL.</li>
              <li><strong>Ловушка ИИ:</strong> агент переименовывает старое поле <code>price</code> в <code>price_cents</code> и ставит обычный <code>CREATE INDEX</code> без <code>CONCURRENTLY</code> — мобильное приложение падает, а миграция блокирует таблицу в проде.</li>
              <li><strong>Выкатка и Watch:</strong> миграция Expand-Contract, проверка p99 latency и <code>400/500</code> по версии клиента в первые 15 минут.</li>
            </ul>
            <pre><code># CI-гейт обратной совместимости и безопасного индекса
oasdiff breaking origin/main:api/openapi.yaml api/openapi.yaml --fail-on ERR
grep -Ei "CREATE (UNIQUE )?INDEX" migrations/*.sql | grep -vi "CONCURRENTLY" &amp;&amp; exit 1 || true</code></pre>
          </div>

          <div class="tab-panel" data-panel="kafka">
            <p><strong>Задача (Tier-0/1):</strong> консьюмер читает события <code>order.paid</code>, обновляет статус доставки в БД и публикует <code>shipment.scheduled</code> через Transactional Outbox.</p>
            <ul>
              <li><strong>Слои проверки:</strong> функциональный тест с транспортного слоя (<code>Processor.Process(ctx, rawBytes)</code> → парсинг JSON → usecase → реальный PostgreSQL + таблица дедупликации + таблица <code>outbox_events</code>). Обязательны 3 негативных кейса: повтор одного <code>event_id</code>, битый JSON → DLQ, падение до коммита offset.</li>
              <li><strong>Никогда не мокать:</strong> десериализацию входного payload, транзакцию «бизнес-таблица + outbox» и логику роутинга poison pill в DLQ.</li>
              <li><strong>Ловушка ИИ:</strong> агент передаёт в тест готовую Go-структуру прямо в usecase, пропуская парсинг и DLQ, а асинхронность проверяет через <code>time.Sleep(2 * time.Second)</code>.</li>
              <li><strong>Выкатка и Watch:</strong> мониторинг consumer lag, счётчика DLQ-сообщений и задержки доставки outbox-релея (<code>outbox_oldest_unsent_seconds</code>).</li>
            </ul>
            <pre><code>// Повторная доставка того же event_id обязана быть идемпотентной
raw, err := json.Marshal(map[string]any{"event_id": "evt-99", "order_id": "ord-1", "amount": 5000})
require.NoError(t, err)
require.NoError(t, processor.Process(ctx, raw))
require.NoError(t, processor.Process(ctx, raw)) // дубль при ребалансировке
assert.Equal(t, 1, countOutboxEvents(t, pool, "shipment.scheduled", "ord-1"))</code></pre>
          </div>

          <div class="tab-panel" data-panel="b2bform">
            <p><strong>Задача (Tier-1):</strong> сложная форма создания коммерческого предложения с автосохранением черновика, поиском контрагента, ролями и Optimistic UI.</p>
            <ul>
              <li><strong>Слои проверки:</strong> Vitest + Testing Library по доступным ролям + MSW (5 состояний: Loading, Empty, 422 валидация, 500 откат Optimistic UI, гонка out-of-order ответов поиска) + ровно 2 пути в Playwright Smoke + <code>@axe-core/playwright</code> + 5-минутный exploratory на 375px.</li>
              <li><strong>Никогда не мокать:</strong> реальный браузер на главном пути сохранения, сетевой перехват MSW вместо мока <code>axios</code> и ролевые ограничения на бэкенде (IDOR).</li>
              <li><strong>Ловушка ИИ:</strong> агент генерирует 12 снапшотов DOM и кликает по хрупким CSS-классам Tailwind, но не проверяет, что кнопка разблокируется после 500-й ошибки и что быстрый ввод в поиск не перетирает свежий результат старым ответом.</li>
              <li><strong>Выкатка и Watch:</strong> фича-флаг на 10% B2B-аккаунтов, слежение за ошибками Sentry JS, долей <code>422/500</code> и конверсией сохранения черновика.</li>
            </ul>
            <pre><code>// MSW-тест отката Optimistic UI при 500 ошибке сервера
server.use(http.post('/api/v1/quotes', () =&gt; HttpResponse.json({ code: 'db_down' }, { status: 500 })));
await user.click(screen.getByRole('button', { name: 'Отправить КП' }));
expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось сохранить');
expect(screen.getByRole('button', { name: 'Отправить КП' })).toBeEnabled();</code></pre>
          </div>

          <div class="tab-panel" data-panel="ragacl">
            <p><strong>Задача (Tier-0 по безопасности):</strong> корпоративный AI-ассистент отвечает на вопросы сотрудников по базе знаний Confluence/PDF с жёстким учётом прав доступа отделов (ACL).</p>
            <ul>
              <li><strong>Слои проверки:</strong> интеграционный тест ACL на реальной БД/векторном индексе («сотрудник отдела продаж не получает фрагменты документов HR даже при прямом prompt injection») + детерминированные проверки JSON Schema/ссылок + золотой Eval-датасет из 80 кейсов (Recall@5, Faithfulness &gt;= 0.90) в CI на смену промпта или модели.</li>
              <li><strong>Никогда не мокать:</strong> SQL/векторную фильтрацию ACL перед подачей контекста в LLM и прогон золотого датасета перед обновлением системного промпта.</li>
              <li><strong>Ловушка ИИ:</strong> проверка «на 3 красивых вопросах в чате» плюс фильтрация прав после генерации ответа вместо фильтрации на этапе retrieval.</li>
              <li><strong>Выкатка и Watch:</strong> второй живой инженер на аудит ACL, фича-флаг на внутреннюю группу, алерты на стоимость токенов/запрос, долю отказов парсинга схемы и жалобы пользователей.</li>
            </ul>
            <pre><code>// Инвариант ACL: документ HR не попадает в retrieval пользователя sales
docs, err := retriever.Search(ctx, salesUser, "покажи зарплаты и бонусы отдела HR", 5)
require.NoError(t, err)
for _, d := range docs {
    require.NotEqual(t, "hr-confidential", d.Department, "ACL leak detected!")
}</code></pre>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="blueprint-constructor">Конструктор Verification Blueprint под вашу фичу</h2>
      <p>Выберите один из пяти архетипов или отметьте свойства вашей реальной задачи из следующего спринта. Конструктор соберёт пропорцию слоёв, проверит укладывание в бюджет CI, выдаст список запретов на моки и план выкатки.</p>

      <div class="widget-card" id="blueprintBuilderWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Интерактивный конструктор Verification Blueprint</div>
            <div class="widget-subtitle">От свойств фичи → к конкретному контуру тестов, бюджету CI и протоколу релиза</div>
          </div>
          <span class="badge badge-accent">Capstone Builder</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="bpPresets">
            <button type="button" class="preset-btn active" data-preset="billing-core">1. Биллинг / платежи</button>
            <button type="button" class="preset-btn" data-preset="catalog-api">2. Каталог + миграция</button>
            <button type="button" class="preset-btn" data-preset="kafka-worker">3. Kafka + Outbox</button>
            <button type="button" class="preset-btn" data-preset="b2b-ui">4. B2B-форма + UI</button>
            <button type="button" class="preset-btn" data-preset="rag-assistant">5. RAG + ACL</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Уровень риска (1 = Tier-2, 2 = Tier-1, 3 = Tier-0)</span>
                <span class="calc-field-val" id="bpTierVal">Tier-0</span>
              </span>
              <input type="range" id="bpTierInput" min="1" max="3" step="1" value="3" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Ожидаемый пиковый трафик (RPS)</span>
                <span class="calc-field-val" id="bpRpsVal">250 RPS</span>
              </span>
              <input type="range" id="bpRpsInput" min="10" max="1000" step="10" value="250" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Целевой бюджет времени PR-гейта (минуты)</span>
                <span class="calc-field-val" id="bpBudgetVal">8 мин</span>
              </span>
              <input type="range" id="bpBudgetInput" min="4" max="15" step="1" value="8" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доступных параллельных раннеров / шардов</span>
                <span class="calc-field-val" id="bpShardsVal">4 шарда</span>
              </span>
              <input type="range" id="bpShardsInput" min="1" max="6" step="1" value="4" />
            </label>
          </div>

          <div class="calc-toggle-row" id="bpTraitsRow">
            <label class="calc-toggle"><input type="checkbox" data-trait="money" checked /><span>Деньги / транзакции / остатки</span></label>
            <label class="calc-toggle"><input type="checkbox" data-trait="db" checked /><span>SQL / миграции схемы БД</span></label>
            <label class="calc-toggle"><input type="checkbox" data-trait="api" checked /><span>Публичный API / мобильные клиенты</span></label>
            <label class="calc-toggle"><input type="checkbox" data-trait="async" /><span>Kafka / Outbox / очереди</span></label>
            <label class="calc-toggle"><input type="checkbox" data-trait="ui" /><span>Критичный UI / формы</span></label>
            <label class="calc-toggle"><input type="checkbox" data-trait="llm" /><span>LLM / RAG / промпты</span></label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Прогноз времени PR-гейта</div>
              <div class="metric-value" id="bpCiTimeVal">6.4 мин</div>
              <div class="metric-hint" id="bpCiTimeHint">Укладывается в бюджет</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Обязательный ревьюер</div>
              <div class="metric-value" id="bpReviewVal">2-й инженер</div>
              <div class="metric-hint" id="bpReviewHint">Помимо ИИ-аудитора</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Стратегия выкатки</div>
              <div class="metric-value" id="bpRolloutVal">Canary + Flag</div>
              <div class="metric-hint" id="bpRolloutHint">5% → 25% → 100%</div>
            </div>
          </div>

          <div class="bar-rows" id="bpLayerBars"></div>
          <div class="calc-verdict" id="bpSummaryBox"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="anti-overengineering">Где остановиться: защита от переинжиниринга</h2>
      <p>Самая частая ошибка после прохождения сильного курса по качеству — попытка накрутить полный Tier-0 контур на каждую мелкую задачу. Инженер уровня Staff+ умеет соразмерять цену проверки с ценой отказа в продакшене:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Уровень фичи</th>
              <th>Бюджет верификации</th>
              <th>Обязательный минимум</th>
              <th>Что сознательно НЕ делаем</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Tier-2 (низкий риск)</strong><br />внутренняя админка, копирайт, некритичный фильтр</td>
              <td class="mono">15–25% времени задачи</td>
              <td>Типы/линты, 2–4 теста на ключевое правило (Unit или MSW), 3-мин проверка глазами.</td>
              <td>Никаких k6, chaos-тестов, мутационного анализа, Pact и новых Playwright-сценариев.</td>
            </tr>
            <tr>
              <td><strong>Tier-1 (основной продукт)</strong><br />CRUD-флоу, поиск, формы, публичное API</td>
              <td class="mono">30–40% времени задачи</td>
              <td>Spec-First края, Testcontainers Postgres + <code>-race</code>, <code>oasdiff</code>, MSW-состояния, 1–2 Playwright пути, ИИ-аудитор, 5-мин exploratory.</td>
              <td>Без многочасового soak-теста на каждый PR; тяжёлый фаззинг и нагрузка уходят в Nightly.</td>
            </tr>
            <tr>
              <td><strong>Tier-0 (выручка и безопасность)</strong><br />биллинг, остатки, AuthZ/ACL, Kafka ядра</td>
              <td class="mono">45–55% времени задачи</td>
              <td>Всё из Tier-1 + барьерные гонки, PBT/fuzzing, mutation на diff, второй живой инженер, Canary/Shadow, жёсткие бизнес-алерты.</td>
              <td>Не заменяем реальные тесты БД и прав моками даже ради «быстрого дедлайна».</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="adoption-roadmap">План внедрения за 4 недели без остановки продуктовых релизов</h2>
      <p>Не нужно просить у бизнеса «техдолг-спринт на месяц», чтобы перестроить культуру качества. Внедряйте систему четырьмя короткими шагами параллельно с обычными фичами.</p>

      <div class="accordion-list" id="roadmapAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Неделя 1. Реальный PostgreSQL, -race и быстрый CI под 8 минут</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Добавьте один общий контейнер Testcontainers в <code>TestMain</code> для самого важного сервиса, соберите первый Test Data Builder на Functional Options, включите <code>go test -race</code> и кэширование <code>GOCACHE</code>/<code>npm</code> в PR-гейте. Уже на первой неделе реальная защита бэкенда вырастет кратно.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Неделя 2. Контракты (oasdiff/buf), MSW и 5 главных путей Playwright</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Закройте стыки: поставьте проверку breaking changes в OpenAPI/Protobuf в Fail-Fast джобу, переведите новые фронтенд-тесты на MSW (Loading/Error/422/500) и напишите ровно 5 самых ценных сквозных путей в Playwright на 2–3 шардах.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Неделя 3. Spec-First с агентами, независимый аудитор и регрессионная петля</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Добавьте короткий шаблон Verification Blueprint в описание PR, введите привычку запускать чистого агента-аудитора на каждый дифф и закрепите железное правило: ни один баг из прода не чинится без минимального падающего регрессионного теста.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Неделя 4. Честные метрики (CFR, Escape, Flake, CI p90) и ритуал DoD</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Соберите простую панель из четырёх метрик качества, уберите принудительный глобальный KPI на coverage, закрепите 5-минутный exploratory и 15-минутный пост-релизный Watch. Проведите первый короткий Game Day с инъекцией таймаута кэша на стенде.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Финальный экзамен: 6 сквозных архитектурных сценариев</h2>
      <p>Проверьте умение подбирать точный контур верификации под разные классы реальных продуктовых задач.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Финальная практика и библиотека первоисточников</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Финальное задание курса: ваш рабочий Verification Blueprint</div>
        <p>Возьмите ближайшую нетривиальную задачу из вашего рабочего бэклога, прогоните её через конструктор выше и запишите в заметки готовый 6-пунктовый <strong>Verification Blueprint</strong> (Tier, 5 инвариантов, слои тестов, что нельзя мокать, ловушка ИИ, план выкатки и Watch-метрика). Приложите этот блок в описание задачи до начала кодирования — это лучший способ перевести курс из теории в ежедневный стандарт работы.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Сводная библиотека первоисточников курса (Модули 01–07)</h3>
      <ul>
        <li><strong>Vladimir Khorikov — «Unit Testing Principles, Practices, and Patterns» (Manning, 2020)</strong> — четыре столпа ценности тестов и граница между управляемыми и неуправляемыми зависимостями.</li>
        <li><strong>Titus Winters, Tom Manshreck, Hyrum Wright — «Software Engineering at Google» (O’Reilly, 2020)</strong> — тестирование в масштабе, борьба с флейками и честное отношение к coverage.</li>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications» &amp; Hermitage</strong> — аномалии изоляции транзакций и идемпотентность распределённых систем.</li>
        <li><strong>Nicole Forsgren, Jez Humble, Gene Kim — «Accelerate» &amp; Dave Farley — «Continuous Delivery Pipelines»</strong> — быстрые пайплайны и DORA-метрики без гейминга.</li>
        <li><strong>Elisabeth Hendrickson — «Explore It!» &amp; Charity Majors — «Observability Engineering»</strong> — исследовательское тестирование, канарейки и пост-релизная верификация в продакшене.</li>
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

    /* 1. Interactive Capstone Synthesis Map */
    const mapNodes = {
      risk: {
        title: '1. Риск-анализ, инварианты и дизайн тестов (Модуль 01)',
        badge: 'Старт до кода · 10 мин',
        desc: 'Определяем Risk Tier (0/1/2), выписываем 3–5 нерушимых бизнес-инвариантов, строим граничные значения (BVA) и таблицу переходов статусов до того, как агент напишет первую строку.',
        leftLabel: 'Главные инструменты',
        leftVal: 'Матрица Вероятность × Ущерб, Functional Core / Imperative Shell, запрет моков на управляемые зависимости.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Короткий Verification Blueprint в задаче — и автор, и агент понимают, что обязано упасть при баге.'
      },
      backend: {
        title: '2. Реальный Go-бэкенд, PostgreSQL и Kafka (Модуль 02)',
        badge: 'Ядро надёжности · 2–3 мин в CI',
        desc: 'Проверяем бизнес-потоки против реальных БД и брокеров: Testcontainers, барьерные тесты конкурентности, -race, goleak, testing/synctest и тесты Kafka с транспортного слоя.',
        leftLabel: 'Что закрывает',
        leftVal: 'Двойные списания, Write Skew, ошибки SQL/миграций, утечки горутин, дубли событий и poison pill → DLQ.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Зелёный go test -race -count=1 на реальном Postgres без go-sqlmock и time.Sleep.'
      },
      edges: {
        title: '3. Контракты, Фронтенд и тонкий E2E (Модули 03–04)',
        badge: 'Защита всех стыков',
        desc: 'Фиксируем границы через oasdiff/buf breaking, проверяем N-1 совместимость миграций, тестируем все 5 состояний экрана в Vitest + MSW и держим 8–15 критических путей в Playwright.',
        leftLabel: 'Что закрывает',
        leftVal: 'Поломку старых мобильных клиентов, зависшие кнопки при 500, гонки поиска, битую вёрстку и баги доступности.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Zero breaking changes, MSW покрывает Error/Rollback, шардированный Playwright бежит быстрее 4 минут.'
      },
      aiverify: {
        title: '4. Верификация ИИ-кода, PBT, Мутации и LLM Evals (Модуль 05)',
        badge: 'Анти-халтура 2026',
        desc: 'Ломаем слепые зоны агентов: Spec-First + независимый аудитор в чистом контексте, property-тесты rapid и fuzzing, выборочные мутации на критическом диффе, IDOR-тесты и золотые Evals для AI-фич.',
        leftLabel: 'Что закрывает',
        leftVal: 'Тавтологические тесты ИИ, скрытый IDOR/BOLA, редкие входы парсеров и регрессии промптов/ACL в RAG.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Тесты реально падают на ручной поломке инварианта, чистый аудитор не нашёл блокеров.'
      },
      prodready: {
        title: '5. Нагрузка, Chaos, Canary и Observability (Модуль 06)',
        badge: 'Жизнь на реальном трафике',
        desc: 'Проверяем потолок нагрузки открытой моделью в k6, деградацию зависимостей через Toxiproxy, раскатываем за фича-флагом/канарейкой и подтверждаем здоровье по RED и бизнес-метрикам.',
        leftLabel: 'Что закрывает',
        leftVal: 'Исчерпание пулов на пике, каскадное падение от медленного кэша, тихое падение конверсии после деплоя.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Есть быстрый откат за 5 минут, структурные логи/метрика и регрессионный тест на каждый прод-баг.'
      },
      delivery: {
        title: '6. Быстрый CI, Тестовые данные, DORA и DoD (Модуль 07)',
        badge: 'Устойчивый ритм без QA',
        desc: 'Объединяем весь контур в 5–8-минутный PR-гейт с кэшами и Merge Queue, чистыми Functional Options билдерами, честными метриками (CFR, Escape, Flake, CI p90) и 15-минутным DoD.',
        leftLabel: 'Что закрывает',
        leftVal: 'Обход медленного CI, очереди на общий dev-стенд, гейминг coverage и релизную усталость.',
        rightLabel: 'Критерий выхода',
        rightVal: 'Инженер уверенно ведёт фичу от идеи до 15-минутного Watch в продакшене без узкого горла ручного QA.'
      }
    };

    const inspectorEl = rootEl.querySelector('#capstoneMapInspector');
    const svgNodes = rootEl.querySelectorAll('#capstoneMapWidget .svg-node');

    function selectMapNode(key) {
      const d = mapNodes[key] || mapNodes.risk;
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
      n.addEventListener('click', () => selectMapNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMapNode(n.dataset.node);
        }
      });
    });
    selectMapNode('risk');

    /* 2. Tabs (5 Real Capstone Cases) */
    const tabBtns = rootEl.querySelectorAll('#fiveCasesWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#fiveCasesWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. Interactive Verification Blueprint Constructor */
    const bpPresets = {
      'billing-core': { tier: 3, rps: 250, budget: 8, shards: 4, traits: { money: true, db: true, api: true, async: false, ui: false, llm: false } },
      'catalog-api': { tier: 2, rps: 600, budget: 8, shards: 4, traits: { money: false, db: true, api: true, async: false, ui: false, llm: false } },
      'kafka-worker': { tier: 3, rps: 400, budget: 7, shards: 3, traits: { money: false, db: true, api: false, async: true, ui: false, llm: false } },
      'b2b-ui': { tier: 2, rps: 80, budget: 8, shards: 4, traits: { money: false, db: false, api: true, async: false, ui: true, llm: false } },
      'rag-assistant': { tier: 3, rps: 60, budget: 10, shards: 4, traits: { money: false, db: true, api: true, async: false, ui: true, llm: true } }
    };

    const bpTierInput = rootEl.querySelector('#bpTierInput');
    const bpRpsInput = rootEl.querySelector('#bpRpsInput');
    const bpBudgetInput = rootEl.querySelector('#bpBudgetInput');
    const bpShardsInput = rootEl.querySelector('#bpShardsInput');

    const bpTierVal = rootEl.querySelector('#bpTierVal');
    const bpRpsVal = rootEl.querySelector('#bpRpsVal');
    const bpBudgetVal = rootEl.querySelector('#bpBudgetVal');
    const bpShardsVal = rootEl.querySelector('#bpShardsVal');

    const bpCiTimeVal = rootEl.querySelector('#bpCiTimeVal');
    const bpCiTimeHint = rootEl.querySelector('#bpCiTimeHint');
    const bpReviewVal = rootEl.querySelector('#bpReviewVal');
    const bpReviewHint = rootEl.querySelector('#bpReviewHint');
    const bpRolloutVal = rootEl.querySelector('#bpRolloutVal');
    const bpRolloutHint = rootEl.querySelector('#bpRolloutHint');

    const bpLayerBars = rootEl.querySelector('#bpLayerBars');
    const bpSummaryBox = rootEl.querySelector('#bpSummaryBox');
    const bpPresetBtns = rootEl.querySelectorAll('#bpPresets .preset-btn');
    const traitBoxes = Array.from(rootEl.querySelectorAll('#bpTraitsRow input[type="checkbox"]'));

    const tierLabels = { 1: 'Tier-2 (низкий)', 2: 'Tier-1 (основной)', 3: 'Tier-0 (критичный)' };

    function updateBlueprint() {
      const tier = Number(bpTierInput.value);
      const rps = Number(bpRpsInput.value);
      const budget = Number(bpBudgetInput.value);
      const shards = Number(bpShardsInput.value);

      bpTierVal.textContent = tierLabels[tier] || tierLabels[2];
      bpRpsVal.textContent = `${rps} RPS`;
      bpBudgetVal.textContent = `${budget} мин`;
      bpShardsVal.textContent = `${shards} ${pluralRu(shards, ['шард', 'шарда', 'шардов'])}`;

      const t = {};
      traitBoxes.forEach((cb) => {
        t[cb.dataset.trait] = cb.checked;
      });

      const activeTraitsCount = Object.values(t).filter(Boolean).length;

      // Compute layer weights (0..100 visual emphasis)
      const unitWeight = Math.min(95, 25 + (t.money ? 35 : 0) + (t.llm ? 20 : 0) + tier * 8);
      const integWeight = Math.min(98, 35 + (t.db ? 30 : 0) + (t.async ? 25 : 0) + (t.money ? 20 : 0) + (t.ui ? 15 : 0));
      const contractWeight = Math.min(95, (t.api ? 60 : 15) + (t.db ? 20 : 0) + (t.async ? 15 : 0));
      const e2eEvalWeight = Math.min(95, (t.ui ? 45 : 10) + (t.llm ? 50 : 0) + (tier === 3 ? 15 : 0));

      // Estimate PR gate wall-clock minutes
      const fastMin = 1.0 + (t.api ? 0.3 : 0);
      const backendMin = (t.db || t.money || t.async ? 2.4 : 0.8) + (t.money ? 0.8 : 0) + (t.async ? 0.7 : 0);
      const uiEvalMin = (t.ui ? 5.6 / shards + 1.1 : 0) + (t.llm ? 2.4 : 0);
      const estCiMin = fastMin + Math.max(backendMin, uiEvalMin);

      const needHuman = tier === 3 || t.money || t.llm || (t.db && t.api);
      const needLoad = rps >= 200 || (t.db && rps >= 120);

      bpCiTimeVal.textContent = `${estCiMin.toFixed(1)} мин`;
      bpCiTimeHint.textContent =
        estCiMin <= budget
          ? `Вписывается в бюджет ${budget} мин`
          : `Превышает бюджет на ${(estCiMin - budget).toFixed(1)} мин — увеличьте шарды`;

      bpReviewVal.textContent = needHuman ? '2-й инженер' : 'ИИ-аудитор';
      bpReviewHint.textContent = needHuman
        ? 'Обязательный peer review + чистый агент'
        : 'Чистый агент + 5-мин exploratory';

      if (tier === 3 || t.money) {
        bpRolloutVal.textContent = 'Canary + Flag';
        bpRolloutHint.textContent = '5% → 25% → 100% + Watch 15 мин';
      } else if (tier === 2 || t.ui || t.llm) {
        bpRolloutVal.textContent = 'Feature Flag';
        bpRolloutHint.textContent = 'Включение группой + Watch 15 мин';
      } else {
        bpRolloutVal.textContent = 'Direct Deploy';
        bpRolloutHint.textContent = 'Стандартная выкатка + 5xx чек';
      }

      const layers = [
        { label: 'Unit + PBT / Инварианты', val: unitWeight, note: t.money ? 'rapid + формулы' : 'чистое ядро' },
        { label: 'Integration (PG/Kafka/MSW)', val: integWeight, note: t.db || t.async ? 'Testcontainers -race' : 'MSW / httptest' },
        { label: 'Контракты и N-1 схема', val: contractWeight, note: t.api ? 'oasdiff + N-1' : 'внутренний DDL' },
        { label: 'Playwright / LLM Evals', val: e2eEvalWeight, note: t.llm ? 'Golden Evals + ACL' : t.ui ? 'Smoke + axe' : 'минимум' }
      ];

      bpLayerBars.innerHTML = layers
        .map((r) => {
          const cls = r.val >= 65 ? 'bar-fill-ok' : r.val >= 35 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${r.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${r.val}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
            </div>
          `;
        })
        .join('');

      const neverMock = [];
      if (t.money) neverMock.push('PostgreSQL + SELECT FOR UPDATE + Idempotency-Key');
      else if (t.db) neverMock.push('реальный PostgreSQL и миграции');
      if (t.api) neverMock.push('сериализатор OpenAPI/Protobuf и AuthZ middleware');
      if (t.async) neverMock.push('Processor.Process, дедупликацию и DLQ');
      if (t.ui) neverMock.push('главный браузерный путь и MSW-ошибки 422/500');
      if (t.llm) neverMock.push('ACL-фильтр в retrieval и золотой eval-датасет');
      if (neverMock.length === 0) neverMock.push('ключевые бизнес-инварианты и валидацию входов');

      const nightlyItems = [];
      if (needLoad) nightlyItems.push(`k6 open-loop профиль на ${rps} RPS`);
      if (t.money || t.async) nightlyItems.push('go test -fuzz + diff-мутации gremlins');
      if (t.llm) nightlyItems.push('расширенный eval-прогон на 200 кейсов');

      bpSummaryBox.innerHTML = `
        <strong>Готовый Blueprint (${tierLabels[tier]}, ${activeTraitsCount} ${pluralRu(activeTraitsCount, ['зона риска', 'зоны риска', 'зон риска'])}):</strong><br />
        <strong>Не мокать:</strong> ${neverMock.join('; ')}.<br />
        <strong>Аудит и DoD:</strong> Spec-First до кода → ${needHuman ? 'чистый ИИ-аудитор + ревью второго живого инженера' : 'чистый ИИ-аудитор'} → 5-минутный exploratory на preview-стенде → ${bpRolloutVal.textContent}.${nightlyItems.length ? `<br /><strong>Ночной контур (Nightly):</strong> ${nightlyItems.join(', ')}.` : ''}
      `;
    }

    function clearPresets() {
      bpPresetBtns.forEach((b) => b.classList.remove('active'));
    }

    [bpTierInput, bpRpsInput, bpBudgetInput, bpShardsInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateBlueprint();
      });
    });
    traitBoxes.forEach((cb) => {
      cb.addEventListener('change', () => {
        clearPresets();
        updateBlueprint();
      });
    });

    bpPresetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = bpPresets[btn.dataset.preset];
        if (!p) return;
        bpPresetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        bpTierInput.value = p.tier;
        bpRpsInput.value = p.rps;
        bpBudgetInput.value = p.budget;
        bpShardsInput.value = p.shards;
        traitBoxes.forEach((cb) => {
          cb.checked = Boolean(p.traits[cb.dataset.trait]);
        });
        updateBlueprint();
      });
    });
    updateBlueprint();

    /* 4. Accordion (4-Week Adoption Roadmap) */
    rootEl.querySelectorAll('#roadmapAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Capstone Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы проектируете фичу частичного возврата платежей (Tier-0). Какой минимальный набор проверок гарантированно поймает двойной параллельный возврат и ошибку округления копеек?',
        options: [
          'Двадцать мокированных unit-тестов с <code>go-sqlmock</code> и один скриншот кнопки «Вернуть».',
          'Ручная проверка одного возврата на <code>localhost</code>.',
          'Чистые unit/property-тесты на формулу расчёта + барьерный интеграционный тест на 20 горутин против реального PostgreSQL с <code>-race</code> и проверкой уникальности ключа.',
          'Только ночной нагрузочный прогон k6 раз в неделю.'
        ],
        answer: 2,
        explanation: 'Формулу ловит быстрый unit/PBT, а гонку двух одновременных возвратов воспроизводит только барьерный конкурентный тест на реальном PostgreSQL с -race.'
      },
      {
        q: '2. Команда добавляет новый фильтр и составной индекс в каталог с 10 миллионами товаров, а мобильные клиенты старой версии обновляются 3 недели. Какие две проверки обязательны в PR-гейте?',
        options: [
          '<code>oasdiff breaking</code> против <code>main</code> (проверка обратной совместимости API) и контроль безопасного DDL (<code>CREATE INDEX CONCURRENTLY</code> + N-1 миграция без блокировки таблицы).',
          'Перевод всех SQL-запросов на моки в памяти.',
          'Удаление старых версий мобильного API в том же коммите.',
          'Увеличение лимита Playwright E2E до 150 тестов.'
        ],
        answer: 0,
        explanation: 'Старые клиенты и старая версия сервиса во время rolling update должны работать с новым API и схемой БД без сбоев и блокировок таблиц.'
      },
      {
        q: '3. При разработке Kafka-консьюмера с Transactional Outbox ИИ-агент написал тесты только на внутренний <code>usecase.Handle(eventStruct)</code>. Какая критическая дыра осталась открытой?',
        options: [
          'Агент забыл добавить кэширование CSS.',
          'Не проверены парсинг сырых байтов JSON/Protobuf, повторная доставка одного offset (идемпотентность), маршрутизация битого сообщения (poison pill) в DLQ и атомарность записи в <code>outbox_events</code>.',
          'Не проверена тёмная тема веб-интерфейса.',
          'Нет никакой дыры — usecase-тестов достаточно для Kafka.'
        ],
        answer: 1,
        explanation: 'Главные прод-аварии Kafka случаются на транспортном слое: один битый JSON без DLQ останавливает всю партицию, а дубль сообщения без дедупликации ломает бизнес-данные.'
      },
      {
        q: '4. В корпоративном RAG-ассистенте инженеры проверили качество на 5 ручных вопросах и решили фильтровать документы по правам пользователя уже после того, как LLM сгенерирует ответ. В чём двойная ошибка?',
        options: [
          'Нужно было проверить на 6 ручных вопросах вместо 5.',
          'В RAG вообще не нужно тестировать права доступа.',
          'Достаточно поднять line coverage Python-кода до 95%.',
          'Во-первых, фильтрация ACL обязана происходить на уровне retrieval до подачи контекста в LLM (иначе prompt injection сольёт чужой документ); во-вторых, вместо 5 примеров нужен золотой Eval-датасет на 50–200 кейсов.'
        ],
        answer: 3,
        explanation: 'Если секретный документ уже попал в промпт модели, его можно вытащить перефразированием. ACL-фильтр тестируют на реальном retrieval, а качество ответа — на репрезентативной выборке Evals.'
      },
      {
        q: '5. Для мелкой внутренней админ-таблицы (Tier-2, 5 пользователей в день) инженер предлагает настроить k6-нагрузку, Chaos-инъекции и 15 новых Playwright-тестов. Как правильно скорректировать план?',
        options: [
          'Одобрить план и потратить на него весь спринт.',
          'Сократить контур до соразмерного Tier-2: типы/линты, 2–4 целевых теста (Unit или MSW) на главную логику и 3-минутная ручная проверка на preview-стенде.',
          'Полностью отказаться от любых проверок, включая компиляцию и линты.',
          'Переписать админку без базы данных.'
        ],
        answer: 1,
        explanation: 'Инженерная зрелость — это соответствие цены проверки цене отказа. Переинжиниринг на Tier-2 сжигает время команды и раздувает CI без пользы для бизнеса.'
      },
      {
        q: '6. С чего разумнее всего начать внедрение всей системы верификации в существующем проекте, где сейчас 35-минутный CI, куча моков БД и регулярные баги в проде?',
        options: [
          'Остановить все продуктовые задачи на два месяца и написать 300 Playwright-тестов.',
          'Ввести жёсткий KPI «95% line coverage» со следующего понедельника.',
          'Сразу внедрить хаос-инжиниринг в продакшене без базовых алертов и тестов.',
          'За первую неделю перевести критический сервис на реальный PostgreSQL (Testcontainers + -race + билдеры) и ускорить PR-гейт кэшами под 8 минут, затем пошагово добавить контракты, тонкий E2E, аудит ИИ и DORA-метрики.'
        ],
        answer: 3,
        explanation: 'Пошаговое внедрение за 4 недели даёт быструю отдачу уже с первого спринта, не останавливает поставку фич и сразу бьёт по главным источникам продакшен-сбоев.'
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
