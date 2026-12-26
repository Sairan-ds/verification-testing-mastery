window.QA_LESSONS['32-observability-as-verification'] = {
  lead: 'Релиз прошёл CI, уехал в продакшен и не выдал ни одной 500-й ошибки — но кнопка «Оплатить» перестала отправлять форму из-за тихого 422, и выручка упала на 40%. Разбираем, как проектировать наблюдаемость как финальный тест фичи, связывать метрики с логами и трейсами OpenTelemetry, считать скорость сжигания SLO и проходить протокол первых 15 минут после выкатки.',
  html: `
    <section class="lesson-section">
      <h2 id="green-ci-not-done">Зелёный CI не завершает верификацию: технические и бизнес-сигналы</h2>
      <p>Типичная картина после релиза без наблюдаемости: все 120 тестов в GitLab зелёные, поды Kubernetes в статусе <code>Running</code>, график HTTP 5xx лежит на нуле. Через три часа звонит менеджер продукта: заказы в мобильном приложении перестали оформляться. Оказалось, новый валидатор на бэкенде начал требовать необязательное ранее поле и вежливо отвечал <code>400 Bad Request</code>, что технический мониторинг посчитал «клиентской ошибкой».</p>
      <p>Поэтому инженер, закрывающий задачу без отдельного QA, проектирует наблюдаемость ещё на этапе постановки, а не после первого инцидента. Для полноценной пост-релизной верификации нужны два взаимодополняющих класса сигналов:</p>
      <ul>
        <li><strong>Технические метрики (RED и USE):</strong> для каждого сервиса — <em>Rate</em> (поток запросов), <em>Errors</em> (доля 5xx и аномальный скачок 4xx), <em>Duration</em> (гистограмма p50/p95/p99); для ресурсов вроде БД и пулов — <em>Utilization</em>, <em>Saturation</em>, <em>Errors</em>.</li>
        <li><strong>Бизнес-метрики результата:</strong> число успешно созданных заказов, подтверждённых платежей, отправленных событий в Kafka, успешных применений промокода. Если 5xx равны нулю, но <code>orders_created_total</code> рухнул вдвое — релиз сломан, и его нужно откатывать немедленно.</li>
      </ul>

      <div class="callout callout-note">
        <div class="callout-title">Правило «симптомы вместо причин» из Google SRE Workbook</div>
        <p>Будите дежурного (page-алерт) только на симптомы, которые уже бьют по пользователю или стремительно сжигают Error Budget (рост ошибок, пробитие p99 SLO, падение бизнес-воронки). Высокий CPU или 80% диска — это причина, а не симптом: такие сигналы идут в тикет или на дашборд диагностики, иначе команда быстро получит усталость от ложных тревог (alert fatigue).</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Тихий продакшен-сбой</th>
              <th>Что показал CI и 5xx</th>
              <th>Какой сигнал ловит в первые 15 мин</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Сломана валидация поля старого клиента</strong></td>
              <td class="mono">CI зелёный · 5xx = 0%</td>
              <td>Скачок <code>400/422</code> по маршруту и провал <code>orders_created_total</code>.</td>
            </tr>
            <tr>
              <td><strong>Запрос N+1 в новом хендлере каталога</strong></td>
              <td class="mono">Тесты на 5 строках ок · 5xx = 0%</td>
              <td>Рост <code>p99</code> на новом <code>git_sha</code> + Exemplar → дерево спанов SQL.</td>
            </tr>
            <tr>
              <td><strong>Консьюмер Kafka уходит в цикл ретраев</strong></td>
              <td class="mono">HTTP-ручки в норме · 5xx = 0%</td>
              <td>Рост <code>consumer_lag</code>, счётчика <code>retries_total</code> и очереди DLQ.</td>
            </tr>
            <tr>
              <td><strong>Утечка горутин при отмене контекста</strong></td>
              <td class="mono">Первые 5 мин тихо · 5xx = 0%</td>
              <td>Монотонный наклон <code>go_goroutines</code> и <code>heap_inuse</code> на новых подах.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="telemetry-correlation">Анатомия пост-релизной диагностики: связь метрик, логов и трейсов</h2>
      <p>Три столпа наблюдаемости бесполезны поодиночке. Метрика показывает <em>что</em> сломалось за секунду, распределённый трейс — <em>где именно</em> в цепочке сервисов потерялось время или возник сбой, а структурный лог — <em>почему</em> конкретный запрос пошёл в ветку ошибки. Склеивает их общий идентификатор <code>trace_id</code> (и клиентский <code>x-request-id</code>). Кликните по элементам схемы ниже, чтобы увидеть роль каждого звена.</p>

      <div class="widget-card" id="obsPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Контур пост-релизной верификации через телеметрию</div>
            <div class="widget-subtitle">Выберите узел кликом или клавишей Enter, чтобы увидеть формат данных и связку с соседними слоями</div>
          </div>
          <span class="badge badge-cobalt">Metrics → Traces → Logs → SLO</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 244" role="img" aria-label="Связь входящего запроса, RED и бизнес-метрик, OpenTelemetry трейсов, структурных логов и SLO Burn Rate алертов">
              <defs>
                <marker id="qa32Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="216" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ЕДИНЫЙ TRACE_ID ОТ INGRESS ДО БАЗЫ ДАННЫХ И ПОСТ-РЕЛИЗНОГО ГЕЙТА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="168" y1="128" x2="206" y2="80" marker-end="url(#qa32Arrow)" />
                <line class="svg-arrow" x1="168" y1="128" x2="206" y2="178" marker-end="url(#qa32Arrow)" />
                <line class="svg-arrow" x1="382" y1="80" x2="418" y2="80" marker-end="url(#qa32Arrow)" />
                <line class="svg-arrow" x1="382" y1="178" x2="418" y2="178" marker-end="url(#qa32Arrow)" />
                <line class="svg-arrow" x1="582" y1="80" x2="616" y2="122" marker-end="url(#qa32Arrow)" />
                <line class="svg-arrow" x1="582" y1="178" x2="616" y2="136" marker-end="url(#qa32Arrow)" />
              </g>

              <g class="svg-node active" data-node="request" tabindex="0">
                <rect x="26" y="94" width="142" height="70" rx="10" />
                <text class="node-label" x="97" y="123" text-anchor="middle">Запрос + Context</text>
                <text class="node-sub" x="97" y="142" text-anchor="middle">traceparent · req_id</text>
              </g>

              <g class="svg-node" data-node="metrics" tabindex="0">
                <rect x="208" y="48" width="174" height="66" rx="10" />
                <text class="node-label" x="295" y="76" text-anchor="middle">RED + Бизнес-метрики</text>
                <text class="node-sub" x="295" y="95" text-anchor="middle">Prometheus · Exemplars</text>
              </g>

              <g class="svg-node" data-node="traces" tabindex="0">
                <rect x="420" y="48" width="162" height="66" rx="10" />
                <text class="node-label" x="501" y="76" text-anchor="middle">Трейсы OTel</text>
                <text class="node-sub" x="501" y="95" text-anchor="middle">tail-sampling · spans</text>
              </g>

              <g class="svg-node" data-node="logs" tabindex="0">
                <rect x="208" y="146" width="174" height="66" rx="10" />
                <text class="node-label" x="295" y="174" text-anchor="middle">Структурные логи</text>
                <text class="node-sub" x="295" y="193" text-anchor="middle">slog JSON · trace_id</text>
              </g>

              <g class="svg-node" data-node="profiles" tabindex="0">
                <rect x="420" y="146" width="162" height="66" rx="10" />
                <text class="node-label" x="501" y="174" text-anchor="middle">Release Markers</text>
                <text class="node-sub" x="501" y="193" text-anchor="middle">version · git_sha</text>
              </g>

              <g class="svg-node" data-node="slo" tabindex="0">
                <rect x="618" y="94" width="134" height="70" rx="10" />
                <text class="node-label" x="685" y="123" text-anchor="middle">SLO Burn Gate</text>
                <text class="node-sub" x="685" y="142" text-anchor="middle">Go / Rollback</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="obsPipelineInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="otel-promql-code">Инструментация на Go и PromQL-запросы для проверки релиза</h2>
      <p>Чтобы не гадать после выкатки, добавляйте телеметрию в том же PR, где пишется фича. Ниже показан минимальный, но боевой паттерн для Go: span OpenTelemetry с низкокардинальными бизнес-атрибутами, структурный лог через <code>log/slog</code> с привязанным <code>trace_id</code> и счётчик бизнес-результата Prometheus (без <code>user_id</code> или <code>order_id</code> в лейблах!).</p>

      <pre><code>func (s *CheckoutService) ApplyPromo(ctx context.Context, cmd ApplyPromoCmd) (Discount, error) {
    ctx, span := s.tracer.Start(ctx, "CheckoutService.ApplyPromo",
        trace.WithAttributes(
            attribute.String("promo.tier", cmd.Tier), // низкая кардинальность
            attribute.String("currency", cmd.Currency),
        ),
    )
    defer span.End()

    traceID := span.SpanContext().TraceID().String()
    discount, err := s.repo.ApplyAtomic(ctx, cmd)
    if err != nil {
        reason := classifyPromoErr(err) // "expired" | "limit_reached" | "db_error"
        promoOutcomesTotal.WithLabelValues(reason).Inc()
        span.RecordError(err)
        span.SetStatus(codes.Error, reason)

        s.logger.WarnContext(ctx, "promo apply rejected",
            "trace_id", traceID,
            "reason", reason,
            "order_id", cmd.OrderID, // в логах и спанах высокая кардинальность допустима
            "err", err,
        )
        return Discount{}, err
    }

    promoOutcomesTotal.WithLabelValues("applied").Inc()
    span.SetAttributes(attribute.Int64("discount.cents", discount.Cents))
    return discount, nil
}</code></pre>

      <p>К этому коду сразу прикладываются три PromQL-запроса на релизный дашборд: p99 по гистограмме, многооконный алерт на сжигание SLO (<strong>Multi-Window Multi-Burn-Rate</strong> из Google SRE Workbook) и детектор просадки бизнес-метрики:</p>

      <pre><code># 1. p99 задержки ручки оформления заказа за 5 минут
histogram_quantile(0.99,
  sum by (le) (rate(http_request_duration_seconds_bucket{route="/api/v1/orders"}[5m]))
)

# 2. Быстрый page-алерт (14.4x burn rate: сожжёт 2% месячного бюджета за 1 час)
# Требует нарушения одновременно в коротком (5m) и длинном (1h) окне — отсекает краткие всплески
(
  sum(rate(http_requests_total{app="checkout",status=~"5.."}[1h]))
  / clamp_min(sum(rate(http_requests_total{app="checkout"}[1h])), 1)
  &gt; (14.4 * 0.001)
)
and
(
  sum(rate(http_requests_total{app="checkout",status=~"5.."}[5m]))
  / clamp_min(sum(rate(http_requests_total{app="checkout"}[5m])), 1)
  &gt; (14.4 * 0.001)
)

# 3. Бизнес-сигнал: резкий рост отказов применения промокодов (при нулевых 5xx!)
sum(rate(promo_outcomes_total{reason!="applied"}[10m]))
/ clamp_min(sum(rate(promo_outcomes_total[10m])), 1) &gt; 0.35</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="slo-burn-lab">Лаборатория: калькулятор Error Budget и скорости сжигания SLO</h2>
      <p>Статический порог «алерт при error rate &gt; 1%» не учитывает цели сервиса: для SLO 99.9% уровень ошибок 1% сжигает бюджет в 10 раз быстрее нормы (burn rate 10×) и исчерпает весь месячный запас за 3 дня, а для 99.95% — за 36 часов. Поиграйте с целевым SLO, уровнем ошибок и длительностью сбоя, чтобы увидеть, когда нужен немедленный page-алерт, а когда — спокойный тикет на завтра.</p>

      <div class="widget-card" id="sloBurnWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор Error Budget и Multi-Window Burn Rate</div>
            <div class="widget-subtitle">Сколько минут бюджета даёт SLO за 30 дней и как быстро его сжигает релизный сбой</div>
          </div>
          <span class="badge badge-accent">SLO Burn Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="sloPresets">
            <button type="button" class="preset-btn active" data-preset="minor-glitch">Мелкий всплеск (тикет)</button>
            <button type="button" class="preset-btn" data-preset="fast-burn">Быстрое выгорание (Page!)</button>
            <button type="button" class="preset-btn" data-preset="slow-leak">Тихая утечка 0.3% на 99.9%</button>
            <button type="button" class="preset-btn" data-preset="tier0-outage">Tier-0 (99.95%) при 5% ошибок</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Целевой SLO доступности (30 дней)</span>
                <span class="calc-field-val" id="sSloVal">99.9%</span>
              </span>
              <input type="range" id="sSloInput" min="0" max="3" step="1" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Текущая доля ошибок после релиза</span>
                <span class="calc-field-val" id="sErrVal">0.5%</span>
              </span>
              <input type="range" id="sErrInput" min="1" max="100" step="1" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Длительность сбоя до реакции</span>
                <span class="calc-field-val" id="sDurVal">15 минут</span>
              </span>
              <input type="range" id="sDurInput" min="5" max="120" step="5" value="15" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля критичного бизнес-трафика под ударом</span>
                <span class="calc-field-val" id="sBizVal">100%</span>
              </span>
              <input type="range" id="sBizInput" min="10" max="100" step="10" value="100" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="multiWinToggle" checked />
              <span>Multi-Window Burn Rate алерт (5m + 1h / 30m + 6h)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="bizMetricToggle" checked />
              <span>На дашборде выведена бизнес-метрика конверсии</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Месячный Error Budget</div>
              <div class="metric-value" id="sBudgetVal">43.2 мин</div>
              <div class="metric-hint" id="sBudgetHint">Допустимые 0.1% отказов за 30 дней</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Скорость сжигания (Burn Rate)</div>
              <div class="metric-value" id="sBurnVal">5.0×</div>
              <div class="metric-hint" id="sBurnHint">Бюджет сгорит за 6.0 дней</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Съедено бюджета за инцидент</div>
              <div class="metric-value" id="sConsumedVal">0.2%</div>
              <div class="metric-hint" id="sConsumedHint">Умеренная трата запаса</div>
            </div>
          </div>

          <div class="bar-rows" id="sloBars"></div>
          <div class="calc-verdict" id="sloVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="first-15-minutes">Протокол первых 15 минут после деплоя</h2>
      <p>Самая дешёвая привычка Staff-инженера: после выкатки не закрывать вкладку деплоя и не уходить сразу на обед, а провести 15 минут по чёткому чек-листу. Переключите три фазы ниже, чтобы увидеть конкретные проверки по минутам.</p>

      <div class="widget-card" id="postDeployTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">15-минутное окно верификации релиза в продакшене</div>
            <div class="widget-subtitle">От запуска подов и RED-метрик до бизнес-воронки и хвостов трейсов</div>
          </div>
          <span class="badge badge-violet">Post-Deploy Protocol</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="m0-3">0–3 мин: Поды и RED</button>
            <button type="button" class="tab-btn" data-tab="m3-10">3–10 мин: Бизнес и очереди</button>
            <button type="button" class="tab-btn" data-tab="m10-15">10–15 мин: Трейсы и Go/No-Go</button>
          </div>

          <div class="tab-panel active" data-panel="m0-3">
            <p><strong>Цель:</strong> убедиться, что новая версия поднялась чисто и не сломала базовый контракт транспорта.</p>
            <ul>
              <li>События Kubernetes: нет <code>CrashLoopBackOff</code>, рестартов по OOMKill и падений readiness-проб.</li>
              <li>График HTTP/gRPC ошибок с разбивкой по статусам: проверяйте не только <code>5xx</code>, но и всплеск <code>400/401/403/422</code> (признак сломанной валидации или авторизации).</li>
              <li>Первые логи нового пода по фильтру <code>level=ERROR</code> и <code>version=new_sha</code>: нет ли новых шаблонов ошибок, которых не было до релиза.</li>
            </ul>
          </div>

          <div class="tab-panel" data-panel="m3-10">
            <p><strong>Цель:</strong> поймать «тихие» логические и асинхронные поломки, которые не дают 5xx.</p>
            <ul>
              <li>Главная бизнес-метрика фичи (успешные заказы, оплаты, применения новой кнопки): сравните с линией за вчерашний день в это же время.</li>
              <li>Асинхронный контур: consumer lag Kafka, размер DLQ, время обработки таблицы Outbox и число фоновых ретраев (если ретраи выросли в 5 раз — система работает на пределе).</li>
              <li>Ресурсы БД: активные подключения, число долгих запросов и отсутствие новых блокировок после применённой миграции.</li>
            </ul>
          </div>

          <div class="tab-panel" data-panel="m10-15">
            <p><strong>Цель:</strong> проверить медленный хвост и зафиксировать завершение релиза.</p>
            <ul>
              <li>Откройте 3–5 самых медленных трейсов (p99) новой версии в Jaeger/Tempo: не появился ли лишний SQL-запрос в цикле (N+1) или неожиданный повторный сетевой вызов.</li>
              <li>Проверьте наклон графика памяти и числа горутин на новых подах за первые 15 минут.</li>
              <li>Решение <strong>Go / Rollback</strong>: если любой критический сигнал отклонился и причина не очевидна за 2 минуты — сначала откатывайте релиз, а разбирайтесь спокойно по сохранённым логам и трейсам.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="observability-traps">Пять антипаттернов мониторинга после релиза</h2>
      <p>Даже с установленными Prometheus, Grafana и OpenTelemetry команда часто остаётся слепой в первые минуты аварии. Раскройте каждый пункт, чтобы проверить свой стек.</p>

      <div class="accordion-list" id="obsTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 1. Класть user_id, order_id или сырой URL в лейблы Prometheus</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Каждое уникальное сочетание значений лейблов в Prometheus создаёт отдельную временную серию в оперативной памяти. Стоит добавить <code>order_id</code> в счётчик — и через час Prometheus упадёт по OOM, оставив всю компанию без мониторинга. Высококардинальные идентификаторы (<code>user_id</code>, <code>order_id</code>, <code>trace_id</code>) живут в структурных логах, спанах трейсов и Exemplars, а в метриках остаются только ограниченные перечисления (маршрут, статус, причина ошибки).</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 2. Логировать без trace_id и версии релиза</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>При 1 000 RPS в логах летят десятки тысяч строк в секунду. Без проброшенного <code>trace_id</code> (или <code>x-request-id</code>) и поля <code>version</code> невозможно отфильтровать сообщения одного сломанного запроса и понять, сыплет ошибки новый под или старый. Прокидывайте контекст через middleware один раз для всего сервиса.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 3. Игнорировать 4xx и тихие ретраи</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Опечатка в парсере JSON или сломанный токен авторизации выглядят как лавина <code>400</code> или <code>401</code> при идеальных 0% <code>5xx</code>. Точно так же агрессивные ретраи внутри воркера могут скрывать 30% отказов БД, пока очередь не переполнится. Всегда выводите отдельно графики <code>4xx</code> по маршрутам и счётчик <code>retries_total</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 4. Head-based сэмплинг 1% теряет редкие ошибки в трейсах</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если решение «сохранять трейс или нет» принимается в самом начале запроса с вероятностью 1%, то 99% редких 500-х ошибок и p99-хвостов просто не попадут в хранилище трейсов. Используйте <strong>tail-based sampling</strong> в OpenTelemetry Collector: сохраняйте 100% трейсов с ошибками и задержкой выше порога, а успешные быстрые запросы сэмплируйте на 1–5%.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 5. Дашборд на 45 графиков без маркеров деплоя</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Когда на экране 45 мелких панелей и нет вертикальной аннотации момента выкатки (release marker), дежурный тратит 10 минут, пытаясь понять, начался ли скачок до деплоя или ровно после него. Главный релизный дашборд сервиса должен умещаться в 6–8 панелей на одном экране с автоматической вертикальной линией каждого деплоя.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте умение отличать шум от реального симптома, выбирать правильные лейблы и действовать в первые 15 минут после деплоя.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: аудит релизного дашборда вашего сервиса</div>
        <p>Откройте главный дашборд вашего сервиса в Grafana и представьте, что вы только что выкатили новую фичу. Проверьте за 5 минут, видно ли на одном экране: 1) вертикальные маркеры деплоев; 2) раздельные графики 4xx и 5xx; 3) хотя бы одну бизнес-метрику результата; 4) переход от скачка p99 к конкретному <code>trace_id</code> и логам запроса. Выпишите недостающие пункты в заметки как план на ближайший спринт.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Charity Majors, Liz Fong-Jones, George Miranda — «Observability Engineering» (O'Reilly, 2022)</strong> — системный взгляд на структурированные события, высокую кардинальность и отладку неизвестных сбоев в продакшене.</li>
        <li><strong>Google SRE Workbook — Chapter 5: Alerting on SLOs</strong> — математика Error Budget и паттерн Multi-Window, Multi-Burn-Rate Alerts.</li>
        <li><strong>OpenTelemetry Go Documentation</strong> — спецификация контекста трассировки, метрик, exemplars и tail-based sampling в Collector.</li>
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

    /* 1. Interactive Telemetry Correlation SVG */
    const obsNodes = {
      request: {
        title: 'Входящий запрос и проброс контекста (traceparent / x-request-id)',
        badge: 'Точка входа · W3C Trace Context',
        desc: 'На границе API Gateway генерируется или принимается заголовок W3C traceparent и x-request-id. Этот контекст пробрасывается через context.Context во все HTTP/gRPC-клиенты, SQL-запросы и заголовки сообщений Kafka.',
        leftLabel: 'Что даёт',
        leftVal: 'Один идентификатор связывает клик во фронтенде, Go-сервис, SQL-запрос и асинхронный консьюмер в единую картину.',
        rightLabel: 'Частая ошибка',
        rightVal: 'Создавать context.Background() внутри горутины или забывать пробросить traceparent в заголовки Kafka-сообщения.'
      },
      metrics: {
        title: 'RED и бизнес-метрики (Prometheus + Exemplars)',
        badge: 'Обнаружение за секунды',
        desc: 'Агрегированные счётчики и гистограммы отвечают на вопрос «сломалось ли что-то прямо сейчас и какой масштаб». Exemplars прикрепляют образец trace_id прямо к точке на графике p99.',
        leftLabel: 'Что должно быть на дашборде',
        leftVal: 'Rate, 5xx, 4xx по маршрутам, p95/p99 latency, ретраи и 1–2 бизнес-счётчика (успешные заказы, оплаты).',
        rightLabel: 'Жёсткий запрет',
        rightVal: 'Никогда не добавлять user_id, order_id или ненормализованный URL в лейблы метрик — это взрывает кардинальность.'
      },
      traces: {
        title: 'Распределённые трейсы OpenTelemetry (Tail-Sampling)',
        badge: 'Локализация «где тормозит»',
        desc: 'Дерево спанов показывает точное разложение времени запроса: 8 мс в Go, 12 мс Redis, 480 мс на 40 повторных SQL-запросах (N+1) или 2 000 мс на внешнем шлюзе.',
        leftLabel: 'Почему Tail-Sampling',
        leftVal: 'Коллектор решает сохранить трейс уже после завершения запроса — 100% ошибок и медленных хвостов сохраняются гарантированно.',
        rightLabel: 'Полезные атрибуты',
        rightVal: 'Версия релиза, статус-код, тип бизнес-операции, причина отказа и идентификатор сущности для поиска.'
      },
      logs: {
        title: 'Структурные JSON-логи (log/slog + trace_id)',
        badge: 'Причина конкретного сбоя',
        desc: 'Логи в формате JSON с обязательными полями trace_id, level, version и контекстными параметрами позволяют за 10 секунд прочитать точную ветку ошибки конкретного пользователя.',
        leftLabel: 'Что логировать',
        leftVal: 'Бизнес-отказы, неожиданные ошибки с обёрнутой причиной, переходы критических статусов и срабатывания защитных механизмов (CB).',
        rightLabel: 'Чего не логировать',
        rightVal: 'Секреты, токены авторизации, номера карт, персональные данные (PII) и гигантские дампы успешных тел запросов на Info.'
      },
      profiles: {
        title: 'Маркеры релиза (Release Annotations & Version Labels)',
        badge: 'Корреляция изменений с графиком',
        desc: 'Автоматическая отметка каждого деплоя в Grafana и лейбл версии/git_sha на метриках и логах мгновенно отвечают, связан ли инцидент с вашей выкаткой или с внешним событием.',
        leftLabel: 'Польза в первые 15 мин',
        leftVal: 'Сразу видно, что рост 422 начался ровно в 14:12 на новом git_sha, а не на старых подах.',
        rightLabel: 'Как внедрить',
        rightVal: 'Один шаг в CI/CD пайплайне, который шлёт POST в Grafana Annotations API при старте и завершении деплоя.'
      },
      slo: {
        title: 'SLO Burn Rate Gate (Решение Go / Rollback)',
        badge: 'Автоматический арбитр',
        desc: 'Объективный критерий качества релиза: многооконный контроль скорости сжигания Error Budget и бизнес-конверсии. Исключает споры «кажется, это немного шумит, подождём».',
        leftLabel: 'Когда будить (Page)',
        leftVal: 'Быстрое сжигание (14.4× за 1h+5m или 6× за 6h+30m) — угроза сжечь бюджет за часы.',
        rightLabel: 'Когда тикет (Ticket)',
        rightVal: 'Медленное сжигание (1–3×) — разбирается в рабочее время без ночного звонка.'
      }
    };

    const inspectorEl = rootEl.querySelector('#obsPipelineInspector');
    const svgNodes = rootEl.querySelectorAll('#obsPipelineWidget .svg-node');

    function selectObsNode(key) {
      const d = obsNodes[key] || obsNodes.request;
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
      n.addEventListener('click', () => selectObsNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectObsNode(n.dataset.node);
        }
      });
    });
    selectObsNode('request');

    /* 2. Interactive SLO & Error Budget Burn Rate Calculator */
    const sloLevels = [
      { label: '99.0%', budgetFrac: 0.01 },
      { label: '99.5%', budgetFrac: 0.005 },
      { label: '99.9%', budgetFrac: 0.001 },
      { label: '99.95%', budgetFrac: 0.0005 }
    ];

    const presets = {
      'minor-glitch': { sloIdx: 2, errTenths: 5, durMin: 15, bizShare: 100, multiWin: true, bizMetric: true },
      'fast-burn': { sloIdx: 2, errTenths: 20, durMin: 20, bizShare: 100, multiWin: true, bizMetric: true },
      'slow-leak': { sloIdx: 2, errTenths: 3, durMin: 90, bizShare: 60, multiWin: true, bizMetric: false },
      'tier0-outage': { sloIdx: 3, errTenths: 50, durMin: 15, bizShare: 100, multiWin: true, bizMetric: true }
    };

    const sloInput = rootEl.querySelector('#sSloInput');
    const errInput = rootEl.querySelector('#sErrInput');
    const durInput = rootEl.querySelector('#sDurInput');
    const bizInput = rootEl.querySelector('#sBizInput');
    const multiWinToggle = rootEl.querySelector('#multiWinToggle');
    const bizMetricToggle = rootEl.querySelector('#bizMetricToggle');

    const sloVal = rootEl.querySelector('#sSloVal');
    const errVal = rootEl.querySelector('#sErrVal');
    const durVal = rootEl.querySelector('#sDurVal');
    const bizVal = rootEl.querySelector('#sBizVal');

    const budgetVal = rootEl.querySelector('#sBudgetVal');
    const budgetHint = rootEl.querySelector('#sBudgetHint');
    const burnVal = rootEl.querySelector('#sBurnVal');
    const burnHint = rootEl.querySelector('#sBurnHint');
    const consumedVal = rootEl.querySelector('#sConsumedVal');
    const consumedHint = rootEl.querySelector('#sConsumedHint');
    const barsEl = rootEl.querySelector('#sloBars');
    const verdictEl = rootEl.querySelector('#sloVerdict');
    const presetBtns = rootEl.querySelectorAll('#sloPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const sloObj = sloLevels[Number(sloInput.value)] || sloLevels[2];
      const rawErrPct = Number(errInput.value) / 10;
      const durMin = Number(durInput.value);
      const bizSharePct = Number(bizInput.value);
      const hasMultiWin = multiWinToggle.checked;
      const hasBizMetric = bizMetricToggle.checked;

      sloVal.textContent = sloObj.label;
      errVal.textContent = `${rawErrPct.toFixed(1)}%`;
      durVal.textContent = `${durMin} ${pluralRu(durMin, ['минута', 'минуты', 'минут'])}`;
      bizVal.textContent = `${bizSharePct}%`;

      const monthMinutes = 30 * 24 * 60; // 43200 min
      const budgetMin = monthMinutes * sloObj.budgetFrac;
      const effectiveErrFrac = (rawErrPct / 100) * (bizSharePct / 100);
      const burnRate = effectiveErrFrac / sloObj.budgetFrac;

      // Hours until 100% of 30-day budget is exhausted at this burn rate
      const exhaustHours = burnRate > 0 ? (30 * 24) / burnRate : 9999;
      // % of 30-day budget consumed during durMin
      const consumedPct = (burnRate * durMin / monthMinutes) * 100;

      budgetVal.textContent = `${budgetMin.toFixed(1)} мин`;
      budgetHint.textContent = `Допустимо ${(sloObj.budgetFrac * 100).toFixed(2)}% отказов за 30 дней`;

      burnVal.textContent = `${burnRate.toFixed(1)}×`;
      if (exhaustHours < 24) {
        burnHint.textContent = `Бюджет сгорит за ${exhaustHours.toFixed(1)} ч`;
      } else {
        burnHint.textContent = `Бюджет сгорит за ${(exhaustHours / 24).toFixed(1)} дн`;
      }

      consumedVal.textContent = consumedPct >= 10 ? `${Math.round(consumedPct)}%` : `${consumedPct.toFixed(2)}%`;
      consumedHint.textContent =
        consumedPct >= 10
          ? 'Критическая потеря месячного запаса!'
          : consumedPct >= 2
          ? 'Заметный удар по бюджету (порог Page)'
          : 'Бюджет в безопасной зоне';

      // Alert classification per Google SRE Workbook
      let alertLevel = 'Норма (без алерта)';
      let alertScore = 92;
      if (burnRate >= 14.4) {
        alertLevel = hasMultiWin ? 'PAGE (14.4× · 5m+1h)' : 'Шумный статический алерт';
        alertScore = 15;
      } else if (burnRate >= 6.0) {
        alertLevel = hasMultiWin ? 'PAGE (6× · 30m+6h)' : 'Риск пропустить или шуметь';
        alertScore = 35;
      } else if (burnRate >= 2.0) {
        alertLevel = hasMultiWin ? 'TICKET (2–3× · 6h+24h)' : 'Часто незаметно без SLO';
        alertScore = 62;
      }

      const burnBar = clamp(Math.round((burnRate / 20) * 100), 4, 100);
      const consumedBar = clamp(Math.round(consumedPct * 4), 3, 100);
      const visibilityScore = clamp((hasMultiWin ? 55 : 25) + (hasBizMetric ? 40 : 10), 20, 96);

      const rows = [
        { label: 'Интенсивность сжигания', val: burnBar, invert: true, note: `${burnRate.toFixed(1)}× от нормы` },
        { label: 'Трата 30-дн. бюджета', val: consumedBar, invert: true, note: `${consumedPct.toFixed(2)}% за ${durMin} мин` },
        { label: 'Качество сигнала', val: visibilityScore, invert: false, note: alertLevel }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          let cls = 'bar-fill-ok';
          if (r.invert) {
            cls = r.val < 30 ? 'bar-fill-ok' : r.val < 65 ? 'bar-fill-warn' : 'bar-fill-bad';
          } else {
            cls = r.val >= 75 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          }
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
      if (burnRate >= 14.4) {
        verdict = `<strong>Срочный откат и Page-алерт:</strong> burn rate ${burnRate.toFixed(1)}× для SLO ${sloObj.label} выжжет весь 30-дневный бюджет (${budgetMin.toFixed(1)} мин) за ${exhaustHours.toFixed(1)} ч. За ${durMin} ${pluralRu(durMin, ['минуту', 'минуты', 'минут'])} сгорит ${consumedPct.toFixed(2)}% запаса.${hasMultiWin ? ' Multi-Window алерт (5m+1h) поймает проблему за первые 5 минут.' : ' Включите Multi-Window Burn Rate алерт вместо ручных порогов.'}`;
      } else if (burnRate >= 6.0) {
        verdict = `<strong>Опасное сжигание (${burnRate.toFixed(1)}×):</strong> при таком темпе бюджет закончится за ${(exhaustHours / 24).toFixed(1)} дн. Нужен автоматический Page-алерт на 6-часовом окне (30m+6h) и быстрая проверка последних деплоев.`;
      } else if (burnRate >= 2.0) {
        verdict = `<strong>Медленная деградация (${burnRate.toFixed(1)}×):</strong> ночной звонок не нужен, но за несколько дней тихий сбой съест весь Error Budget. Идеальный кейс для Ticket-алерта${!hasBizMetric ? ' — и добавьте бизнес-метрику, чтобы видеть влияние на выручку' : ''}.`;
      } else {
        verdict = `<strong>В пределах Error Budget (${burnRate.toFixed(1)}×):</strong> текущие ошибки расходуют запас медленно (${consumedPct.toFixed(2)}% за ${durMin} мин). Релиз не угрожает месячному SLO ${sloObj.label}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [sloInput, errInput, durInput, bizInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [multiWinToggle, bizMetricToggle].forEach((el) => {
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
        sloInput.value = p.sloIdx;
        errInput.value = p.errTenths;
        durInput.value = p.durMin;
        bizInput.value = p.bizShare;
        multiWinToggle.checked = p.multiWin;
        bizMetricToggle.checked = p.bizMetric;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Post-Deploy 15-Minute Tabs */
    const tabBtns = rootEl.querySelectorAll('#postDeployTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#postDeployTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#obsTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 scenario questions, answers across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Через 10 минут после выкатки новой валидации корзины график HTTP 5xx равен 0%, CPU в норме, но число созданных заказов (<code>orders_created_total</code>) упало на 45%, а <code>422 Unprocessable Entity</code> резко выросли. Что делать?',
        options: [
          'Ничего: 5xx равны нулю, значит на бэкенде всё исправно.',
          'Откатывать релиз немедленно: бизнес-сигнал и всплеск 422 указывают на поломку пользовательского сценария, даже без 500-х ошибок.',
          'Подождать 24 часа, чтобы накопилась дневная статистика.',
          'Увеличить число реплик сервиса в два раза.'
        ],
        answer: 1,
        explanation: 'Сломанная валидация, авторизация или контракт фронтенда часто проявляются как 4xx и падение бизнес-метрик при идеальном нуле 5xx. Сначала откатываем, затем разбираем причину.'
      },
      {
        q: '2. Разработчик добавил лейбл <code>user_id</code> в Prometheus-счётчик <code>checkout_requests_total</code>, чтобы «было удобно искать конкретного клиента на графике». К чему это приведёт в продакшене?',
        options: [
          'К взрыву кардинальности временных серий и падению Prometheus по OOM — идентификаторы пользователей должны жить в структурных логах и спанах трейсов, а не в лейблах метрик.',
          'Prometheus автоматически сгруппирует всех пользователей в 5 корзин.',
          'Ускорится выполнение запросов p99 в Go-сервисе.',
          'Это лучшая практика OpenTelemetry для всех сервисов.'
        ],
        answer: 0,
        explanation: 'Метрики Prometheus рассчитаны на ограниченную кардинальность лейблов. Высококардинальные поля (user_id, order_id, trace_id) хранят в логах, трейсах и Exemplars.'
      },
      {
        q: '3. Зачем в Multi-Window Burn Rate алерте (Google SRE Workbook) проверяют нарушение порога одновременно в длинном (1 час) и коротком (5 минут) окнах?',
        options: [
          'Чтобы алерт срабатывал только по рабочим дням.',
          'Чтобы удвоить нагрузку на Prometheus.',
          'Чтобы быстро ловить реальное выгорание бюджета и сразу сбрасывать алерт после починки (короткое окно), не шумя на минутных всплесках (длинное окно).',
          'Потому что PromQL не поддерживает одиночные условия.'
        ],
        answer: 2,
        explanation: 'Сочетание длинного и короткого окон даёт одновременно высокую точность (меньше ложных пробуждений) и быстрое время сброса после отката релиза.'
      },
      {
        q: '4. При 1% head-based сэмплинга в OpenTelemetry команда жалуется, что почти никогда не находит трейс для редкой ошибки 500, которая случилась 3 раза за час. Как правильно настроить сбор трейсов?',
        options: [
          'Полностью отключить трейсинг и оставить только текстовые логи.',
          'Сэмплировать 0.01% запросов.',
          'Записывать все трейсы прямо в таблицу PostgreSQL.',
          'Перейти на tail-based sampling в OpenTelemetry Collector: сохранять 100% трейсов с ошибками и высоким p99, а быстрые успешные запросы сэмплировать на 1–5%.'
        ],
        answer: 3,
        explanation: 'Tail-based sampling принимает решение после завершения запроса, когда уже известен статус ошибки и итоговая задержка — все проблемные трейсы сохраняются без переполнения хранилища.'
      },
      {
        q: '5. Какой тип алерта правильно настроить на событие «CPU пода вырос до 85%, но error rate = 0% и p99 = 60 мс (SLO = 250 мс)»?',
        options: [
          'Не будить дежурного ночью (не Page): это причина, а не пользовательский симптом — достаточно тикета или плановой задачи на проверку capacity.',
          'Мгновенный ночной звонок всей команде разработки.',
          'Автоматический откат всех релизов за последнюю неделю.',
          'Игнорировать рост CPU навсегда и удалить график с дашборда.'
        ],
        answer: 0,
        explanation: 'Page-алерты резервируют для симптомов, угрожающих пользователям или Error Budget. Рост утилизации без деградации SLO — повод для плановой проверки в рабочее время.'
      },
      {
        q: '6. Во время 15-минутного пост-релизного окна вы видите рост p99 на новом <code>git_sha</code>, но ошибки не выросли. Как быстрее всего найти причину за 2 минуты?',
        options: [
          'Запустить локальный <code>go test ./...</code> на ноутбуке.',
          'Открыть 3–5 самых медленных трейсов нового релиза (или перейти по Exemplar с графика p99) и посмотреть, какой спан занял лишнее время.',
          'Перезапустить все поды сервиса в надежде, что график выровняется.',
          'Поднять таймауты на API Gateway в три раза.'
        ],
        answer: 1,
        explanation: 'Распределённый трейс с привязкой к версии сразу показывает конкретный медленный участок: лишний цикл SQL (N+1), пропущенный индекс или новый синхронный сетевой вызов.'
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
