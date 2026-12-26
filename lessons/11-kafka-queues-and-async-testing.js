window.QA_LESSONS['11-kafka-queues-and-async-testing'] = {
  lead: 'Самые болезненные инциденты в Kafka случаются не внутри бизнес-формулы, а на входе и выходе: одно битое сообщение стопорит всю партицию, ребалансировка присылает тот же offset повторно, а запись в БД успела пройти до падения продюсера. Разбираем функциональные тесты консьюмера с транспортного слоя, DLQ, Transactional Outbox и замену time.Sleep на require.Eventually.',
  html: `
    <section class="lesson-section">
      <h2 id="transport-layer-boundary">Почему нельзя тестировать Kafka-консьюмер в обход транспорта</h2>
      <p>Типичная картина в Go-сервисе: тест вызывает сразу <code>usecase.HandleOrderCreated(ctx, domain.OrderEvent{...})</code> с заранее собранной Go-структурой. Всё проходит за 2 миллисекунды, а после деплоя в прод консьюмер падает на первом же сообщении. Почему? Потому что реальный баг жил в слое, который тест полностью перешагнул: перепутан формат времени, отсутствует обработка <code>null</code> в поле, забыта проверка заголовка <code>event_type</code> или декодер возвращает временную ошибку вместо постоянной, вешая ретраи партиции в бесконечный цикл.</p>
      <p>Сильный функциональный тест консьюмера всегда стартует <strong>с транспортной границы</strong>: на вход подаются сырые байты (<code>[]byte</code> JSON или Protobuf) и заголовки Kafka прямо в <code>Processor.Process(ctx, kafkaMsg)</code>. Дальше сообщение проходит настоящий декодер, валидацию, маппинг во view/домен, usecase, таблицу дедупликации и реальный PostgreSQL.</p>

      <div class="widget-card" id="kafkaFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Трасса функционального теста Kafka-консьюмера с транспортного слоя</div>
            <div class="widget-subtitle">Кликните по любому узлу (или нажмите Enter), чтобы увидеть, какой класс продакшен-аварий он закрывает</div>
          </div>
          <span class="badge badge-cobalt">Raw Bytes → Processor → PG / DLQ</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Схема функционального тестирования Kafka-консьюмера от сырого payload до таблицы дедупликации, Outbox и DLQ">
              <defs>
                <marker id="qa11Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ВХОД ТРАНСПОРТА И КЛАССИФИКАЦИЯ</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ХРАНЕНИЕ, ИДЕМПОТЕНТНОСТЬ И ВЫХОД</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa11Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa11Arrow)" />
                <line class="svg-arrow" x1="364" y1="176" x2="412" y2="86" marker-end="url(#qa11Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa11Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa11Arrow)" />
              </g>

              <g class="svg-node active" data-node="raw" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Сырой Message</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">[]byte + headers + key</text>
              </g>

              <g class="svg-node" data-node="decode" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Decoder &amp; View</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">JSON / Protobuf</text>
              </g>

              <g class="svg-node" data-node="dlq" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Классификация ошибок: Retry vs DLQ</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">poison pill уходит в DLQ и коммитит offset</text>
              </g>

              <g class="svg-node" data-node="dedup" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Dedup + Usecase</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">processed_events PK</text>
              </g>

              <g class="svg-node" data-node="outbox" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Outbox в 1 TX</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">бизнес + событие</text>
              </g>

              <g class="svg-node" data-node="relay" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Outbox Relay и проверка результата</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">FOR UPDATE SKIP LOCKED → брокер → sent_at</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="kafkaFlowInspector"></div>
        </div>
      </div>

      <p>Заметьте архитектурную выгоду: если логика обработки одного сообщения выделена в чистый <code>Processor.Process(ctx, msg)</code>, 80% функциональных тестов Kafka вообще <strong>не требуют поднимать сам брокер</strong>! Они бегут против реального PostgreSQL за миллисекунды, а тяжёлый контейнер Redpanda/Kafka нужен лишь на 2–3 сквозных теста конфигурации группы, коммита оффсетов и ребалансировки.</p>
    </section>

    <section class="lesson-section">
      <h2 id="at-least-once-and-poison-pill">At-least-once, повторный offset и маршрутизация poison pill в DLQ</h2>
      <p>Kafka по умолчанию даёт доставку <em>at-least-once</em>: консьюмер может обработать событие, записать изменения в PostgreSQL и упасть за миллисекунду до коммита offset. После перезапуска брокер пришлёт ровно то же сообщение снова. Ещё хуже — <strong>poison pill</strong> (отравленное сообщение): продюсер прислал битый JSON или отрицательную сумму, и если консьюмер просто возвращает ошибку наверх без отправки в DLQ, он бесконечно перечитывает один и тот же offset, останавливая обработку миллионов нормальных событий в партиции.</p>
      <p>Поэтому каждый функциональный тест консьюмера обязан закрывать минимум три обязательных кейса: валидное сообщение, повторная подача <em>того же</em> сообщения (at-least-once) и битый payload (poison pill → DLQ, <code>Process</code> возвращает <code>nil</code>, чтобы offset сдвинулся вперёд).</p>

<pre><code>func TestShipmentConsumer_IdempotentAndDLQ(t *testing.T) {
    t.Parallel()
    pool := NewTestDB(t)
    dlq := NewInMemoryDLQRecorder()
    proc := NewShipmentProcessor(pool, dlq)

    validMsg := KafkaMessage{
        Topic:     "orders.paid",
        Partition: 2,
        Offset:    1042,
        Key:       []byte("order-77"),
        Value:     []byte("{\"event_id\":\"evt-99\",\"order_id\":\"order-77\",\"amount_cents\":2500}"),
    }

    // 1. Первичная обработка
    require.NoError(t, proc.Process(context.Background(), validMsg))
    require.Equal(t, 1, countShipments(t, pool, "order-77"))

    // 2. Повторная доставка того же события (at-least-once после ребаланса)
    require.NoError(t, proc.Process(context.Background(), validMsg))
    require.Equal(t, 1, countShipments(t, pool, "order-77"), "duplicate shipment created")
    require.Empty(t, dlq.Messages())

    // 3. Poison pill: битый JSON не должен блокировать партицию
    badMsg := KafkaMessage{
        Topic:     "orders.paid",
        Partition: 2,
        Offset:    1043,
        Value:     []byte("{broken-json"),
    }
    require.NoError(t, proc.Process(context.Background(), badMsg))
    require.Len(t, dlq.Messages(), 1)
    require.Equal(t, "decode_error", dlq.Messages()[0].Reason)
}</code></pre>

      <p>Не забудьте четвёртый кейс — <strong>временная ошибка (transient error)</strong>: например, контекст отменён или база временно недоступна. В этом случае сообщение <strong>нельзя</strong> отправлять в DLQ и коммитить offset; <code>Process</code> обязан вернуть ошибку наружу, чтобы консьюмер повторил попытку позже. Разделение постоянных и временных ошибок проверяется отдельным тестом.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Класс ошибки в консьюмере</th>
              <th>Примеры в бою</th>
              <th>Действие Processor</th>
              <th>Что проверяет автотест</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Постоянная (Poison Pill)</strong></td>
              <td>Битый JSON, неизвестная схема, отрицательная сумма, отсутствие обязательного поля</td>
              <td>Записать в DLQ с причиной и вернуть <code>nil</code> (коммит offset)</td>
              <td>В DLQ ровно 1 запись с исходными байтами; ошибка наружу не возвращается.</td>
            </tr>
            <tr>
              <td><strong>Временная (Transient)</strong></td>
              <td>Таймаут PostgreSQL, <code>context.DeadlineExceeded</code>, <code>SQLSTATE 40001</code>, 503 от внешнего API</td>
              <td>Вернуть ошибку наружу (offset не коммитится, идёт ретрай с backoff)</td>
              <td><code>Process</code> вернул ошибку, DLQ пуст, в бизнес-таблице нет частичных записей.</td>
            </tr>
            <tr>
              <td><strong>Повторная доставка (Duplicate)</strong></td>
              <td>Ребалансировка группы, падение пода после коммита в БД до коммита offset</td>
              <td>Дедупликация через <code>processed_events PK</code> и возврат <code>nil</code></td>
              <td>Повторный вызов <code>Process</code> не создаёт вторую сущность и не шлёт второй Outbox.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Прогоняйте пакет консьюмеров командой <code>go test -race -count=1 -shuffle=on ./internal/consumer/...</code>: флаг <code>-race</code> сразу поймает небезопасное переиспользование буферов сообщений или конкурентный доступ к стабу DLQ при параллельных тестах.</p>
    </section>

    <section class="lesson-section">
      <h2 id="transactional-outbox-tests">Тестирование Transactional Outbox и воркера-ретранслятора</h2>
      <p>Паттерн <strong>Transactional Outbox</strong> решает проблему двойной записи (dual write): вместо того чтобы отдельно писать в PostgreSQL и отдельно слать в Kafka (рискуя потерять событие при падении между двумя шагами), сервис вставляет бизнес-сущность и запись в таблицу <code>outbox_events</code> внутри <strong>одной транзакции БД</strong>. Отдельный фоновый воркер (relay) забирает пачки через <code>SELECT ... FROM outbox_events WHERE sent_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED</code>, публикует в брокер и помечает <code>sent_at = NOW()</code>.</p>
      <p>В тестах Outbox проверяют в два шага:</p>
      <ol>
        <li><strong>Атомарность записи:</strong> при успехе usecase в таблице <code>outbox_events</code> появилась ровно одна строка с верным <code>topic</code>, <code>partition_key</code> (чтобы порядок событий по заказу не сломался!) и валидным JSON-пейлоадом. При откате бизнес-транзакции (например, нарушение <code>CHECK</code> или ошибка на втором шаге) в <code>outbox_events</code> — ноль строк.</li>
        <li><strong>Надёжность ретранслятора:</strong> два параллельных воркера relay не отправляют одну строку дважды (благодаря <code>SKIP LOCKED</code>); если брокер вернул ошибку при публикации, поле <code>sent_at</code> остаётся <code>NULL</code>, счётчик <code>attempts</code> растёт, и следующая итерация доставляет событие без потерь.</li>
      </ol>

<pre><code>func TestOutboxRelay_RetriesOnBrokerFailureAndSkipsLocked(t *testing.T) {
    t.Parallel()
    pool := NewTestDB(t)
    seedOutboxEvent(t, pool, "orders.events", "order-88", "{\"status\":\"paid\"}")

    broker := NewFlakyBrokerStub(1) // первая отправка падает, вторая успешна
    relay := NewOutboxRelay(pool, broker)

    // Попытка 1: брокер недоступен — запись остаётся неотправленной
    err := relay.FlushBatch(context.Background(), 10)
    require.Error(t, err)
    require.Equal(t, 1, countUnsentOutbox(t, pool))

    // Попытка 2: брокер ожил — событие доставлено ровно 1 раз
    require.NoError(t, relay.FlushBatch(context.Background(), 10))
    require.Equal(t, 0, countUnsentOutbox(t, pool))
    require.Len(t, broker.Published(), 1)
    require.Equal(t, "order-88", broker.Published()[0].Key)
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="async-wait-and-broker-lab">Лаборатория: выбор стратегии тестирования Kafka и расчёт флейков</h2>
      <p>Поднимать реальный брокер на каждый тест или держать 85% сценариев на быстром <code>Processor.Process</code> + Redpanda на 3 сквозных теста? Покрутите параметры ниже и посмотрите, как выбор подхода и таймаута <code>Eventually</code> влияет на время CI и стабильность.</p>

      <div class="widget-card" id="kafkaLabWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор стратегии тестирования Kafka-сервиса</div>
            <div class="widget-subtitle">Сравните «все тесты через Redpanda» и гибрид «Processor.Process + тонкий Redpanda smoke»</div>
          </div>
          <span class="badge badge-accent">Async &amp; Kafka Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="kafkaPresets">
            <button type="button" class="preset-btn active" data-preset="usecase-only">Только unit на usecase (без транспорта)</button>
            <button type="button" class="preset-btn" data-preset="all-broker">Все 40 кейсов через реальный брокер + sleep</button>
            <button type="button" class="preset-btn" data-preset="hybrid">Гибрид: Processor (36) + Redpanda smoke (4)</button>
            <button type="button" class="preset-btn" data-preset="high-reliability">Платёжный контур (Outbox + DLQ + At-least-once)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Всего сценариев обработки событий</span>
                <span class="calc-field-val" id="kCasesVal">40</span>
              </span>
              <input type="range" id="kCasesInput" min="10" max="80" step="5" value="40" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля тестов через реальный брокер (Redpanda/Kafka)</span>
                <span class="calc-field-val" id="kBrokerPctVal">0%</span>
              </span>
              <input type="range" id="kBrokerPctInput" min="0" max="100" step="10" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Таймаут ожидания асинхронного эффекта</span>
                <span class="calc-field-val" id="kWaitVal">1000 мс</span>
              </span>
              <input type="range" id="kWaitInput" min="200" max="5000" step="200" value="1000" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Задержка ребаланса/доставки в CI</span>
                <span class="calc-field-val" id="kLagVal">600 мс</span>
              </span>
              <input type="range" id="kLagInput" min="100" max="2000" step="100" value="600" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="kTransportToggle" />
              <span>Тестировать с транспортного слоя (<code>[]byte → Processor</code>)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="kEventuallyToggle" />
              <span><code>require.Eventually</code> вместо <code>time.Sleep</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="kResilienceToggle" />
              <span>Покрыты дубль offset, poison pill (DLQ) и Outbox</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время Kafka-сьюта</div>
              <div class="metric-value" id="kTimeVal">1.8 с</div>
              <div class="metric-hint" id="kTimeHint">Очень быстро, но проверьте покрытие</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Защита от аварий очереди</div>
              <div class="metric-value" id="kCatchVal">28%</div>
              <div class="metric-hint" id="kCatchHint">Слепые зоны в сериализации и DLQ</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Шанс прогона без флейка</div>
              <div class="metric-value" id="kGreenVal">100%</div>
              <div class="metric-hint" id="kGreenHint">Нет сетевой задержки брокера</div>
            </div>
          </div>

          <div class="bar-rows" id="kBars"></div>
          <div class="calc-verdict" id="kVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="eventually-vs-sleep">require.Eventually вместо time.Sleep и роль Redpanda</h2>
      <p>В тех 2–4 сквозных тестах, где сообщение действительно проходит через брокер (Testcontainers Redpanda стартует за ~2–3 секунды и совместим с Kafka-протоколом без ZooKeeper/тяжёлого JVM), потребитель работает в фоновой горутине. Как проверить, что строка доехала до PostgreSQL? Никогда не пишите <code>time.Sleep(2 * time.Second)</code>: либо прождёте лишние 1.9 секунды на каждом тесте, либо словите флейк на медленном раннере.</p>
      <p>Используйте <code>require.EventuallyWithT</code> из <code>testify</code>: функция опрашивает условие каждые 25–50 мс и выходит мгновенно, как только запись появилась в БД, но даёт щедрый верхний потолок (например, 5–10 секунд) на случай просадки CI.</p>

<pre><code>require.EventuallyWithT(t, func(c *assert.CollectT) {
    status, err := readOrderStatus(ctx, pool, "order-77")
    require.NoError(c, err)
    assert.Equal(c, "SHIPPED", status)
}, 5*time.Second, 30*time.Millisecond, "order did not transition to SHIPPED in time")</code></pre>

      <div class="widget-card" id="kafkaModesWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три способа тестировать асинхронные пайплайны</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы выбрать верный уровень для каждого сценария</div>
          </div>
          <span class="badge badge-violet">Processor · Redpanda · Anti-pattern</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="proc">1. Processor.Process + Postgres</button>
            <button type="button" class="tab-btn" data-tab="redpanda">2. Testcontainers Redpanda (Smoke)</button>
            <button type="button" class="tab-btn" data-tab="sleep">3. Антипаттерн time.Sleep</button>
          </div>

          <div class="tab-panel active" data-panel="proc">
            <p><strong>Роль:</strong> основной рабочий слой (80–90% всех тест-кейсов). Прямой синхронный вызов <code>Processor.Process(ctx, rawMsg)</code> с реальным декодером, валидацией, дедупликацией, PostgreSQL и стабом DLQ.</p>
            <p><strong>Выигрыш:</strong> 100% детерминизм, ноль ребалансов, время на кейс ~25 мс, идеальная работа с <code>t.Parallel()</code> и удобная проверка всех граничных ошибок JSON/Protobuf.</p>
          </div>

          <div class="tab-panel" data-panel="redpanda">
            <p><strong>Роль:</strong> 2–4 сквозных smoke-теста на сервис. Проверяют реальную конфигурацию клиента (<code>franz-go</code> / <code>sarama</code> / <code>segmentio/kafka-go</code>): подключение к брокеру, создание consumer group, реальный коммит оффсетов, сжатие (snappy/lz4) и отправку Outbox Relay в реальный топик.</p>
            <p><strong>Правило изоляции:</strong> каждый тест использует уникальное имя топика и <code>group_id</code> (например, <code>orders-&lt;uuid&gt;</code>) и ждёт результат через <code>require.EventuallyWithT</code>.</p>
          </div>

          <div class="tab-panel" data-panel="sleep">
            <p><strong>Почему ломает CI:</strong> <code>produce(msg); time.Sleep(500 * time.Millisecond); assertDB()</code> не видит, завершился ли уже ребаланс группы в брокере. При пике нагрузки на раннере задержка доходит до 1.2 с — тест падает, разработчик поднимает паузу до 3 секунд, и через полгода пакет из 30 тестов идёт полторы минуты впустую.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-kafka-traps">Четыре ловушки ИИ в тестах Kafka и очередей</h2>
      <p>При генерации тестов на асинхронный код агенты регулярно допускают четыре промаха, которые выстреливают при первом же ребалансе или битом событии в проде.</p>

      <div class="accordion-list" id="kafkaTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Тест собирает Go-структуру вручную в обход JSON/Protobuf-декодера</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Вызывая напрямую внутренний <code>usecase</code>, тест не проверяет имена полей JSON, маппинг enum, опциональные поля и обязательные заголовки Kafka. Всегда подавайте сырые байты <code>[]byte</code> на вход <code>Processor.Process</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Общий топик и фиксированный group_id в параллельных тестах</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Два параллельных теста пишут в один топик <code>orders</code> с одной <code>group_id</code> — брокер распределяет сообщения между двумя тестами, и каждый тест «ворует» чужие события. Генерируйте уникальные имена топиков и групп на каждый тест.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Не проверено, что Outbox-событие НЕ создаётся при откате транзакции</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если разработчик случайно передал в <code>outboxRepo.Insert</code> корневой <code>pool</code> вместо текущей транзакции <code>tx</code>, то при ошибке на шаге 2 бизнес-изменение откатится, а фантомное событие «Заказ оплачен» улетит в Kafka! Проверяйте откат отдельным тестом.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Одинаковая реакция на битый JSON и временное падение БД</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Либо всё улетает в DLQ (и при минутном рестарте Postgres вы теряете тысячи валидных событий), либо всё бесконечно ретраится (и один битый JSON кладёт консьюмер навсегда). В тесте обязательны оба контрастных кейса.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как строить надёжные и быстрые функциональные тесты для Kafka и Outbox.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: три удара по вашему Kafka-консьюмеру</div>
        <p>Откройте любой Kafka-консьюмер в своём Go-сервисе. Проверьте, можно ли вызвать его обработку с сырого сообщения (<code>[]byte</code> + headers) без поднятия брокера. Добавьте или проверьте три сценария против реального PostgreSQL: повторная подача того же <code>event_id</code>, битый JSON (проверка DLQ + отсутствие ошибки наверх) и отменённый контекст БД (проверка, что ошибка уходит на ретрай, а не в DLQ). Результаты запишите в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Confluent — «Testing Apache Kafka Applications»</strong> — разбор слоёв тестирования: от синхронных процессоров без брокера до интеграции с реальным брокером.</li>
        <li><strong>Testcontainers Go — Redpanda &amp; Kafka Modules</strong> — документация по быстрому запуску Kafka-совместимого брокера в Go-тестах.</li>
        <li><strong>Chris Richardson — «Pattern: Transactional Outbox» (microservices.io)</strong> — каноническое описание атомарной публикации событий через таблицу Outbox и ретранслятор.</li>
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

    /* 1. Interactive Kafka Flow Diagram */
    const kafkaNodes = {
      raw: {
        title: '1. Сырое сообщение Kafka ([]byte + headers + key)',
        badge: 'Вход с транспортного слоя',
        desc: 'Тест формирует сообщение так, как его реально присылает брокер: сырой JSON/Protobuf, ключ партиционирования, заголовки (trace-id, event-type) и номер offset.',
        leftLabel: 'Что ловит этот вход',
        leftVal: 'Опечатки в именах полей, неверные форматы дат, отсутствующие обязательные заголовки и неожиданные null.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не пропускайте транспорт вызовом usecase(domain.Struct{}) — иначе весь слой контракта останется не проверен.'
      },
      decode: {
        title: '2. Декодер и валидация схемы (JSON / Protobuf)',
        badge: 'Граница контракта',
        desc: 'Превращает байты в строго типизированную DTO-структуру, проверяет версию схемы и валидность обязательных полей до запуска бизнес-логики.',
        leftLabel: 'Негативные кейсы',
        leftVal: 'Битый синтаксис JSON, неизвестная версия схемы, отрицательная сумма, пустой order_id.',
        rightLabel: 'Классификация ошибки',
        rightVal: 'Ошибка декодирования постоянная (permanent) — ретраить её через секунду бессмысленно.'
      },
      dlq: {
        title: '3. Маршрутизация: Retry vs DLQ (Poison Pill)',
        badge: 'Защита от остановки партиции',
        desc: 'Постоянные ошибки (битый payload, невалидный формат) пишутся в Dead Letter Queue с причиной и исходными байтами, после чего Processor возвращает nil для коммита offset.',
        leftLabel: 'Временная ошибка (БД лежит)',
        leftVal: 'Processor возвращает ошибку наружу, DLQ остаётся пуст, offset не коммитится — сообщение переиграется после восстановления.',
        rightLabel: 'Постоянная ошибка (Poison Pill)',
        rightVal: 'Запись уходит в DLQ (1 штука), offset сдвигается вперёд, следующие сообщения партиции не блокируются.'
      },
      dedup: {
        title: '4. Дедупликация и Usecase (At-Least-Once)',
        badge: 'processed_events PK',
        desc: 'Внутри одной транзакции БД сначала делается INSERT INTO processed_events (event_id) ON CONFLICT DO NOTHING. Если строка уже была — бизнес-эффект пропускается.',
        leftLabel: 'Обязательный тест',
        leftVal: 'Вызвать Processor.Process дважды с одним и тем же сообщением и проверить, что в БД ровно 1 бизнес-эффект.',
        rightLabel: 'Почему в одной транзакции',
        rightVal: 'Иначе падение между записью processed_events и обновлением заказа навсегда потеряет событие.'
      },
      outbox: {
        title: '5. Запись в Transactional Outbox',
        badge: 'Атомарно с бизнес-данными',
        desc: 'Исходящее событие сохраняется в таблицу outbox_events в той же транзакции tx, что и обновление заказа.',
        leftLabel: 'Что проверять в тесте',
        leftVal: 'Корректность topic, partition_key (для сохранения порядка), payload и отсутствие строки при откате транзакции.',
        rightLabel: 'Частый баг',
        rightVal: 'Передача пула вместо tx в OutboxRepo — при откате бизнеса фантомное событие всё равно уходит в Kafka.'
      },
      relay: {
        title: '6. Outbox Relay (SKIP LOCKED) и публикация',
        badge: 'Доставка без потерь',
        desc: 'Воркер читает неотправленные строки через FOR UPDATE SKIP LOCKED, публикует их в брокер и выставляет sent_at.',
        leftLabel: 'Тест отказа брокера',
        leftVal: 'При ошибке публикации sent_at остаётся NULL, а при следующем прогоне сообщение доставляется ровно один раз.',
        rightLabel: 'Параллельные ретрансляторы',
        rightVal: 'Два экземпляра Relay на одной БД не должны публиковать одну строку одновременно.'
      }
    };

    const inspectorEl = rootEl.querySelector('#kafkaFlowInspector');
    const svgNodes = rootEl.querySelectorAll('#kafkaFlowWidget .svg-node');

    function selectNode(key) {
      const d = kafkaNodes[key] || kafkaNodes.raw;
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
    selectNode('raw');

    /* 2. Kafka Strategy Simulator */
    const kPresets = {
      'usecase-only': { cases: 40, brokerPct: 0, wait: 1000, lag: 600, transport: false, eventually: false, resilience: false },
      'all-broker': { cases: 40, brokerPct: 100, wait: 1000, lag: 800, transport: true, eventually: false, resilience: true },
      hybrid: { cases: 40, brokerPct: 10, wait: 4000, lag: 600, transport: true, eventually: true, resilience: true },
      'high-reliability': { cases: 60, brokerPct: 10, wait: 5000, lag: 700, transport: true, eventually: true, resilience: true }
    };

    const casesInput = rootEl.querySelector('#kCasesInput');
    const brokerPctInput = rootEl.querySelector('#kBrokerPctInput');
    const waitInput = rootEl.querySelector('#kWaitInput');
    const lagInput = rootEl.querySelector('#kLagInput');
    const transportToggle = rootEl.querySelector('#kTransportToggle');
    const eventuallyToggle = rootEl.querySelector('#kEventuallyToggle');
    const resilienceToggle = rootEl.querySelector('#kResilienceToggle');

    const casesVal = rootEl.querySelector('#kCasesVal');
    const brokerPctVal = rootEl.querySelector('#kBrokerPctVal');
    const waitVal = rootEl.querySelector('#kWaitVal');
    const lagVal = rootEl.querySelector('#kLagVal');

    const timeVal = rootEl.querySelector('#kTimeVal');
    const timeHint = rootEl.querySelector('#kTimeHint');
    const catchVal = rootEl.querySelector('#kCatchVal');
    const catchHint = rootEl.querySelector('#kCatchHint');
    const greenVal = rootEl.querySelector('#kGreenVal');
    const greenHint = rootEl.querySelector('#kGreenHint');
    const barsEl = rootEl.querySelector('#kBars');
    const verdictEl = rootEl.querySelector('#kVerdict');
    const presetBtns = rootEl.querySelectorAll('#kafkaPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateKafkaLab() {
      const total = Number(casesInput.value);
      const brokerPct = Number(brokerPctInput.value);
      const waitMs = Number(waitInput.value);
      const lagMs = Number(lagInput.value);
      const hasTransport = transportToggle.checked;
      const hasEventually = eventuallyToggle.checked;
      const hasResilience = resilienceToggle.checked;

      const brokerCases = Math.round((total * brokerPct) / 100);
      const procCases = total - brokerCases;

      casesVal.textContent = `${total} ${pluralRu(total, ['сценарий', 'сценария', 'сценариев'])}`;
      brokerPctVal.textContent = `${brokerPct}% (${brokerCases} ${pluralRu(brokerCases, ['тест', 'теста', 'тестов'])})`;
      waitVal.textContent = `${waitMs} мс`;
      lagVal.textContent = `${lagMs} мс`;

      // Timing calculation (in seconds)
      const pgStartup = 2.0;
      const brokerStartup = brokerCases > 0 ? 2.8 : 0;
      const procTime = (procCases * 0.03) / 4; // parallel with Template DB
      const perBrokerCaseSec = hasEventually
        ? (lagMs * 0.65 + 120) / 1000
        : (waitMs + 150) / 1000;
      const brokerTime = (brokerCases * perBrokerCaseSec) / 2;
      const totalSec = pgStartup + brokerStartup + procTime + brokerTime;

      // Flake-free probability for broker cases
      let greenProb = 100;
      if (brokerCases > 0) {
        const ratio = waitMs / Math.max(100, lagMs);
        let perCaseFlake = 0;
        if (hasEventually) {
          perCaseFlake = ratio >= 4 ? 0.002 : ratio >= 2.5 ? 0.01 : ratio >= 1.5 ? 0.04 : 0.14;
        } else {
          perCaseFlake = ratio >= 3.5 ? 0.01 : ratio >= 2 ? 0.035 : ratio >= 1.2 ? 0.09 : 0.25;
        }
        greenProb = clamp(Math.round(Math.pow(1 - perCaseFlake, brokerCases) * 100), 1, 100);
      }

      // Protection against queue production failures
      let catchScore = 24;
      if (hasTransport) catchScore += 28;
      if (hasResilience) catchScore += 28;
      if (brokerCases >= 2) catchScore += 14;
      else if (brokerCases === 1) catchScore += 8;
      catchScore = clamp(catchScore, 15, 96);

      const speedScore = clamp(Math.round(100 - totalSec * 2.1), 8, 98);

      timeVal.textContent = `${totalSec.toFixed(1)} с`;
      timeHint.textContent =
        totalSec <= 10
          ? 'Отличный быстрый цикл для PR'
          : totalSec <= 25
          ? 'Умеренное время, но можно облегчить'
          : 'Тяжёлый прогон из-за избытка брокерных тестов';

      catchVal.textContent = `${catchScore}%`;
      catchHint.textContent =
        catchScore >= 85
          ? 'Закрыты декодер, DLQ, дубли и клиент брокера'
          : catchScore >= 60
          ? 'Хорошая база, но остались слепые зоны'
          : 'Высокий риск падения консьюмера в проде';

      greenVal.textContent = `${greenProb}%`;
      greenHint.textContent =
        greenProb >= 92
          ? 'Высокая стабильность асинхронных проверок'
          : greenProb >= 65
          ? 'Риск редких таймаутов на загруженном CI'
          : 'Хронические флейки по таймауту ожидания';

      const rows = [
        { label: 'Защита от аварий Kafka', val: catchScore, note: `${catchScore}/100` },
        { label: 'Стабильность без флейка', val: greenProb, note: `${greenProb}%` },
        { label: 'Скорость в CI', val: speedScore, note: `${totalSec.toFixed(1)} с` }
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

      if (!hasTransport) {
        verdictEl.innerHTML = `<strong>Слепая зона на входе:</strong> без тестирования с транспортного слоя (<code>[]byte → Processor</code>) защита всего ${catchScore}%. Сломанный JSON, опечатка в поле или забытый заголовок пролетят мимо тестов.`;
      } else if (brokerCases > 10 && !hasEventually) {
        verdictEl.innerHTML = `<strong>Тяжёлый и флейковый контур:</strong> ${brokerCases} ${pluralRu(brokerCases, ['тест', 'теста', 'тестов'])} через брокер с <code>time.Sleep</code> дают лишь ${greenProb}% стабильности за ${totalSec.toFixed(1)} с. Спустите бизнес-кейсы на <code>Processor.Process</code>, а в 2–4 брокерных smoke-тестах ставьте <code>require.Eventually</code> с запасом.`;
      } else if (catchScore >= 85 && greenProb >= 90 && totalSec <= 15) {
        verdictEl.innerHTML = `<strong>Оптимальный гибрид:</strong> ${procCases} ${pluralRu(procCases, ['быстрый тест', 'быстрых теста', 'быстрых тестов'])} на <code>Processor.Process</code> + ${brokerCases} ${pluralRu(brokerCases, ['smoke-тест', 'smoke-теста', 'smoke-тестов'])} через Redpanda дают ${catchScore}% защиты и ${greenProb}% стабильности за <strong>${totalSec.toFixed(1)} с</strong>.`;
      } else {
        verdictEl.innerHTML = `<strong>Есть что усилить:</strong> защита ${catchScore}%, время ${totalSec.toFixed(1)} с. ${!hasResilience ? 'Добавьте кейсы на повторный offset, poison pill (DLQ) и откат Outbox.' : brokerCases === 0 ? 'Добавьте 2–3 smoke-теста через Redpanda для проверки реального клиента Kafka.' : 'Увеличьте верхний таймаут require.Eventually, чтобы с запасом перекрыть лаг CI.'}`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [casesInput, brokerPctInput, waitInput, lagInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateKafkaLab();
      });
    });
    [transportToggle, eventuallyToggle, resilienceToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateKafkaLab();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = kPresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        casesInput.value = p.cases;
        brokerPctInput.value = p.brokerPct;
        waitInput.value = p.wait;
        lagInput.value = p.lag;
        transportToggle.checked = p.transport;
        eventuallyToggle.checked = p.eventually;
        resilienceToggle.checked = p.resilience;
        updateKafkaLab();
      });
    });
    updateKafkaLab();

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#kafkaModesWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#kafkaModesWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Accordion */
    rootEl.querySelectorAll('#kafkaTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Почему функциональный тест Kafka-консьюмера рекомендуют запускать с <code>Processor.Process(ctx, rawKafkaMsg)</code>, а не с прямого вызова <code>usecase.Handle(ctx, domainEvent)</code>?',
        options: [
          'Потому что usecase нельзя тестировать с реальной базой данных.',
          'Потому что тест через транспорт проверяет декодирование байтов, заголовки, валидацию схемы и маршрутизацию ошибок в DLQ — главные точки отказа консьюмера.',
          'Потому что Processor.Process работает без контекста.',
          'Потому что Go запрещает импортировать пакет usecase в тестах.'
        ],
        answer: 1,
        explanation: 'Прямой вызов usecase оставляет нетронутыми сериализацию, маппинг DTO и разделение retryable/DLQ ошибок.'
      },
      {
        q: '2. В топик попало сообщение с синтаксически битым JSON (poison pill). Какое поведение <code>Processor.Process</code> должен подтвердить тест?',
        options: [
          'Сырое сообщение и причина ошибки записаны в DLQ, а Process вернул nil, чтобы консьюмер закоммитил offset и пошёл дальше.',
          'Process вернул ошибку, не записав в DLQ, чтобы партиция бесконечно повторяла чтение этого offset.',
          'Консьюмер вызвал panic() для немедленного перезапуска пода.',
          'Сообщение молча проигнорировано без записи в DLQ и без метрики.'
        ],
        answer: 0,
        explanation: 'Постоянную ошибку бесполезно ретраить. Её сохраняют в DLQ для разбора и сдвигают offset, чтобы не остановить всю партицию.'
      },
      {
        q: '3. Во время обработки валидного события PostgreSQL кратковременно вернул ошибку сети (transient error). Как обязан повести себя консьюмер?',
        options: [
          'Сразу отправить сообщение в DLQ и закоммитить offset.',
          'Удалить топик и пересоздать consumer group.',
          'Вернуть ошибку наружу без отправки в DLQ и без коммита offset, чтобы сообщение переигралось после восстановления БД.',
          'Вернуть nil и залогировать предупреждение.'
        ],
        answer: 2,
        explanation: 'Временный сбой инфраструктуры не делает сообщение битым. Отправка в DLQ при сбое БД приведёт к массовой потере валидных событий.'
      },
      {
        q: '4. Как проверить в тесте, что паттерн Transactional Outbox действительно защищает от фантомной публикации событий при ошибке бизнес-транзакции?',
        options: [
          'Проверить только успешный кейс создания заказа.',
          'Проверить, что в SQL-запросе Outbox есть слово INSERT.',
          'Остановить контейнер Redpanda перед тестом.',
          'Спровоцировать ошибку внутри транзакции после вставки в outbox_events (или на втором шаге TX) и убедиться, что в таблице outbox_events осталось 0 записей.'
        ],
        answer: 3,
        explanation: 'Если outbox случайно записался через корневой pool вместо tx, при откате бизнеса строка останется в outbox_events и улетит в Kafka — этот тест сразу поймает баг.'
      },
      {
        q: '5. Зачем в сквозном тесте с Testcontainers Redpanda заменять <code>time.Sleep(1 * time.Second)</code> на <code>require.EventuallyWithT</code>?',
        options: [
          'require.EventuallyWithT завершается сразу, как только эффект появился в БД, но терпит редкие торможения CI до верхнего таймаута — тесты и быстрее, и стабильнее.',
          'require.EventuallyWithT отключает асинхронность внутри Redpanda.',
          'time.Sleep не компилируется в Go 1.25.',
          'require.EventuallyWithT автоматически чистит топик после теста.'
        ],
        answer: 0,
        explanation: 'Опрос с коротким интервалом (25–50 мс) и большим потолком (5 с) убирает лишнее ожидание на быстрых машинах и защищает от флейков на загруженном CI.'
      },
      {
        q: '6. Два параллельных smoke-теста запускаются против одного контейнера Redpanda и падают через раз, теряя сообщения друг друга. В чём наиболее вероятная причина?',
        options: [
          'Redpanda не поддерживает более одного топика.',
          'Нельзя использовать pgxpool рядом с Redpanda.',
          'Оба теста используют одинаковое имя топика и один и тот же consumer group_id, перехватывая чужие сообщения.',
          'Флаг -race несовместим с Kafka-клиентами.'
        ],
        answer: 2,
        explanation: 'Уникальные имена топиков и consumer group на каждый тест полностью изолируют параллельные прогоны внутри одного контейнера брокера.'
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
