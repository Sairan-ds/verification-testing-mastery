window.QA_LESSONS['02-risk-based-test-strategy'] = {
  lead: 'Покрыть каждый геттер и каждый экран одинаково плотно невозможно: время и бюджет CI конечны. Разбираем, как за 10 минут до начала кодирования разложить задачу по матрице «Вероятность × Ущерб», выделить 10 кейсов, которые реально держат выручку, и не дать ИИ потратить половину PR на проверку косметики.',
  html: `
    <section class="lesson-section">
      <h2 id="why-100-percent-fails">Почему «протестировать всё» разоряет команду</h2>
      <p>У любого инженера есть конечный бюджет времени на задачу и конечный бюджет ожидания CI. Если задача занимает 12 часов разработки, вы не можете потратить ещё 30 часов на 90 тестов, которые покрывают каждую вспомогательную функцию форматирования и каждый цвет бейджа. На практике распределение дефектов крайне неравномерно: <strong>70–85% болезненных инцидентов в продакшене рождаются в 15–20% кода</strong> — там, где сходятся деньги, права доступа, конкурентная запись, отмена операций и внешние контракты.</p>
      <p>С приходом кодинг-агентов проблема только обострилась. Когда вы пишете агенту «покрый фичу тестами», он распределяет усилия равномерно по файлам, а не по бизнес-риску. В итоге PR на внедрение возвратов по заказу приезжает с 28 тестами на парсинг полей DTO и форматтер даты, но без единой проверки на повторный возврат той же суммы, на возврат чужого заказа и на частичный возврат больше остатка. Отчёт по покрытию показывает 86%, а через два дня после релиза бухгалтерия ищет расхождение в 180 000 ₽.</p>
      <p>Риск-ориентированное тестирование (Risk-Based Testing) решает именно эту задачу: <strong>вы тратите 80% усилий на 10–15 сценариев с максимальной ценой отказа</strong> и сознательно ограничиваетесь минимальной проверкой там, где ошибка стоит дёшево и чинится за пять минут.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Главное правило стратегии</div>
        <p>Цель тест-стратегии — не доказать отсутствие багов (это математически невозможно для нетривиальной системы), а свести к минимуму <strong>ожидаемый ущерб</strong> от релиза при заданном лимите времени до мержа.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="risk-matrix-anatomy">Матрица «Вероятность × Ущерб» и три эшелона риска</h2>
      <p>До написания первой строки кода любую пользовательскую историю можно разбить на зоны и оценить каждую по двум осям от 1 до 5:</p>
      <ul>
        <li><strong>Ущерб при отказе (Impact, 1–5):</strong> что случится, если баг попадёт к клиентам. 5 — потеря или дублирование денег, утечка чужих данных, поломка входа или оплаты. 3 — деградация важного сценария с обходным путём. 1 — съехавшая иконка или опечатка в подсказке.</li>
        <li><strong>Вероятность дефекта (Likelihood, 1–5):</strong> насколько легко здесь ошибиться. 5 — новая сложная логика, конкурентные транзакции, миграция БД, новый внешний шлюз или большой дифф от ИИ-агента. 3 — изменение привычного CRUD с 2–3 ветками условий. 1 — переименование текста или добавление статического поля.</li>
      </ul>
      <p>Произведение <code>Risk = Impact × Likelihood</code> (от 1 до 25) сразу раскладывает изменения по трём эшелонам: <strong>Tier-0 (15–25 баллов)</strong>, <strong>Tier-1 (7–14 баллов)</strong> и <strong>Tier-2 (1–6 баллов)</strong>. Нажмите на любой узел схемы ниже, чтобы увидеть конкретные требования к каждому эшелону.</p>

      <div class="widget-card" id="riskRoutingWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Маршрутизация задачи по эшелонам риска (Tier-0 / Tier-1 / Tier-2)</div>
            <div class="widget-subtitle">Выберите этап схемы (кликом или Enter), чтобы увидеть глубину проверок и допустимые компромиссы</div>
          </div>
          <span class="badge badge-cobalt">Risk Routing</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 248" role="img" aria-label="Схема маршрутизации фичи по уровням риска Tier-0, Tier-1 и Tier-2 к плану верификации">
              <defs>
                <marker id="qa02Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="220" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">10-МИНУТНЫЙ РАЗБОР РИСКОВ ДО НАПИСАНИЯ КОДА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="128" x2="218" y2="76" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="176" y1="128" x2="218" y2="128" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="176" y1="128" x2="218" y2="180" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="406" y1="76" x2="454" y2="96" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="406" y1="128" x2="454" y2="112" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="406" y1="180" x2="454" y2="178" marker-end="url(#qa02Arrow)" />
                <line class="svg-arrow" x1="600" y1="122" x2="600" y2="152" marker-end="url(#qa02Arrow)" />
              </g>

              <g class="svg-node active" data-node="intake" tabindex="0">
                <rect x="28" y="96" width="148" height="64" rx="10" />
                <text class="node-label" x="102" y="123" text-anchor="middle">1. Скоуп фичи</text>
                <text class="node-sub" x="102" y="142" text-anchor="middle">Impact × Likelihood</text>
              </g>

              <g class="svg-node" data-node="tier0" tabindex="0">
                <rect x="220" y="48" width="186" height="48" rx="10" />
                <text class="node-label" x="313" y="70" text-anchor="middle">Tier-0 · Критично (15–25)</text>
                <text class="node-sub" x="313" y="86" text-anchor="middle">Деньги · Права · БД · Гонки</text>
              </g>

              <g class="svg-node" data-node="tier1" tabindex="0">
                <rect x="220" y="104" width="186" height="48" rx="10" />
                <text class="node-label" x="313" y="126" text-anchor="middle">Tier-1 · Важно (7–14)</text>
                <text class="node-sub" x="313" y="142" text-anchor="middle">Основные сценарии и API</text>
              </g>

              <g class="svg-node" data-node="tier2" tabindex="0">
                <rect x="220" y="160" width="186" height="48" rx="10" />
                <text class="node-label" x="313" y="182" text-anchor="middle">Tier-2 · Низкий (1–6)</text>
                <text class="node-sub" x="313" y="198" text-anchor="middle">Тексты · Стили · Второстепенное</text>
              </g>

              <g class="svg-node" data-node="invariants" tabindex="0">
                <rect x="456" y="54" width="288" height="68" rx="10" />
                <text class="node-label" x="600" y="82" text-anchor="middle">2. Инварианты и негативные кейсы</text>
                <text class="node-sub" x="600" y="101" text-anchor="middle">Реальная БД · -race · AuthZ · MSW · E2E</text>
              </g>

              <g class="svg-node" data-node="prplan" tabindex="0">
                <rect x="456" y="154" width="288" height="58" rx="10" />
                <text class="node-label" x="600" y="179" text-anchor="middle">3. Тест-план в PR (1 абзац)</text>
                <text class="node-sub" x="600" y="197" text-anchor="middle">10 кейсов + что сознательно НЕ тестируем</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="riskInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="domain-invariants">Инварианты домена: что не имеет права сломаться никогда</h2>
      <p>Новички формулируют тест-план как список экранов: «проверить форму создания», «проверить список заказов». Опытные инженеры отталкиваются от <strong>инвариантов домена</strong> — свойств, нарушение которых немедленно создаёт финансовый, юридический или репутационный ущерб.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Категория риска</th>
              <th>Пример жёсткого инварианта</th>
              <th>Обязательный слой проверки</th>
              <th>Что чаще всего забывают</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Деньги и остатки</strong></td>
              <td>Сумма возвратов по заказу никогда не превышает оплаченную сумму; баланс не уходит ниже 0.</td>
              <td class="mono">Real DB + -race</td>
              <td>Два параллельных возврата, копейки при округлении, смена валюты.</td>
            </tr>
            <tr>
              <td><strong>Права и изоляция (IDOR)</strong></td>
              <td>Пользователь организации A не может прочитать или изменить ресурс организации B.</td>
              <td class="mono">HTTP Middleware + DB</td>
              <td>Подмена ID в теле JSON, вложенный ресурс (счёт чужого заказа), роль «только чтение».</td>
            </tr>
            <tr>
              <td><strong>Идемпотентность</strong></td>
              <td>Повторный запрос с тем же <code>Idempotency-Key</code> возвращает прежний результат без второго эффекта.</td>
              <td class="mono">Integration + Concurrent</td>
              <td>Повтор во время выполнения первого запроса (in-flight) и повтор с другим payload.</td>
            </tr>
            <tr>
              <td><strong>Жизненный цикл (FSM)</strong></td>
              <td>Отменённый или доставленный заказ нельзя снова перевести в оплату или отгрузку.</td>
              <td class="mono">Unit + DB constraint</td>
              <td>Пропущенная проверка статуса в асинхронном Kafka-консьюмере при задержке события.</td>
            </tr>
            <tr>
              <td><strong>Обратная совместимость</strong></td>
              <td>Старый клиент версии N-1 продолжает работать во время выкатки версии N.</td>
              <td class="mono">oasdiff / buf / N-1</td>
              <td>Обязательное новое поле в JSON, переименование enum, удаление колонки БД.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Посмотрите, как инвариант Tier-0 напрямую превращается в лаконичный и убийственно полезный тест на Go — без лишних моков и без проверки внутренних деталей реализации:</p>

      <pre><code>// Go: проверка денежного инварианта Tier-0 против реального Postgres
func TestRefund_NeverExceedsPaidAmountUnderConcurrency(t *testing.T) {
    ctx := context.Background()
    svc, db := setupRealBillingService(t) // общий Testcontainers Postgres

    orderID := seedPaidOrder(t, db, 100_00) // 100.00 ₽ в копейках
    const workers = 8
    start := make(chan struct{})
    var succeeded atomic.Int32
    var wg sync.WaitGroup

    for i := 0; i &lt; workers; i++ {
        wg.Add(1)
        go func(idx int) {
            defer wg.Done()
            &lt;-start
            err := svc.Refund(ctx, RefundReq{
                OrderID:        orderID,
                AmountCents:    60_00, // 60.00 ₽: пройти может максимум один запрос
                IdempotencyKey: fmt.Sprintf("ref-%d", idx),
            })
            if err == nil {
                succeeded.Add(1)
            }
        }(i)
    }
    close(start)
    wg.Wait()

    if got := succeeded.Load(); got != 1 {
        t.Fatalf("expected exactly 1 refund of 60.00 to succeed, got %d", got)
    }
    if refunded := queryTotalRefunded(t, db, orderID); refunded &gt; 100_00 {
        t.Fatalf("invariant broken: refunded=%d exceeds paid=10000", refunded)
    }
}</code></pre>

      <p>А вот как тот же риск-ориентированный подход выглядит во фронтенде на TypeScript: вместо 15 тестов на рендер иконок мы проверяем инвариант Tier-0 — <strong>кнопка оплаты блокируется при отправке, не шлёт дубль при двойном клике и разблокируется при ошибке 500</strong>:</p>

      <pre><code>// TypeScript (Vitest + Testing Library + MSW): инвариант защиты от двойного клика и зависания
it('prevents double submit on rapid clicks and recovers after 500', async () =&gt; {
  let requests = 0;
  server.use(
    http.post('/api/v1/refunds', async () =&gt; {
      requests += 1;
      await delay(80);
      return HttpResponse.json({ error: 'gateway timeout' }, { status: 500 });
    }),
  );

  render(&lt;RefundForm orderId="ord-42" maxCents={10000} /&gt;);
  const user = userEvent.setup();
  const submitBtn = screen.getByRole('button', { name: /вернуть средства/i });

  await user.type(screen.getByLabelText(/сумма возврата/i), '60');
  await Promise.all([user.click(submitBtn), user.click(submitBtn)]);

  expect(submitBtn).toBeDisabled();
  expect(requests).toBe(1);

  expect(await screen.findByRole('alert')).toHaveTextContent(/не удалось выполнить возврат/i);
  expect(submitBtn).toBeEnabled(); // после 500 форма не залипает навсегда
});</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="risk-budget-lab">Калькулятор риска и бюджета верификации фичи</h2>
      <p>Перед стартом разработки полезно прикинуть, сколько времени разумно заложить на проверку задачи и в какие слои его инвестировать. Выберите типовой сценарий или настройте параметры своей задачи: калькулятор определит эшелон риска, бюджет верификации и распределение усилий.</p>

      <div class="widget-card" id="riskBudgetWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Планировщик тест-стратегии и бюджета времени</div>
            <div class="widget-subtitle">Оцените задачу по 4 параметрам до написания кода</div>
          </div>
          <span class="badge badge-accent">Risk Budget Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="riskPresets">
            <button type="button" class="preset-btn active" data-preset="payment-refund">Возврат платежа (Tier-0)</button>
            <button type="button" class="preset-btn" data-preset="b2b-checkout">Промокоды в чекауте (Tier-0/1)</button>
            <button type="button" class="preset-btn" data-preset="admin-filter">Фильтры списка в админке (Tier-1)</button>
            <button type="button" class="preset-btn" data-preset="banner-ab">Инфобаннер на главной (Tier-2)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Ущерб при сбое в проде (Impact)</span>
                <span class="calc-field-val" id="impactVal">5 / 5</span>
              </span>
              <input type="range" id="impactInput" min="1" max="5" step="1" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Вероятность ошибки / новизна (Likelihood)</span>
                <span class="calc-field-val" id="likeVal">4 / 5</span>
              </span>
              <input type="range" id="likeInput" min="1" max="5" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Затрагиваемые стыки (БД, Kafka, API, фронт)</span>
                <span class="calc-field-val" id="seamsVal">4 стыка</span>
              </span>
              <input type="range" id="seamsInput" min="0" max="6" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Оценка разработки фичи (часы)</span>
                <span class="calc-field-val" id="devHoursVal">16 часов</span>
              </span>
              <input type="range" id="devHoursInput" min="2" max="40" step="2" value="16" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="aiDiffToggle" checked />
              <span>Большой PR с генерацией ИИ-агента (+аудит и мутация)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="flagToggle" />
              <span>Фича спрятана за feature flag с мгновенным откатом</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Индекс риска и эшелон</div>
              <div class="metric-value" id="riskScoreVal">20 · Tier-0</div>
              <div class="metric-hint" id="riskScoreHint">Нужны реальная БД, -race и аудит</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Бюджет на верификацию</div>
              <div class="metric-value" id="qaBudgetVal">7.2 часа</div>
              <div class="metric-hint" id="qaBudgetHint">45% от времени разработки</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Целевой объём кейсов</div>
              <div class="metric-value" id="casesCountVal">14 кейсов</div>
              <div class="metric-hint" id="casesCountHint">Без лишних тестов на геттеры</div>
            </div>
          </div>

          <div class="bar-rows" id="riskBars"></div>
          <div class="calc-verdict" id="riskVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ten-cases-blueprint">Метод «10 кейсов, которые держат выручку»</h2>
      <p>Вместо громоздких тест-планов в Confluence на восемь страниц сильный инженер «под ключ» пишет <strong>короткий план верификации прямо в описании задачи или PR до начала кодирования</strong>. Он занимает 10–15 строк и состоит ровно из четырёх блоков:</p>
      <ol>
        <li><strong>2–3 главных инварианта (Tier-0):</strong> что мы доказываем автотестами на реальной БД или HTTP-стеке (например, «нельзя вернуть больше оплаченной суммы при 8 параллельных запросах»).</li>
        <li><strong>4–5 негативных и граничных кейсов:</strong> права чужого пользователя (IDOR), истёкший статус, таймаут внешнего шлюза, ошибка 500 во фронте, пустой ввод.</li>
        <li><strong>1–2 сквозных пути:</strong> что проверяем в Playwright или на превью-стенде руками за 5 минут (основной поток от клика до записи в БД).</li>
        <li><strong>Явный список «чего НЕ тестируем»:</strong> фиксация осознанных отсечений (например, «текст уведомления и цвет иконки — без E2E, хватит визуальной проверки в PR»). Этот пункт экономит часы споров на код-ревью и не даёт ИИ-агенту раздуть тестовый код.</li>
      </ol>
      <p>Такой план работает одновременно как спецификация для кодинг-агента и как чек-лист приёмки для ревьюера. Если во время разработки появляется новый риск (например, выяснилось, что сумма хранится в двух таблицах), вы дописываете один пункт в список до мержа, а не вспоминаете о нём после ночного инцидента.</p>

      <div class="callout callout-note">
        <div class="callout-title">Пример 10-строчного плана прямо в описании PR</div>
        <p><strong>Tier-0 (Real Postgres + -race):</strong> (1) 8 параллельных возвратов по 60 ₽ из 100 ₽ → проходит ровно 1; (2) повторный <code>Idempotency-Key</code> возвращает прежний 200 без второй записи; (3) возврат заказа чужой организации отдаёт 403/404.<br />
        <strong>Tier-1 (Vitest + MSW):</strong> (4) двойной клик шлёт 1 POST; (5) при 500 кнопка разблокируется и показывается alert; (6) сумма 0 и больше остатка блокируются валидацией.<br />
        <strong>Tier-2 (сознательно без автотестов):</strong> текст тултипа и цвет бейджа проверены руками на превью-стенде.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-risk-traps">Четыре ловушки риск-анализа при работе с ИИ</h2>
      <p>Кодинг-агент отлично пишет код по готовому списку сценариев, но плохо расставляет бизнес-приоритеты сам. Раскройте каждую ловушку, чтобы вовремя перехватить её в промпте.</p>

      <div class="accordion-list" id="riskTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. «Одинаковая плотность тестов на всё»</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если попросить агента «покрыть все новые файлы тестами», он напишет 12 тестов на тривиальный маппер DTO и всего 2 теста на транзакцию списания — просто потому, что в маппере больше полей. Всегда указывайте в промпте: «Tier-0 инварианты — 100% реальная интеграция; мапперы и геттеры — не тестировать отдельно, они покроются сквозным тестом».</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Игнорирование ролей, отмен и «второго клика»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агенты обучены на позитивных туториалах, поэтому 80% их тест-планов описывают happy path. Ошибки доступа (чужой <code>tenant_id</code>), повторный вызов операции и откат при обрыве на полпути почти никогда не появляются в плане без прямого требования инженера.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Иллюзия безопасности от фича-флага</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Фича-флаг снижает время восстановления при сбое UI, но <strong>не лечит испорченные данные в БД</strong> и не возвращает утекшие чужие записи. Если фича меняет схему базы или пишет финансовые проводки, флаг не переводит её из Tier-0 в Tier-2.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Тест-план на 60 пунктов, который превращается в свалку</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если попросить ИИ «придумай максимально подробный тест-план», он выдаст 60 однотипных строк с проверкой кодировки UTF-8 и 15 вариаций невалидного email. Такой список невозможно поддерживать. Ограничивайте верхнюю границу: «назови 8–12 самых опасных сценариев отказа для выручки и данных».</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое лучше всего защищает прод при ограниченном времени на релиз.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: разметка реальной задачи</div>
        <p>Возьмите ближайшую рабочую задачу из вашего трекера. Выпишите в заметки: 1) три самых дорогих способа, которыми эта фича может сломать прод (деньги, права, данные, старые клиенты); 2) присвойте каждому балл <code>Impact × Likelihood</code> и Tier; 3) явно запишите 2–3 вещи, на которые вы <strong>не</strong> будете писать автотесты, чтобы сохранить скорость CI.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>James Bach &amp; Michael Bolton — «Rapid Software Testing» (Risk-Based Testing)</strong> — практический подход к поиску рисков и расстановке приоритетов тестирования при ограниченных ресурсах.</li>
        <li><strong>Google Testing Blog — «Just Say No to More End-to-End Tests»</strong> — разбор того, почему бюджет верификации нужно распределять по слоям, а не заливать всё браузерными тестами.</li>
        <li><strong>Vladimir Khorikov — «Unit Testing Principles, Practices, and Patterns», глава 7</strong> — квадрант «Сложность логики × Число коллабораторов» для отделения кода, который реально стоит покрывать тестами, от тривиального.</li>
      </ul>
    </section>
  `,
  mount(rootEl, helpers) {
    function pluralRu(n, forms) {
      const num = Number(n);
      if (!Number.isFinite(num)) return forms[2];
      if (Math.abs(num - Math.trunc(num)) > 1e-9) return forms[1];
      const abs = Math.abs(Math.trunc(num)) % 100;
      const last = abs % 10;
      if (abs > 10 && abs < 20) return forms[2];
      if (last > 1 && last < 5) return forms[1];
      if (last === 1) return forms[0];
      return forms[2];
    }

    /* 1. Interactive Risk Routing SVG Diagram */
    const riskNodes = {
      intake: {
        title: '1. Быстрый скоуп и оценка Impact × Likelihood',
        badge: '5 минут до кода',
        desc: 'Разбейте историю на 3–5 независимых частей (например: расчёт суммы, запись транзакции, проверка прав, экран формы) и оцените каждую отдельно. Ошибка — вешать один общий уровень риска на всю фичу целиком.',
        leftLabel: 'Главный вопрос',
        leftVal: '«Если здесь будет баг, сколько денег, данных или доверия мы потеряем за первый час после релиза?»',
        rightLabel: 'Частая ошибка',
        rightVal: 'Оценивать риск по размеру диффа: одна строка без проверки tenant_id опаснее, чем 500 строк верстки.'
      },
      tier0: {
        title: 'Tier-0 · Критическая зона (15–25 баллов)',
        badge: 'Максимальная защита · без компромиссов',
        desc: 'Списания, возвраты, начисления, права доступа (IDOR), миграции БД, конкурентное изменение остатков, ломающие контракты API. Здесь экономить на реальной БД и конкурентных тестах запрещено.',
        leftLabel: 'Обязательный набор',
        leftVal: 'Реальный Postgres (Testcontainers), барьерный тест с -race, матрица AuthZ (401/403/404), аудит вторым контекстом.',
        rightLabel: 'Доля бюджета проверки',
        rightVal: '35–55% от времени разработки фичи + обязательный алерт на бизнес-метрику после выкатки.'
      },
      tier1: {
        title: 'Tier-1 · Основные рабочие сценарии (7–14 баллов)',
        badge: 'Стандартный инженерный контур',
        desc: 'Фильтры, поиск, справочники, неплатёжные формы, фоновые уведомления. Ошибка неприятна пользователям, но не портит деньги и не раскрывает чужие данные.',
        leftLabel: 'Обязательный набор',
        leftVal: 'Интеграционный тест главного пути + 2–3 негативных кейса (пустой ответ, 422/500 в MSW, пагинация).',
        rightLabel: 'Доля бюджета проверки',
        rightVal: '20–30% от времени разработки; в Playwright выносим только если путь критичен для навигации.'
      },
      tier2: {
        title: 'Tier-2 · Низкий риск и косметика (1–6 баллов)',
        badge: 'Минимум автотестов',
        desc: 'Тексты подсказок, второстепенные иконки, отступы, статические информационные блоки, простые прокси-геттеры без логики. Баг чинится хотфиксом за 10 минут без ущерба для данных.',
        leftLabel: 'Достаточный барьер',
        leftVal: 'Компилятор (Go/TS), линтер, 2 минуты визуального осмотра на превью-стенде (десктоп + узкий экран).',
        rightLabel: 'Чего НЕ делать',
        rightVal: 'Не писать хрупкие снапшоты и E2E-тесты на текст баннера — они дороже самого возможного бага.'
      },
      invariants: {
        title: '2. Перевод рисков в жёсткие инварианты',
        badge: 'Независимо от реализации',
        desc: 'Каждый пункт Tier-0 формулируется как наблюдаемое правило системы: «сумма возвратов <= оплаченной суммы», «чужой tenant всегда получает 403/404», «двойной клик шлёт ровно 1 POST».',
        leftLabel: 'Почему это защищает от ИИ-халтуры',
        leftVal: 'Агент получает точный контракт проверки до кода и не может подогнать тест под собственный баг.',
        rightLabel: 'Эффект при рефакторинге',
        rightVal: 'Инвариант проверяет результат на границе (БД, HTTP, экран), поэтому тест нельзя обмануть поддельным моком.'
      },
      prplan: {
        title: '3. Одностраничный тест-план в PR',
        badge: '10–15 строк в описании',
        desc: 'Финальный артефакт: 8–12 конкретных кейсов с указанием слоя (Unit / Integration / MSW / E2E / Руками) и отдельной строкой «Сознательно не тестируем автотестами».',
        leftLabel: 'Что даёт команде',
        leftVal: 'Ревьюер за 60 секунд видит, закрыты ли реальные риски, вместо чтения 600 строк сгенерированных моков.',
        rightLabel: 'Как обновлять',
        rightVal: 'Каждый баг, найденный на ручной проверке или в проде, добавляется одной строкой в матрицу инвариантов.'
      }
    };

    const inspectorEl = rootEl.querySelector('#riskInspector');
    const svgNodes = rootEl.querySelectorAll('#riskRoutingWidget .svg-node');

    function selectNode(key) {
      const d = riskNodes[key] || riskNodes.intake;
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
    selectNode('intake');

    /* 2. Interactive Risk & Verification Budget Calculator */
    const presets = {
      'payment-refund': { impact: 5, like: 4, seams: 4, devHours: 16, aiDiff: true, flag: false },
      'b2b-checkout': { impact: 4, like: 4, seams: 5, devHours: 24, aiDiff: true, flag: true },
      'admin-filter': { impact: 2, like: 3, seams: 2, devHours: 8, aiDiff: false, flag: false },
      'banner-ab': { impact: 1, like: 2, seams: 1, devHours: 4, aiDiff: false, flag: true }
    };

    const impactInput = rootEl.querySelector('#impactInput');
    const likeInput = rootEl.querySelector('#likeInput');
    const seamsInput = rootEl.querySelector('#seamsInput');
    const devHoursInput = rootEl.querySelector('#devHoursInput');
    const aiDiffToggle = rootEl.querySelector('#aiDiffToggle');
    const flagToggle = rootEl.querySelector('#flagToggle');

    const impactVal = rootEl.querySelector('#impactVal');
    const likeVal = rootEl.querySelector('#likeVal');
    const seamsVal = rootEl.querySelector('#seamsVal');
    const devHoursVal = rootEl.querySelector('#devHoursVal');

    const riskScoreVal = rootEl.querySelector('#riskScoreVal');
    const riskScoreHint = rootEl.querySelector('#riskScoreHint');
    const qaBudgetVal = rootEl.querySelector('#qaBudgetVal');
    const qaBudgetHint = rootEl.querySelector('#qaBudgetHint');
    const casesCountVal = rootEl.querySelector('#casesCountVal');
    const casesCountHint = rootEl.querySelector('#casesCountHint');
    const riskBars = rootEl.querySelector('#riskBars');
    const riskVerdict = rootEl.querySelector('#riskVerdict');
    const presetBtns = rootEl.querySelectorAll('#riskPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const impact = Number(impactInput.value);
      const like = Number(likeInput.value);
      const seams = Number(seamsInput.value);
      const devHours = Number(devHoursInput.value);
      const aiDiff = aiDiffToggle.checked;
      const hasFlag = flagToggle.checked;

      impactVal.textContent = `${impact} / 5`;
      likeVal.textContent = `${like} / 5`;
      seamsVal.textContent = `${seams} ${pluralRu(seams, ['стык', 'стыка', 'стыков'])}`;
      devHoursVal.textContent = `${devHours} ${pluralRu(devHours, ['час', 'часа', 'часов'])}`;

      const rawScore = impact * like;
      // Feature flag reduces UI blast radius slightly, never downgrades data/money impact=5
      const effectiveScore = hasFlag && impact < 5 ? Math.max(1, rawScore - 2) : rawScore;
      const tier = effectiveScore >= 15 || impact === 5 ? 'Tier-0' : effectiveScore >= 7 ? 'Tier-1' : 'Tier-2';

      // Share of dev time spent on verification (12%..65%)
      let ratio = 0.12 + (effectiveScore / 25) * 0.32 + seams * 0.02 + (aiDiff ? 0.08 : 0);
      ratio = clamp(ratio, 0.12, 0.65);
      const qaHours = Number((devHours * ratio).toFixed(1));
      const ratioPct = Math.round(ratio * 100);

      // Target crisp test cases count
      const cases = clamp(
        Math.round((tier === 'Tier-0' ? 9 : tier === 'Tier-1' ? 5 : 2) + seams * 1.3 + (aiDiff ? 2 : 0)),
        2,
        22
      );

      riskScoreVal.textContent = `${rawScore} · ${tier}`;
      riskScoreHint.textContent =
        tier === 'Tier-0'
          ? 'Обязательны реальная БД, -race и AuthZ'
          : tier === 'Tier-1'
          ? 'Интеграция + негативные состояния'
          : 'Типы, линтер и 2–5 мин проверки руками';

      qaBudgetVal.textContent = `${qaHours} ${pluralRu(qaHours, ['час', 'часа', 'часов'])}`;
      qaBudgetHint.textContent = `${ratioPct}% от времени разработки`;

      casesCountVal.textContent = `${cases} ${pluralRu(cases, ['кейс', 'кейса', 'кейсов'])}`;
      casesCountHint.textContent =
        tier === 'Tier-2' ? 'Короткий smoke без тяжёлого E2E' : 'Только инварианты и границы без воды';

      // Allocation across 4 layers (sum = 100%)
      const integPct = clamp(Math.round(20 + seams * 8 + (tier === 'Tier-0' ? 12 : 0)), 15, 60);
      const unitPct = clamp(Math.round(tier === 'Tier-2' ? 20 : 35 - seams * 3), 10, 40);
      const auditPct = clamp(Math.round((aiDiff ? 20 : 10) + (tier === 'Tier-0' ? 8 : 0)), 10, 32);
      const e2ePct = Math.max(5, 100 - integPct - unitPct - auditPct);

      const rows = [
        { label: 'Интеграция и БД', val: integPct, cls: 'bar-fill-ok', note: `${integPct}% бюджета` },
        { label: 'Чистые Unit (правила)', val: unitPct, cls: 'bar-fill-ok', note: `${unitPct}% бюджета` },
        { label: 'Аудит / IDOR / мутация', val: auditPct, cls: aiDiff ? 'bar-fill-warn' : 'bar-fill-ok', note: `${auditPct}% бюджета` },
        { label: 'Тонкий E2E + руками', val: e2ePct, cls: e2ePct > 35 ? 'bar-fill-warn' : 'bar-fill-ok', note: `${e2ePct}% бюджета` }
      ];

      riskBars.innerHTML = rows
        .map(
          (r) => `
          <div class="bar-row">
            <strong>${r.label}</strong>
            <div class="bar-track"><div class="bar-fill ${r.cls}" style="width: ${r.val}%"></div></div>
            <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
          </div>
        `
        )
        .join('');

      if (tier === 'Tier-0') {
        const flagNote = hasFlag
          ? ' Фича-флаг ускорит откат UI, но не спасёт испорченные записи в БД — инварианты данных проверяйте полностью.'
          : '';
        riskVerdict.innerHTML = `<strong>Стратегия Tier-0:</strong> заложите ~${qaHours} ${pluralRu(qaHours, ['час', 'часа', 'часов'])} на ${cases} ${pluralRu(cases, ['ключевой кейс', 'ключевых кейса', 'ключевых кейсов'])}. Обязательно проверьте конкурентные записи с <code>-race</code>, права доступа и ${aiDiff ? 'независимый аудит ИИ-диффа с ручной поломкой 2–3 условий' : 'один сквозной путь в Playwright'}.${flagNote}`;
      } else if (tier === 'Tier-1') {
        riskVerdict.innerHTML = `<strong>Стратегия Tier-1:</strong> достаточно ~${qaHours} ${pluralRu(qaHours, ['час', 'часа', 'часов'])} и ${cases} ${pluralRu(cases, ['целевой кейс', 'целевых кейса', 'целевых кейсов'])}. Сфокусируйтесь на интеграционных стыках (${seams} ${pluralRu(seams, ['стык', 'стыка', 'стыков'])}) и обработке ошибок 422/500, а косметику проверьте руками за 5 минут.`;
      } else {
        riskVerdict.innerHTML = `<strong>Стратегия Tier-2:</strong> не переинвестируйте в автотесты. Хватит ~${qaHours} ${pluralRu(qaHours, ['час', 'часа', 'часов'])}: компилятор, линтер, ${cases} ${pluralRu(cases, ['короткая проверка', 'короткие проверки', 'коротких проверок'])} и быстрый осмотр превью-стенда.`;
      }
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [impactInput, likeInput, seamsInput, devHoursInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [aiDiffToggle, flagToggle].forEach((el) => {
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
        impactInput.value = p.impact;
        likeInput.value = p.like;
        seamsInput.value = p.seams;
        devHoursInput.value = p.devHours;
        aiDiffToggle.checked = p.aiDiff;
        flagToggle.checked = p.flag;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#riskTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы делаете PR на частичный возврат платежа с новой таблицей в Postgres и формой в админке. У вас 3 часа до конца спринта на тестирование. Во что вложить время в первую очередь?',
        options: [
          'Написать 25 unit-тестов на форматирование даты и отображение валютного символа в таблице.',
          'Покрыть 100% геттеров и сеттеров структуры RefundRequest.',
          'Написать интеграционные тесты против реального Postgres на конкурентный возврат, запрет превышения оплаченной суммы и проверку прав доступа (IDOR), плюс 1 тест формы на двойной клик.',
          'Написать 15 скриншот-тестов разных размеров шрифта в модальном окне возврата.'
        ],
        answer: 2,
        explanation: 'Двойной возврат и доступ к чужому платежу — это риски Tier-0 с прямым денежным ущербом. Косметику и форматтеры можно проверить за пару минут глазами.'
      },
      {
        q: '2. Коллега предлагает пропустить нагруженные тесты миграции и идемпотентности биллинга, потому что «фича спрятана за feature flag и мы её выключим за 10 секунд». В чём ошибка этого аргумента?',
        options: [
          'Фича-флаг останавливает новый трафик, но не исправляет уже испорченные проводки в БД и не отменяет сломанные миграции или утекшие данные.',
          'Фича-флаги технически не работают в Go-сервисах.',
          'При наличии фича-флага запрещено запускать CI-пайплайн.',
          'Откат флага всегда требует полного перезапуска базы данных.'
        ],
        answer: 0,
        explanation: 'Фича-флаг — отличная страховка для UI и логики чтения, но он не откатывает неконсистентные записи в БД и финансовые дубли.'
      },
      {
        q: '3. Кодинг-агент в большом PR добавил 40 тестов, но при ревью выяснилось, что 32 из них проверяют тривиальный маппер JSON, а на обработке ошибки 500 и отмене заказа тестов нет. Как предотвратить это в следующей задаче?',
        options: [
          'Запретить агенту писать любые тесты и проверять всё вручную.',
          'Увеличить порог line coverage в CI с 80% до 95%.',
          'Перевести проект с Go на динамически типизированный язык.',
          'До кодирования приложить в промпт короткий риск-план: 8–12 Tier-0/Tier-1 инвариантов и явный запрет тратить тесты на тривиальные мапперы.'
        ],
        answer: 3,
        explanation: 'Без приоритизации агент распределяет тесты равномерно по строкам кода. Короткий список инвариантов и явных отсечений направляет генерацию туда, где живёт риск.'
      },
      {
        q: '4. В задаче нужно поменять текст баннера о технических работах и цвет его рамки на странице настроек. Какой уровень верификации адекватен этому изменению?',
        options: [
          'Полный регрессионный прогон 40 E2E-сценариев и нагрузочный тест на 500 RPS.',
          'Типы/линтер, проверка сборки и 2 минуты визуального осмотра на превью-стенде (десктоп и узкий экран) без написания отдельных E2E-тестов.',
          'Поднятие Testcontainers Postgres и Kafka для проверки отображения текста.',
          'Обязательный мутационный тест всех компонентов страницы настроек.'
        ],
        answer: 1,
        explanation: 'Это изменение Tier-2 с минимальным ущербом и риском. Хрупкие автотесты на текст и стили будут стоить дороже, чем редкая правка опечатки.'
      },
      {
        q: '5. Зачем в одностраничном тест-плане PR отдельным пунктом указывать «Чего мы сознательно НЕ тестируем автотестами»?',
        options: [
          'Чтобы ревьюер видел осознанные границы скоупа, а ИИ-агент не раздувал PR десятками малоценных проверок косметики.',
          'Чтобы скрыть от тимлида недоделанную бизнес-логику Tier-0.',
          'Потому что без этого пункта GitLab не позволяет открыть Merge Request.',
          'Чтобы сократить время компиляции Go-бинарника.'
        ],
        answer: 0,
        explanation: 'Явное отсечение превращает «забыли проверить» в прозрачное инженерное решение, которое легко обсудить на ревью до мержа.'
      },
      {
        q: '6. В сервисе доставки изменили одну строчку в SQL-запросе получения накладной, убрав условие <code>AND org_id = $2</code>. Дифф занял 1 строку. Как классифицировать риск такого изменения?',
        options: [
          'Tier-2, потому что изменилась всего одна строка кода.',
          'Tier-1, если запрос выполняется быстрее 10 мс.',
          'Tier-0: размер диффа не отражает риск — удаление фильтра по org_id открывает критическую дыру IDOR (утечка чужих документов).',
          'Риск нулевой, если все существующие happy-path тесты остались зелёными.'
        ],
        answer: 2,
        explanation: 'Ущерб от утечки данных между организациями максимальный (Impact = 5), независимо от того, 1 строка в диффе или 1 000. Happy-path тесты под одним аккаунтом такую дыру не поймают.'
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

    /* 5. Practice Notes button */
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
