window.QA_LESSONS['33-bug-reproduction-and-regression-loop'] = {
  lead: 'Починить продакшен-баг хотфиксом в две строки и закрыть тикет — верный способ снова поймать ту же аварию через два месяца при первом рефакторинге ИИ-агента. Разбираем строгий инженерный протокол после инцидента: минимальный репродюсер, выбор самого дешёвого честного слоя для регрессионного теста, Escape Analysis и закрытие целого класса ошибок в CI.',
  html: `
    <section class="lesson-section">
      <h2 id="regression-law">Железный закон инцидента: хотфикс без теста — отложенный повтор</h2>
      <p>Каждый продакшен-инцидент вы уже оплатили: потерянными транзакциями, временем дежурного и нервами клиентов. Самая дорогая ошибка команды после восстановления сервиса — выдохнуть, замержить срочный хотфикс и побежать к следующей фиче. В репозитории с высокой скоростью релизов (особенно когда код регулярно переписывают кодинг-агенты) незащищённый хотфикс живёт недолго: через пару спринтов агент упростит «странную проверку», про которую нет ни одного падающего теста, и баг триумфально вернётся в продакшен.</p>
      <p>Зрелая инженерная культура превращает каждый сбой в необратимое усиление системы по жёсткому правилу: <strong>ни один фикс продакшен-бага не считается завершённым, пока в репозитории не появится регрессионный тест, который падал на сломанном коде и позеленел только после исправления</strong>. Если инцидент критичный и хотфикс уехал за 5 минут ради спасения выручки, в тот же день открывается обязательный follow-up PR с репродюсером и системным барьером — иначе тикет инцидента не закрывается.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Почему «заклеить конкретный кейс» недостаточно</div>
        <p>Если на продакшене пропустили проверку <code>order.TenantID == auth.TenantID</code> в одной ручке, одного теста на эту ручку мало. Нужно задать главный вопрос Escape Analysis: <em>«Почему наш контур верификации пропустил этот класс ошибок и где ещё в коде живёт такая же дыра?»</em>. Один инцидент обязан закрывать весь класс дефектов — линтером, шаблонным тестом или правилом проверки для агента.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="bug-loop-diagram">Замкнутая петля верификации после инцидента</h2>
      <p>Реакция на баг из прода строится как воспроизводимый шестишаговый конвейер. Кликните по любому шагу на схеме ниже, чтобы увидеть входные артефакты, типичные промахи и выходной результат этапа.</p>

      <div class="widget-card" id="regressionLoopWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Протокол обработки продакшен-бага (от трейса до системного барьера)</div>
            <div class="widget-subtitle">Выберите шаг кликом или клавишей Enter, чтобы разобрать артефакты и критерии завершения</div>
          </div>
          <span class="badge badge-cobalt">Incident → Red Test → Fix → Guardrail</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть шагов замкнутой петли регрессии: сбор артефактов, минимальный репродюсер, красный тест, минимальный фикс, Escape Analysis и системный барьер">
              <defs>
                <marker id="qa33Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">КАЖДЫЙ БАГ ПРОДАКШЕНА УСИЛИВАЕТ КОНТУР ВЕРИФИКАЦИИ НАВСЕГДА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="234" y1="86" x2="274" y2="86" marker-end="url(#qa33Arrow)" />
                <line class="svg-arrow" x1="484" y1="86" x2="524" y2="86" marker-end="url(#qa33Arrow)" />
                <line class="svg-arrow" x1="638" y1="120" x2="638" y2="148" marker-end="url(#qa33Arrow)" />
                <line class="svg-arrow" x1="524" y1="180" x2="484" y2="180" marker-end="url(#qa33Arrow)" />
                <line class="svg-arrow" x1="274" y1="180" x2="234" y2="180" marker-end="url(#qa33Arrow)" />
              </g>

              <g class="svg-node active" data-node="triage" tabindex="0">
                <rect x="28" y="54" width="206" height="64" rx="10" />
                <text class="node-label" x="131" y="81" text-anchor="middle">1. Артефакты прода</text>
                <text class="node-sub" x="131" y="100" text-anchor="middle">trace_id · payload · версия</text>
              </g>

              <g class="svg-node" data-node="repro" tabindex="0">
                <rect x="276" y="54" width="208" height="64" rx="10" />
                <text class="node-label" x="380" y="81" text-anchor="middle">2. Минимальный репродюсер</text>
                <text class="node-sub" x="380" y="100" text-anchor="middle">убрать шум · 1 причина</text>
              </g>

              <g class="svg-node" data-node="redtest" tabindex="0">
                <rect x="526" y="54" width="224" height="64" rx="10" />
                <text class="node-label" x="638" y="81" text-anchor="middle">3. Красный тест на нижнем слое</text>
                <text class="node-sub" x="638" y="100" text-anchor="middle">обязан упасть ДО фикса</text>
              </g>

              <g class="svg-node" data-node="fix" tabindex="0">
                <rect x="526" y="150" width="224" height="62" rx="10" />
                <text class="node-label" x="638" y="176" text-anchor="middle">4. Минимальный фикс</text>
                <text class="node-sub" x="638" y="195" text-anchor="middle">тест зелёный · без лишних правок</text>
              </g>

              <g class="svg-node" data-node="escape" tabindex="0">
                <rect x="276" y="150" width="208" height="62" rx="10" />
                <text class="node-label" x="380" y="176" text-anchor="middle">5. Escape Analysis</text>
                <text class="node-sub" x="380" y="195" text-anchor="middle">почему пропустил CI?</text>
              </g>

              <g class="svg-node" data-node="guardrail" tabindex="0">
                <rect x="28" y="150" width="206" height="62" rx="10" />
                <text class="node-label" x="131" y="176" text-anchor="middle">6. Системный барьер</text>
                <text class="node-sub" x="131" y="195" text-anchor="middle">линтер · контракт · AGENTS.md</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="regressionLoopInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="reproducer-to-guardrail">Кейс целиком: от продакшен-трейса до красного теста и правила в CI</h2>
      <p>Разберём реальный сценарий. После релиза частичных возвратов в биллинге дежурный увидел в логах два параллельных запроса <code>POST /refunds</code> по одному заказу на 1 000 ₽, которые с разницей в 4 мс оба прошли проверку <code>refunded + amount &lt;= total</code> и суммарно вернули клиенту 1 400 ₽. По <code>trace_id</code> видно: оба спана читали строку заказа без блокировки до записи.</p>
      <p><strong>Шаг 1–3:</strong> спускаем воспроизведение на самый дешёвый слой, где сохраняется физика сбоя — не Playwright и не мок репозитория (на моке гонка транзакций не существует!), а барьерный интеграционный тест против реального PostgreSQL (Testcontainers):</p>

      <pre><code>// Регрессионный тест на инцидент INC-412: два параллельных частичных возврата
// не должны в сумме превышать сумму заказа (обязательно падает ДО фикса!)
func TestRefund_ConcurrentPartialRefundsNeverExceedOrderTotal(t *testing.T) {
    ctx := context.Background()
    orderID := seedPaidOrder(t, env.DB, 1000_00) // 1000.00 в копейках

    const workers = 8
    startGate := make(chan struct{})
    var succeeded atomic.Int32
    var wg sync.WaitGroup

    for i := 0; i &lt; workers; i++ {
        wg.Add(1)
        go func(idx int) {
            defer wg.Done()
            &lt;-startGate // отпускаем все горутины одновременно
            err := env.Billing.Refund(ctx, RefundCmd{
                OrderID:        orderID,
                AmountCents:    700_00, // 700 ₽ × 2 = 1400 ₽ &gt; 1000 ₽
                IdempotencyKey: fmt.Sprintf("inc412-%d", idx),
            })
            if err == nil {
                succeeded.Add(1)
            }
        }(i)
    }

    close(startGate)
    wg.Wait()

    require.Equal(t, int32(1), succeeded.Load(), "допустим ровно один возврат на 700 ₽")
    gotRefunded := queryRefundedTotal(t, env.DB, orderID)
    require.LessOrEqual(t, gotRefunded, int64(1000_00), "инвариант: возврат не превышает оплату")
}</code></pre>

      <p><strong>Шаг 4 (фикс):</strong> добавляем <code>SELECT total_cents, refunded_cents FROM orders WHERE id = $1 FOR UPDATE</code> внутри транзакции плюс <code>CHECK (refunded_cents &lt;= total_cents)</code> в миграции БД (защита на уровне самой схемы). Тест переходит из красного в зелёный.</p>
      <p><strong>Шаг 5–6 (Escape Analysis → системный барьер):</strong> почему CI пропустил баг? Потому что в ревью и промптах для ИИ-агентов не было правила проверять денежные мутации на конкурентность. Мы не ограничиваемся одним тестом — добавляем правило Semgrep/линтера и строку в <code>AGENTS.md</code> репозитория:</p>

      <pre><code># Правило в AGENTS.md / чек-лист независимого агента-аудитора:
## Инвариант денежных и количественных списаний (из INC-412)
- Любая операция проверки остатка/лимита перед записью (read-modify-write)
  обязана брать SELECT ... FOR UPDATE (или атомарный UPDATE ... WHERE balance &gt;= $1)
  и подкрепляться CHECK-ограничением в PostgreSQL.
- PR, меняющий баланс, остатки или лимиты промокодов, обязан содержать
  барьерный тест с &gt;= 8 параллельными горутинами против реального PostgreSQL.</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="escape-analysis-lab">Лаборатория: симулятор выбора слоя регрессии и цены повтора</h2>
      <p>Частый соблазн после инцидента — «на всякий случай написать браузерный E2E-тест на этот баг». Если баг жил в парсере дат или SQL-запросе, E2E будет бежать 60 секунд, периодически флейкать и всё равно не закроет родственные граничные случаи. Настройте параметры регрессионного теста ниже и посмотрите, как выбор слоя и добавление системного барьера меняют скорость CI и годовой риск возврата дефекта.</p>

      <div class="widget-card" id="regressionCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор эффективности регрессионной защиты</div>
            <div class="widget-subtitle">Оценка скорости сигнала, риска повторного инцидента за 12 месяцев и стоимости поддержки теста</div>
          </div>
          <span class="badge badge-accent">Regression ROI Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="regPresets">
            <button type="button" class="preset-btn active" data-preset="hotfix-only">Только хотфикс без теста</button>
            <button type="button" class="preset-btn" data-preset="heavy-e2e">Тяжёлый E2E на баг бэкенда</button>
            <button type="button" class="preset-btn" data-preset="right-layer">Нижний честный слой (Unit/Integ)</button>
            <button type="button" class="preset-btn" data-preset="system-shield">Нижний слой + системный барьер</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Время прогона регрессионного теста в CI</span>
                <span class="calc-field-val" id="rSecVal">1 сек</span>
              </span>
              <input type="range" id="rSecInput" min="1" max="120" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Вероятность флейка (нестабильности) теста</span>
                <span class="calc-field-val" id="rFlakeVal">0.0%</span>
              </span>
              <input type="range" id="rFlakeInput" min="0" max="20" step="1" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Широта охвата класса ошибок (1 — один ID, 10 — весь класс)</span>
                <span class="calc-field-val" id="rScopeVal">2 / 10</span>
              </span>
              <input type="range" id="rScopeInput" min="1" max="10" step="1" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Частота правок модуля (PR в месяц, вкл. ИИ-агентов)</span>
                <span class="calc-field-val" id="rChurnVal">12 PR/мес</span>
              </span>
              <input type="range" id="rChurnInput" min="1" max="20" step="1" value="12" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="redVerifiedToggle" />
              <span>Тест реально падал (Red) до фикса и проверяет поведение, а не мок</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="systemBarrierToggle" />
              <span>Добавлен системный барьер (линтер / CHECK БД / правило агента)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Риск возврата бага за год</div>
              <div class="metric-value" id="rRelapseVal">68%</div>
              <div class="metric-hint" id="rRelapseHint">Высокий шанс повторного инцидента</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Затраты времени CI за год</div>
              <div class="metric-value" id="rCiCostVal">2.4 мин</div>
              <div class="metric-hint" id="rCiCostHint">На одном тесте по PR модуля</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Итоговый индекс защиты</div>
              <div class="metric-value" id="rScoreVal">28 / 100</div>
              <div class="metric-hint" id="rScoreHint">Слабая защита от класса ошибок</div>
            </div>
          </div>

          <div class="bar-rows" id="regBars"></div>
          <div class="calc-verdict" id="regVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="layer-selection-matrix">На какой слой сажать регрессионный тест</h2>
      <p>Главное правило Андреаса Целлера и практик Google Testing: <strong>спускайте регрессионный тест на самый быстрый и дешёвый слой, но не ниже точки, где рождается сама причина сбоя</strong>. Переключите вкладки ниже, чтобы видеть чёткие границы между слоями.</p>

      <div class="widget-card" id="regLayerTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Выбор минимального честного слоя для регрессии</div>
            <div class="widget-subtitle">Как избежать и бесполезного мока, и неоправданно тяжёлого E2E</div>
          </div>
          <span class="badge badge-violet">Layer Selection</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="unit-layer">Чистый Unit (1–5 мс)</button>
            <button type="button" class="tab-btn" data-tab="integ-layer">Integration + БД (50–300 мс)</button>
            <button type="button" class="tab-btn" data-tab="contract-layer">Транспорт / Контракт</button>
            <button type="button" class="tab-btn" data-tab="e2e-layer">E2E Playwright (5–20 с)</button>
          </div>

          <div class="tab-panel active" data-panel="unit-layer">
            <p><strong>Когда выбирать:</strong> баг в формуле округления, парсере дат/таймзон, конечном автомате статусов, валидации строк, расчёте скидок или граничном неравенстве (<code>&lt;</code> вместо <code>&lt;=</code>).</p>
            <p><strong>Плюс:</strong> запускается за миллисекунды, нулевые флейки, легко расширить до table-driven набора из 10 соседних границ или property-based теста (<code>rapid</code> / <code>go test -fuzz</code>).</p>
          </div>

          <div class="tab-panel" data-panel="integ-layer">
            <p><strong>Когда выбирать:</strong> баг связан с реальным SQL, <code>NULL</code>, уникальными индексами, гонкой параллельных транзакций, миграцией, дедупликацией Kafka или таймаутом Redis через Toxiproxy.</p>
            <p><strong>Почему не ниже:</strong> спуск до unit-теста с моком репозитория полностью уничтожает физику сбоя — тест пройдёт даже при сломанной блокировке в PostgreSQL.</p>
          </div>

          <div class="tab-panel" data-panel="contract-layer">
            <p><strong>Когда выбирать:</strong> баг возник из-за забытого middleware авторизации (IDOR), неправильного маппинга ошибки в HTTP-статус, сломанной JSON/Protobuf сериализации (<code>omitempty</code> стёр ноль) или несовместимости со старым клиентом.</p>
            <p><strong>Инструмент:</strong> функциональный тест через реальный роутер (<code>httptest.NewServer</code> / <code>bufconn</code>) + правило <code>oasdiff</code>/<code>buf breaking</code> в CI.</p>
          </div>

          <div class="tab-panel" data-panel="e2e-layer">
            <p><strong>Когда выбирать:</strong> баг воспроизводится только в реальном браузере на стыке фронта, бэка и прокси — например, сломанные cookies/CORS, перекрытая CSS-кнопка, потеря фокуса, гонка редиректов OAuth.</p>
            <p><strong>Правило сдержанности:</strong> если фронтенд-баг — ошибка валидации формы или обработки 500-го ответа API, его почти всегда дешевле и стабильнее закрепить в Vitest + MSW, а не раздувать Playwright.</p>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Реальный баг продакшена</th>
              <th>Ошибочный выбор слоя</th>
              <th>Минимальный честный слой</th>
              <th>Системный барьер в CI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Двойной частичный возврат</strong></td>
              <td>Unit с <code>go-sqlmock</code></td>
              <td>Барьерный тест + Testcontainers Postgres</td>
              <td><code>CHECK</code> в БД + правило в <code>AGENTS.md</code></td>
            </tr>
            <tr>
              <td><strong>Опечатка в парсере дат UTC</strong></td>
              <td>Браузерный E2E (60 сек)</td>
              <td>Table-driven Unit (1 мс) + 6 границ</td>
              <td>Fuzz-корпус <code>go test -fuzz</code></td>
            </tr>
            <tr>
              <td><strong>IDOR в новой ручке заказа</strong></td>
              <td>Вызов usecase мимо роутера</td>
              <td>Функциональный <code>httptest</code> через middleware</td>
              <td>Матрица прав AuthZ на каждый роут</td>
            </tr>
            <tr>
              <td><strong>Кнопка скрыта под sticky-баром</strong></td>
              <td>Vitest jsdom (нет CSS-движка)</td>
              <td>Тонкий Playwright + проверка видимости</td>
              <td>Скриншот-чек критичного чекаута</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="regression-traps">Пять ошибок в работе с регрессией после инцидента</h2>
      <p>Неудачно написанный регрессионный тест создаёт иллюзию закрытой дыры и тормозит разработку. Раскройте каждый пункт, чтобы проверять свои пост-инцидентные PR.</p>

      <div class="accordion-list" id="regTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ошибка 1. Написать тест уже после фикса и не проверить, что он падал на старом коде</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Инженер исправил баг, затем попросил ИИ «допиши регрессионный тест», тест сразу зелёный — PR закрыт. Через месяц выясняется, что тест случайно шёл по другой ветке и никогда не воспроизводил исходный дефект. Всегда проверяйте красную фазу: временно откатите одну строчку фикса (или запустите тест на коммите <code>HEAD~1</code>) и убедитесь глазами, что тест падает ровно с той же ошибкой.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 2. Зафиксировать только один конкретный вход вместо класса граничных значений</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>В продакшене упал заказ на сумму <code>0.01</code> в таймзоне <code>UTC+14</code>. Если написать тест ровно на один этот случай, соседние границы (<code>0.00</code>, отрицательная сумма, переход летнего времени) останутся открытыми. Хороший регрессионный тест всегда добавляет таблицу из 4–6 соседних границ или property-инвариант.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 3. Закончить разбор словами «разработчик был невнимателен»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>«Быть внимательнее» не работает как инженерный механизм: люди устают, а ИИ-агенты не обладают внимательностью вообще. Безобвинительный разбор (Blameless Postmortem) всегда ищет системную причину: какой автоматический гейт отсутствовал — проверка контракта, тест IDOR, линтер запрещённых вызовов или <code>CHECK</code>-ограничение в PostgreSQL.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 4. Не обновлять инструкции и чек-листы для ИИ-агентов после инцидента</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>В 2026 году значительную часть кода пишут агенты. Если продакшен упал из-за характерной привычки LLM (например, <code>http.DefaultClient</code> без таймаута или <code>omitempty</code> на обязательном числовом поле), но вы не добавили запрет в линтер и в <code>AGENTS.md</code> репозитория, агент воспроизведёт тот же антипаттерн в следующем новом сервисе уже на следующей неделе.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 5. Сваливать в репродюсер весь контекст продакшена</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Копировать в тест 400-строчный JSON-дамп реального заказа (ещё и с персональными данными клиента!) — плохая идея. Такой тест нечитаем, хрупок при любом изменении схемы и создаёт риск утечки PII в git. Методом дельта-отладки (Delta Debugging Андреаса Целлера) вырезайте из репродюсера всё лишнее, пока не останется 5–10 строк, без которых баг исчезает.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите сильное инженерное решение для каждого шага работы с продакшен-инцидентом и регрессионным контуром.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: разбор последнего реального бага из вашей истории</div>
        <p>Откройте любой продакшен-баг, который ваша команда чинила за последние 2–3 месяца. Ответьте в заметках на четыре вопроса: 1) есть ли на него сейчас в репозитории автоматический регрессионный тест; 2) падал ли этот тест до фикса; 3) на оптимальном ли слое он живёт (не мок и не избыточный E2E); 4) какой системный барьер (линтер, ограничение БД, правило в <code>AGENTS.md</code>) закрыл бы весь класс таких ошибок на будущее.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Andreas Zeller — «Why Programs Fail: A Guide to Systematic Debugging» (2nd ed.)</strong> — научный подход к воспроизведению дефектов, минимизации входов (Delta Debugging) и изоляции корневой причины.</li>
        <li><strong>Google Engineering Practices &amp; Testing Blog — Regression Testing &amp; Test Sizes</strong> — дисциплина обязательных регрессионных тестов и выбор минимального честного слоя проверки.</li>
        <li><strong>John Allspaw — «Blameless PostMortems and a Just Culture» (Etsy Engineering)</strong> — почему фокус на системных барьерах вместо поиска виновных снижает частоту повторных инцидентов.</li>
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

    /* 1. Interactive Regression Loop SVG */
    const loopNodes = {
      triage: {
        title: '1. Сбор артефактов продакшена (до очистки кэша и логов)',
        badge: 'Факты вместо догадок',
        desc: 'Соберите точные координаты сбоя: trace_id, git_sha версии, анонимизированный входной запрос, последовательность событий во времени и состояние записи в БД. Не начинайте гадать по коду без сохранённых фактов.',
        leftLabel: 'Что обязательно сохранить',
        leftVal: 'Точное время сбоя, версия релиза, trace_id, входные параметры (без PII) и текст/код ошибки из лога.',
        rightLabel: 'Если пропустить',
        rightVal: 'После отката или ротации логов контекст исчезнет, и баг превратится в «не воспроизводится локально».'
      },
      repro: {
        title: '2. Минимальный репродюсер (Delta Debugging)',
        badge: 'Убрать весь лишний шум',
        desc: 'Сократите сценарий воспроизведения до минимального набора условий, при котором баг стабильно проявляется. Уберите лишние поля JSON, несвязанные сервисы и случайные данные.',
        leftLabel: 'Критерий готовности',
        leftVal: 'Детерминированное падение 10 из 10 раз (для гонок — через барьер Start Gate и -race/-count=20).',
        rightLabel: 'Чего избегать',
        rightVal: 'Тянуть в репозиторий реальные дампы прод-БД с персональными данными или гигантские фикстуры на 500 строк.'
      },
      redtest: {
        title: '3. Красный тест на самом дешёвом честном слое',
        badge: 'Red перед Green',
        desc: 'Выберите самый быстрый слой, на котором сохраняется физика бага (Unit для логики, Testcontainers для SQL/гонок, httptest для AuthZ, Playwright только для браузерных стыков). Запустите тест на сломанном коде и зафиксируйте падение.',
        leftLabel: 'Зачем красная фаза обязательна',
        leftVal: 'Она доказывает, что тест действительно ловит именно этот сбой, а не зелёный по случайности.',
        rightLabel: 'Дополнительный шаг',
        rightVal: 'Сразу добавьте 3–5 соседних граничных значений, чтобы закрыть не один ID, а окрестность дефекта.'
      },
      fix: {
        title: '4. Минимальный фикс без попутного рефакторинга',
        badge: 'Изолированный PR',
        desc: 'Внесите точечное исправление корневой причины, убедитесь, что новый тест стал зелёным и не сломал остальной сьют. Крупный рефакторинг вокруг выносите в отдельный PR, чтобы не вносить новые риски в хотфикс.',
        leftLabel: 'Признак хорошего фикса',
        leftVal: 'Понятно за 2 минуты на ревью, почему старое поведение ломалось, а новое соблюдает инвариант.',
        rightLabel: 'Опасность',
        rightVal: 'Лечить симптом костылём (например, игнорировать ошибку вместо устранения гонки транзакций).'
      },
      escape: {
        title: '5. Escape Analysis: «Почему CI и ревью это пропустили?»',
        badge: 'Системный разбор без поиска виновных',
        desc: 'Честный ответ на вопрос о дыре в контуре: почему дефект прошёл типы, unit, integration, аудит и канарейку? Возможно, репозиторий был замокан, отсутствовал тест прав доступа или не было алерта на 4xx.',
        leftLabel: 'Типичные находки',
        leftVal: 'Мок скрыл SQL-баг; не было барьерного теста на конкурентность; агент подгонял тест под свой код.',
        rightLabel: 'Неправильный ответ',
        rightVal: '«Нужно внимательнее смотреть PR» — это не чинит процесс и не остановит следующий инцидент.'
      },
      guardrail: {
        title: '6. Системный барьер против всего класса ошибок',
        badge: 'Защита на будущее',
        desc: 'Превратите вывод Escape Analysis в автоматический предохранитель: правило линтера (golangci-lint / Semgrep), ограничение CHECK/UNIQUE в БД, контрактный гейт или конкретное правило в AGENTS.md для кодинг-агентов.',
        leftLabel: 'Сильные барьеры',
        leftVal: 'Запрет http.DefaultClient линтером, CHECK-ограничение на отрицательный остаток, автопроверка IDOR на каждый новый роут.',
        rightLabel: 'Итог петли',
        rightVal: 'Весь класс ошибок перестаёт долетать до продакшена даже при быстрой генерации кода агентами.'
      }
    };

    const inspectorEl = rootEl.querySelector('#regressionLoopInspector');
    const svgNodes = rootEl.querySelectorAll('#regressionLoopWidget .svg-node');

    function selectLoopNode(key) {
      const d = loopNodes[key] || loopNodes.triage;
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
      n.addEventListener('click', () => selectLoopNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectLoopNode(n.dataset.node);
        }
      });
    });
    selectLoopNode('triage');

    /* 2. Interactive Regression ROI & Relapse Risk Calculator */
    const presets = {
      'hotfix-only': { sec: 1, flakeHalf: 0, scope: 1, churn: 12, redVerified: false, barrier: false },
      'heavy-e2e': { sec: 75, flakeHalf: 8, scope: 4, churn: 10, redVerified: true, barrier: false },
      'right-layer': { sec: 3, flakeHalf: 1, scope: 7, churn: 12, redVerified: true, barrier: false },
      'system-shield': { sec: 2, flakeHalf: 0, scope: 9, churn: 14, redVerified: true, barrier: true }
    };

    const secInput = rootEl.querySelector('#rSecInput');
    const flakeInput = rootEl.querySelector('#rFlakeInput');
    const scopeInput = rootEl.querySelector('#rScopeInput');
    const churnInput = rootEl.querySelector('#rChurnInput');
    const redVerifiedToggle = rootEl.querySelector('#redVerifiedToggle');
    const systemBarrierToggle = rootEl.querySelector('#systemBarrierToggle');

    const secVal = rootEl.querySelector('#rSecVal');
    const flakeVal = rootEl.querySelector('#rFlakeVal');
    const scopeVal = rootEl.querySelector('#rScopeVal');
    const churnVal = rootEl.querySelector('#rChurnVal');

    const relapseVal = rootEl.querySelector('#rRelapseVal');
    const relapseHint = rootEl.querySelector('#rRelapseHint');
    const ciCostVal = rootEl.querySelector('#rCiCostVal');
    const ciCostHint = rootEl.querySelector('#rCiCostHint');
    const scoreVal = rootEl.querySelector('#rScoreVal');
    const scoreHint = rootEl.querySelector('#rScoreHint');
    const barsEl = rootEl.querySelector('#regBars');
    const verdictEl = rootEl.querySelector('#regVerdict');
    const presetBtns = rootEl.querySelectorAll('#regPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const sec = Number(secInput.value);
      const flakePct = Number(flakeInput.value) / 2; // 0.0% .. 10.0%
      const scope = Number(scopeInput.value);
      const churn = Number(churnInput.value);
      const redVerified = redVerifiedToggle.checked;
      const hasBarrier = systemBarrierToggle.checked;

      secVal.textContent = `${sec} ${pluralRu(sec, ['секунда', 'секунды', 'секунд'])}`;
      flakeVal.textContent = `${flakePct.toFixed(1)}%`;
      scopeVal.textContent = `${scope} / 10`;
      churnVal.textContent = `${churn} PR/мес`;

      // Annual PRs touching this module (assume ~2 CI runs per PR)
      const annualRuns = churn * 12 * 2;
      const annualCiMin = (annualRuns * sec) / 60;
      const annualFlakeBreaks = Math.round(annualRuns * (flakePct / 100));

      // Probability of same or sibling bug relapsing over 12 months
      const baseAnnualExposure = 1 - Math.pow(0.96, churn * 1.4); // 0.05..0.70
      let protectionFactor = 0.08;
      if (redVerified) {
        protectionFactor = 0.45 + (scope / 10) * 0.35 - Math.min(0.25, flakePct * 0.03);
      } else {
        protectionFactor = 0.1 + (scope / 10) * 0.15;
      }
      if (hasBarrier) {
        protectionFactor = Math.min(0.96, protectionFactor + 0.24);
      }
      const relapsePct = clamp(Math.round(baseAnnualExposure * (1 - protectionFactor) * 100), 2, 92);

      // Speed & reliability scores
      const speedScore = clamp(Math.round(100 - Math.max(0, sec - 3) * 0.85), 10, 99);
      const stabilityScore = clamp(Math.round(100 - flakePct * 11), 8, 100);
      const classDefense = clamp(Math.round((100 - relapsePct) * 0.6 + (hasBarrier ? 25 : 0) + (redVerified ? 12 : -8)), 8, 98);
      const totalIndex = clamp(Math.round(classDefense * 0.55 + speedScore * 0.2 + stabilityScore * 0.25), 5, 98);

      relapseVal.textContent = `${relapsePct}%`;
      relapseHint.textContent =
        relapsePct <= 10
          ? 'Минимальный риск возврата'
          : relapsePct <= 30
          ? 'Умеренный риск родственного бага'
          : 'Высокий шанс повторного инцидента';

      ciCostVal.textContent = annualCiMin >= 60 ? `${(annualCiMin / 60).toFixed(1)} ч/год` : `${annualCiMin.toFixed(1)} мин/год`;
      ciCostHint.textContent =
        annualFlakeBreaks > 3
          ? `~${annualFlakeBreaks} ${pluralRu(annualFlakeBreaks, ['ложное падение', 'ложных падения', 'ложных падений'])} CI в год`
          : `На ${annualRuns} ${pluralRu(annualRuns, ['прогоне', 'прогонах', 'прогонах'])} модуля в год`;

      scoreVal.textContent = `${totalIndex} / 100`;
      scoreHint.textContent =
        totalIndex >= 80
          ? 'Эталонная регрессионная петля'
          : totalIndex >= 55
          ? 'Рабочий тест, но есть слабая ось'
          : 'Слабая или слишком дорогая защита';

      const rows = [
        { label: 'Защита от класса багов', val: classDefense, note: `${100 - relapsePct}% без повтора` },
        { label: 'Скорость CI-сигнала', val: speedScore, note: `${sec} с на прогон` },
        { label: 'Стабильность (без флейков)', val: stabilityScore, note: `${flakePct.toFixed(1)}% флейк` }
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

      let verdict = '';
      if (!redVerified) {
        verdict = `<strong>Иллюзия закрытого инцидента:</strong> без проверки красной фазы на реальном слое риск возврата дефекта за год держится на уровне ~${relapsePct}% при ${churn} PR в месяц. Обязательно воспроизведите падение ДО фикса и уберите поддельные моки.`;
      } else if (sec >= 30 || flakePct >= 2.5) {
        verdict = `<strong>Завышенный слой теста:</strong> ${sec} ${pluralRu(sec, ['секунда', 'секунды', 'секунд'])} и ${flakePct.toFixed(1)}% флейков съедят ${ciCostVal.textContent} и дадут ~${annualFlakeBreaks} ${pluralRu(annualFlakeBreaks, ['ложный сбой', 'ложных сбоя', 'ложных сбоев'])} в год — команду потянет пропустить или удалить такой тест. Спустите проверку на unit/integration слой.`;
      } else if (hasBarrier && scope >= 7) {
        verdict = `<strong>Сильная системная петля (${totalIndex}/100):</strong> быстрый детерминированный тест (${sec} с, ${flakePct.toFixed(1)}% флейка) плюс системный барьер снижают годовой риск повтора до ~${relapsePct}% даже при высокой частоте правок (${churn} PR/мес).`;
      } else {
        verdict = `<strong>Хороший локальный тест, но класс ошибок ещё открыт:</strong> добавьте системный барьер (линтер, ограничение схемы БД или правило в <code>AGENTS.md</code>) и расширьте таблицу граничных значений, чтобы закрыть соседние модули.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [secInput, flakeInput, scopeInput, churnInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [redVerifiedToggle, systemBarrierToggle].forEach((el) => {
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
        secInput.value = p.sec;
        flakeInput.value = p.flakeHalf;
        scopeInput.value = p.scope;
        churnInput.value = p.churn;
        redVerifiedToggle.checked = p.redVerified;
        systemBarrierToggle.checked = p.barrier;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Layer Selection Tabs */
    const tabBtns = rootEl.querySelectorAll('#regLayerTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#regLayerTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#regTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. В продакшене обнаружили баг: при двух одновременных запросах <code>POST /refunds</code> можно вернуть сумму больше оплаты из-за отсутствия <code>SELECT FOR UPDATE</code>. На каком слое писать регрессионный тест?',
        options: [
          'Unit-тест с <code>go-sqlmock</code>, проверяющий, что SQL содержит слово <code>UPDATE</code>.',
          'Браузерный E2E-тест в Playwright, кликающий кнопку возврата один раз.',
          'Барьерный интеграционный тест против реального PostgreSQL (Testcontainers) с параллельными горутинами и проверкой итогового инварианта в БД.',
          'Ручная заметка в Confluence с просьбой не нажимать кнопку дважды.'
        ],
        answer: 2,
        explanation: 'Физика гонки транзакций существует только в реальной СУБД при параллельных запросах. Мок SQL её не воспроизведёт, а одиночный браузерный клик пройдёт зелёным даже со сломанным кодом.'
      },
      {
        q: '2. Разработчик починил баг округления НДС, а потом добавил unit-тест — тот сразу прошёл зелёным. Почему ревьювер просит проверить «красную фазу»?',
        options: [
          'Без проверки падения теста на сломанном коде (до фикса) нет доказательства, что тест вообще затрагивает багнутую ветку и защитит от регрессии.',
          'Потому что CI не принимает тесты без хотя бы одного падения в истории git.',
          'Потому что компилятор Go требует минимум одну ошибку при сборке.',
          'Чтобы увеличить время прохождения пайплайна.'
        ],
        answer: 0,
        explanation: 'Тест, который никогда не падал, может тестировать не ту ветку или проверять слишком слабое условие. Подтверждённый переход Red → Green — обязательный признак честного репродюсера.'
      },
      {
        q: '3. Из-за опечатки в парсере заголовка <code>X-Forwarded-For</code> в Go-утилите упал сервис. Коллега предлагает написать регрессионный E2E-тест на Playwright, поднимающий весь стек. Что лучше ответить?',
        options: [
          'Согласиться: чем выше слой теста, тем всегда лучше.',
          'Спустить регрессию на самый дешёвый честный слой — table-driven unit-тест парсера (1 мс, 0% флейков) плюс 5 граничных строк с пробелами, IPv6 и пустым заголовком.',
          'Вообще не писать тест, потому что это мелкая опечатка.',
          'Написать 30-минутный нагрузочный тест в k6.'
        ],
        answer: 1,
        explanation: 'Причина бага целиком локализована в чистой функции парсинга. Table-driven unit-тест проверит десяток граничных форматов за 1 мс без хрупкости браузера.'
      },
      {
        q: '4. Какой главный результат этапа Escape Analysis после продакшен-инцидента?',
        options: [
          'Поиск сотрудника, который нажал кнопку Merge.',
          'Удаление всех тестов, которые не поймали этот баг.',
          'Увеличение числа ручных согласований перед релизом с одного до пяти.',
          'Ответ на вопрос «почему контур верификации пропустил этот класс ошибок» и добавление системного барьера (линтер, ограничение БД, контракт, правило для агентов).'
        ],
        answer: 3,
        explanation: 'Системный барьер (например, правило линтера, CHECK-ограничение БД или пункт чек-листа агента) предотвращает повторение всего класса ошибок по всему репозиторию, а не только в одном файле.'
      },
      {
        q: '5. В тикете инцидента приложен 350-строчный JSON-запрос реального клиента с именем, телефоном и 40 полями. Как правильно превратить его в регрессионный тест?',
        options: [
          'Обезличить данные и методом минимизации (Delta Debugging) сократить вход до минимальных 3–5 полей, без которых дефект перестаёт воспроизводиться.',
          'Закоммитить исходный 350-строчный JSON с телефоном клиента прямо в <code>testdata/</code>.',
          'Перевести JSON в скриншот и приложить к README.',
          'Тестировать напрямую по живой базе продакшена по этому <code>user_id</code>.'
        ],
        answer: 0,
        explanation: 'Минимизированный и обезличенный репродюсер не сливает PII в git, сразу объясняет читателю суть бага и не ломается при изменении несвязанных полей схемы.'
      },
      {
        q: '6. После инцидента, где ИИ-агент сгенерировал новый HTTP-клиент через <code>http.DefaultClient</code> без таймаута и положил сервис, вы починили клиент и добавили тест с Toxiproxy. Какой второй шаг закроет эту проблему для будущих PR агентов?',
        options: [
          'Устно попросить команду помнить про таймауты.',
          'Запретить использование Go-клиентов для внешних API.',
          'Добавить правило линтера (Semgrep / golangci-lint forbidigo) на запрет <code>http.DefaultClient</code> в CI и зафиксировать стандарт конструктора HTTP-клиента в <code>AGENTS.md</code>.',
          'Отключить таймауты на API Gateway.'
        ],
        answer: 2,
        explanation: 'Автоматический запрет в CI плюс явное правило в инструкции репозитория гарантируют, что ни новый разработчик, ни кодинг-агент больше не внесут клиент без таймаута.'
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
