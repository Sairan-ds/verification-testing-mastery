window.QA_LESSONS['04-testing-trophy-vs-pyramid'] = {
  lead: 'Классическую пирамиду Майка Кона нарисовали в 2009 году для монолитов с тяжёлой базой и медленным Selenium. В современных Go-микросервисах и SPA 80% реальных багов живёт на стыках, а не внутри изолированных функций. Разбираем, когда побеждает Пирамида, когда — Трофей Доддса или Соты Spotify, и как провести границу между solitary и sociable тестами.',
  html: `
    <section class="lesson-section">
      <h2 id="pyramid-history-and-failure">Почему пирамида 2009 года часто вредит веб-сервисам</h2>
      <p>В 2009 году поднять PostgreSQL на ноутбуке или в CI ради одного прогона тестов было больно, а браузерный Selenium падал на каждом втором клике. Поэтому Майк Кон сформулировал разумный для своего времени принцип: 70% изолированных unit-тестов, 20% интеграционных и 10% UI/E2E. Проблема в том, что многие команды превратили эвристику в догму.</p>
      <p>Типичный Go-сервис в 2026 году — это не компилятор и не 3D-движок. Он принимает HTTP или gRPC, валидирует права, читает и обновляет 3 таблицы в PostgreSQL, публикует событие в Kafka и отдаёт JSON. Если загнать такой сервис в пропорцию «70% изолированных unit-тестов», команда вынуждена мокать базу, роутер, сериализатор и шину сообщений. В итоге тесты проверяют клей между выдуманными заглушками, а реальные продакшен-сбои — битый SQL, сломанный <code>UNIQUE</code>, забытый <code>omitempty</code>, 500 вместо 409 и гонка транзакций — спокойно пролетают мимо.</p>
      <p>Вторая крайность не лучше: устав от бесполезных моков, команда переносит все проверки в 300 браузерных E2E-тестов («рожок мороженого»). CI начинает идти 40 минут и краснеть от флейков на каждом втором PR. Ответ современной инженерии — <strong>выбирать форму тестового портфеля под архитектуру конкретного сервиса</strong>: Трофей тестирования (Kent C. Dodds) для веба и Соты (Testing Honeycomb от Spotify) для микросервисов.</p>
      <p>На практике перелом наступает в тот момент, когда команда начинает считать <strong>доходность каждого слоя</strong>: сколько реальных продакшен-инцидентов он предотвратил за последний квартал на одну минуту прогона CI. В типичном Go-сервисе 15 интеграционных тестов с реальным Postgres за 35 секунд закрывают в 5 раз больше реальных багов, чем 180 изолированных мок-тестов. А 10 стабильных Playwright-сценариев за 2 минуты дают больше уверенности на релизе, чем 200 хрупких браузерных проверок, которые команда всё равно перезапускает вслепую.</p>
      <p>Поэтому вопрос «какой процент unit-тестов должен быть в проекте» лишён смысла без контекста. У тарифного движка без БД здоровая доля unit-тестов — 65%, у CRUD-микросервиса — 15–20%, а у API-шлюза — ещё меньше.</p>
    </section>

    <section class="lesson-section">
      <h2 id="models-compared">Пирамида, Трофей и Соты: анатомия слоёв</h2>
      <p>У всех трёх моделей одна цель — максимум уверенности за минимум времени CI. Они расходятся лишь в том, какой слой несёт основную нагрузку. В Трофее и Сотах центр тяжести смещён в <strong>интеграционные тесты на реальных границах</strong> (Testcontainers на бэке, Testing Library + MSW на фронте), опирающиеся на сильную статическую типизацию снизу и тонкий слой E2E сверху.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Модель</th>
              <th>Главный рабочий слой</th>
              <th>Для какого сервиса идеальна</th>
              <th>Где даёт сбой при слепом копировании</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Пирамида Кона (2009)</strong></td>
              <td class="mono">Unit (60–70%)</td>
              <td>Компиляторы, тарифные и биллинговые движки, библиотеки парсинга и маршрутизации.</td>
              <td>В CRUD-микросервисах рождает сотни хрупких моков поверх БД и пропускает ошибки SQL.</td>
            </tr>
            <tr>
              <td><strong>Соты Spotify (Honeycomb)</strong></td>
              <td class="mono">Integration (55–65%)</td>
              <td>Go-микросервисы, API-сервисы с PostgreSQL, Redis, Kafka и внешними вебхуками.</td>
              <td>Без чистых unit-тестов на сложное ядро прогон 50 комбинаций тарифа через БД будет излишне медленным.</td>
            </tr>
            <tr>
              <td><strong>Трофей Доддса (Trophy)</strong></td>
              <td class="mono">Static + Integration (50–60%)</td>
              <td>Современные SPA (React/Vue/TypeScript) и full-stack веб-приложения.</td>
              <td>Если забыть про строгие контракты API, MSW начнёт возвращать устаревшие JSON, которых нет на бэке.</td>
            </tr>
            <tr>
              <td><strong>Антипаттерн «Мороженое»</strong></td>
              <td class="mono">E2E + ручной QA (70%+)</td>
              <td>Ни для какого production-сервиса (кроме однодневного прототипа).</td>
              <td>CI идёт 30–60 минут, флейкает на каждом втором PR и сжигает доверие команды.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="widget-card" id="trophyDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Карта слоёв современного контура (Трофей / Соты)</div>
            <div class="widget-subtitle">Кликните по любому слою (или нажмите Enter), чтобы увидеть его зону ответственности и цену прогона</div>
          </div>
          <span class="badge badge-cobalt">Static → Integration → E2E</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 250" role="img" aria-label="Слои тестирования от статики и типов до интеграции, контрактов и тонкого E2E">
              <defs>
                <marker id="qa04Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ЧЕМ ВЫШЕ СЛОЙ — ТЕМ ШИРЕ ОХВАТ СТЫКОВ И ВЫШЕ ЦЕНА ПРОГОНА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="390" y1="184" x2="390" y2="156" marker-end="url(#qa04Arrow)" />
                <line class="svg-arrow" x1="250" y1="120" x2="250" y2="94" marker-end="url(#qa04Arrow)" />
                <line class="svg-arrow" x1="530" y1="120" x2="530" y2="94" marker-end="url(#qa04Arrow)" />
                <line class="svg-arrow" x1="322" y1="68" x2="354" y2="68" marker-end="url(#qa04Arrow)" />
                <line class="svg-arrow" x1="458" y1="68" x2="426" y2="68" marker-end="url(#qa04Arrow)" />
              </g>

              <g class="svg-node" data-node="e2e" tabindex="0">
                <rect x="356" y="42" width="68" height="48" rx="9" />
                <text class="node-label" x="390" y="64" text-anchor="middle">E2E</text>
                <text class="node-sub" x="390" y="80" text-anchor="middle">5–10%</text>
              </g>

              <g class="svg-node" data-node="contracts" tabindex="0">
                <rect x="460" y="42" width="276" height="48" rx="9" />
                <text class="node-label" x="598" y="64" text-anchor="middle">Контракты (OpenAPI / Buf / Pact)</text>
                <text class="node-sub" x="598" y="80" text-anchor="middle">Стыки между сервисами и старыми клиентами</text>
              </g>

              <g class="svg-node" data-node="unit" tabindex="0">
                <rect x="44" y="42" width="276" height="48" rx="9" />
                <text class="node-label" x="182" y="64" text-anchor="middle">Чистые Unit (алгоритмы и FSM)</text>
                <text class="node-sub" x="182" y="80" text-anchor="middle">15–30% · без моков БД · &lt; 5 мс</text>
              </g>

              <g class="svg-node active" data-node="integration" tabindex="0">
                <rect x="44" y="106" width="692" height="48" rx="10" />
                <text class="node-label" x="390" y="128" text-anchor="middle">Интеграционный слой (Ядро Трофея и Сот · 45–65%)</text>
                <text class="node-sub" x="390" y="144" text-anchor="middle">Go: HTTP/Kafka → Usecase → Real Postgres (Testcontainers) · Web: Vitest + Testing Library + MSW</text>
              </g>

              <g class="svg-node" data-node="static" tabindex="0">
                <rect x="44" y="186" width="692" height="36" rx="8" />
                <text class="node-label" x="390" y="209" text-anchor="middle">Фундамент: строгие типы Go / TypeScript, линтеры (golangci-lint, ESLint), генерация схем</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="trophyInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="solitary-vs-sociable">Solitary против Sociable: что на самом деле называется «юнитом»</h2>
      <p>Споры вокруг «unit vs integration» десятилетиями шли по кругу из-за подмены понятий. Мартин Фаулер чётко разделил два стиля:</p>
      <ul>
        <li><strong>Solitary (изолированный) тест:</strong> «юнитом» считают один класс или одну функцию, а всех её соседей заменяют моками. Любое разбиение функции на две или перенос метода между структурами ломает тесты.</li>
        <li><strong>Sociable (общительный) тест:</strong> «юнитом» считают <strong>единицу поведения</strong> (например, сценарий «создать заказ с промокодом»). Тест вызывает публичный вход модуля и прогоняет реальных внутренних коллабораторов, подменяя только неуправляемую внешнюю сеть.</li>
      </ul>
      <p>Для инженера, работающего с ИИ, разница колоссальна. Sociable-тест привязан к контракту поведения: вы можете переписать внутреннюю структуру сервиса хоть трижды, и тест останется зелёным, пока поведение верно. Сравните два подхода на одном сценарии Go:</p>

      <pre><code>// Go: ПЛОХО (Solitary с моками) — хрупко и не проверяет SQL/валидацию вместе
func TestCreateOrder_SolitaryBrittle(t *testing.T) {
    repo := mocks.NewOrderRepo(t)
    promo := mocks.NewPromoRepo(t)
    promo.EXPECT().FindByCode(mock.Anything, "SALE10").Return(&amp;Promo{Pct: 10}, nil).Once()
    repo.EXPECT().Save(mock.Anything, mock.Anything).Return(nil).Once()

    svc := NewOrderService(repo, promo)
    _, err := svc.Create(context.Background(), CreateOrderCmd{Amount: 1000, Promo: "SALE10"})
    require.NoError(t, err)
}

// Go: ХОРОШО (Sociable Integration) — полный путь HTTP -&gt; Usecase -&gt; реальный Postgres
func TestCreateOrder_SociableAPI(t *testing.T) {
    env := newTestEnv(t) // реальный chi-роутер + общий Testcontainers Postgres
    env.SeedPromo("SALE10", 10, 1) // лимит 1 использование

    resp := env.PostJSON("/api/v1/orders", CreateOrderReq{AmountCents: 10000, Promo: "SALE10"}, env.UserToken)
    if resp.StatusCode != http.StatusCreated {
        t.Fatalf("status=%d, body=%s", resp.StatusCode, resp.Body)
    }
    var got OrderResp
    decodeJSON(t, resp.Body, &amp;got)
    if got.TotalCents != 9000 {
        t.Fatalf("got total=%d, want 9000", got.TotalCents)
    }
    // Проверяем реальный побочный эффект в БД: лимит списался
    if left := env.QueryPromoUsesLeft("SALE10"); left != 0 {
        t.Fatalf("promo limit not decremented: left=%d", left)
    }
}</code></pre>

      <p>Тот же принцип на фронтенде (TypeScript): вместо тестирования внутреннего хука <code>useCheckoutState</code> в вакууме мы рендерим реальную форму с провайдерами, перехватываем только границу HTTP через MSW и действуем как пользователь:</p>

      <pre><code>// TypeScript (Vitest + Testing Library + MSW): Sociable-тест компонента + стора + API-клиента
it('applies valid promo code and recalculates checkout total', async () =&gt; {
  server.use(
    http.post('/api/v1/orders/preview', async ({ request }) =&gt; {
      const body = await request.json() as { promo?: string };
      return body.promo === 'SALE10'
        ? HttpResponse.json({ total_cents: 9000, discount_cents: 1000 })
        : HttpResponse.json({ error: 'unknown promo' }, { status: 422 });
    }),
  );

  renderWithProviders(&lt;CheckoutPage initialAmountCents={10000} /&gt;);
  const user = userEvent.setup();

  await user.type(screen.getByLabelText(/промокод/i), 'SALE10');
  await user.click(screen.getByRole('button', { name: /применить/i }));

  expect(await screen.findByText(/90,00 ₽/)).toBeInTheDocument();
  expect(screen.getByText(/-10,00 ₽/)).toBeInTheDocument();
});</code></pre>

      <p>Один такой тест проверяет сразу валидацию поля, состояние загрузки, реальный формат JSON-запроса, обработку ответа, пересчёт в сторе и рендер итоговой суммы — и при этом не ломается, если вы завтра замените Zustand на React Query.</p>
    </section>

    <section class="lesson-section">
      <h2 id="layer-mix-lab">Калькулятор пропорции слоёв под профиль сервиса</h2>
      <p>Не существует одной «правильной» пропорции для всех репозиториев. Библиотеке парсинга формул нужна классическая пирамида, CRUD-микросервису на Go — Соты Spotify, а клиентскому приложению — Трофей. Подберите профиль ниже и посмотрите на рекомендуемое распределение слоёв и выигрыш во времени CI по сравнению с E2E-конусом.</p>

      <div class="widget-card" id="trophyCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конструктор тестовой архитектуры сервиса</div>
            <div class="widget-subtitle">Подберите характеристики системы — модель рассчитает форму сьюта и скорость CI</div>
          </div>
          <span class="badge badge-accent">Layer Mix Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="trophyPresets">
            <button type="button" class="preset-btn active" data-preset="crud-go">Go CRUD + Postgres</button>
            <button type="button" class="preset-btn" data-preset="pricing-engine">Тарифный / биллинг-движок</button>
            <button type="button" class="preset-btn" data-preset="spa-checkout">Веб-админка / SPA-чекаут</button>
            <button type="button" class="preset-btn" data-preset="gateway-bff">API Gateway / Kafka BFF</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Сложность чистой бизнес-логики (формулы, FSM)</span>
                <span class="calc-field-val" id="logicVal">30%</span>
              </span>
              <input type="range" id="logicInput" min="10" max="90" step="10" value="30" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Плотность I/O и стыков (БД, Kafka, API)</span>
                <span class="calc-field-val" id="ioVal">80%</span>
              </span>
              <input type="range" id="ioInput" min="10" max="90" step="10" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Интерактивность пользовательского UI</span>
                <span class="calc-field-val" id="uiVal">10%</span>
              </span>
              <input type="range" id="uiInput" min="0" max="90" step="10" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Критичных сквозных путей выручки</span>
                <span class="calc-field-val" id="pathsVal">6 путей</span>
              </span>
              <input type="range" id="pathsInput" min="2" max="24" step="2" value="6" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="contractGateToggle" checked />
              <span>Включён контрактный гейт в CI (<code>oasdiff</code> / <code>buf</code>)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="sharedContainerToggle" checked />
              <span>Общий контейнер Testcontainers на пакет (старт 1 раз)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Оптимальная модель</div>
              <div class="metric-value" id="modelShapeVal">Соты (Honeycomb)</div>
              <div class="metric-hint" id="modelShapeHint">Фокус на реальной интеграции</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Прогноз CI на PR</div>
              <div class="metric-value" id="suiteTimeVal">2.4 мин</div>
              <div class="metric-hint" id="suiteTimeHint">В 6.5 раза быстрее E2E-конуса</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Тонкий слой E2E</div>
              <div class="metric-value" id="e2eCapVal">6 тестов</div>
              <div class="metric-hint" id="e2eCapHint">Только главные пути стыка</div>
            </div>
          </div>

          <div class="bar-rows" id="trophyBars"></div>
          <div class="calc-verdict" id="trophyVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="service-profiles-tabs">Профиль сервиса → идеальный набор инструментов</h2>
      <p>Переключите вкладки, чтобы увидеть конкретную раскладку слоёв для четырёх самых частых типов сервисов в современной разработке.</p>

      <div class="widget-card" id="profilesTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Матрица «Тип сервиса → целевая форма и стек проверок»</div>
            <div class="widget-subtitle">Что проверять на каждом слое и где чаще всего перегибают палку</div>
          </div>
          <span class="badge badge-violet">4 Service Profiles</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="crud">Go CRUD-сервис</button>
            <button type="button" class="tab-btn" data-tab="engine">Алгоритмическое ядро</button>
            <button type="button" class="tab-btn" data-tab="spa">Фронтенд SPA</button>
            <button type="button" class="tab-btn" data-tab="bff">BFF / Kafka-оркестратор</button>
          </div>

          <div class="tab-panel active" data-panel="crud">
            <p><strong>Форма: Соты Spotify (60% Integration · 20% Unit · 15% Contracts · 5% E2E).</strong></p>
            <p>Основная масса багов сидит в SQL, миграциях, уникальных индексах, правах доступа и маппинге ошибок HTTP. Тестируйте через <code>httptest.NewServer</code> и общий контейнер Testcontainers Postgres; чистые unit-тесты оставляйте только для сложной валидации и переходов FSM.</p>
          </div>

          <div class="tab-panel" data-panel="engine">
            <p><strong>Форма: Классическая Пирамида (60% Unit · 25% Integration · 10% Property/Fuzz · 5% E2E).</strong></p>
            <p>Когда в ядре десятки формул тарификации, маршрутизации или расчёта налогов, чистые table-driven unit-тесты и fuzzing (<code>go test -fuzz</code>) ловят 80% дефектов за миллисекунды. Интеграция проверяет лишь сохранение результатов и конкурентную запись.</p>
          </div>

          <div class="tab-panel" data-panel="spa">
            <p><strong>Форма: Testing Trophy (15% Unit · 55% Component Integration + MSW · 15% Static/Types · 15% Playwright E2E).</strong></p>
            <p>Юнит-тесты — только на чистые утилиты (форматирование денег, парсинг фильтров, валидаторы). Основная защита — Vitest + Testing Library + MSW для всех состояний экрана (Loading, Empty, 422, 500) плюс 8–15 ключевых путей в Playwright.</p>
          </div>

          <div class="tab-panel" data-panel="bff">
            <p><strong>Форма: Контрактно-интеграционные Соты (50% Integration + WireMock/Kafka · 30% Contracts · 15% Unit · 5% E2E).</strong></p>
            <p>Оркестратор почти не содержит формул, зато постоянно падает от таймаутов, битых JSON, ретраев и смены схем соседей. Обязательны <code>oasdiff</code>/<code>buf breaking</code>, тесты консьюмеров с транспортного слоя и эмуляция 429/502/таймаутов внешних API.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-layer-blindness">Почему ИИ по умолчанию строит «лепёшку» из моков</h2>
      <p>Если не указать кодинг-агенту целевой слой, он почти всегда выбирает путь наименьшего сопротивления: находит файл с новой функцией и пишет рядом <code>*_test.go</code> или <code>*.test.ts</code> с моками всех зависимостей. Поднимать контейнер БД, настраивать <code>httptest</code> или писать хендлер MSW для агента чуть дольше, поэтому он срезает угол — и отдаёт вам идеально зелёный набор Solitary-тестов с нулевой защитой стыков.</p>
      <p>Лечится это одним правилом в командном <code>AGENTS.md</code> и в промпте к задаче: <strong>явно закрепляйте карту слоёв репозитория</strong> («бизнес-расчёты без I/O → чистый unit; хендлеры и репозитории → integration через <code>testenv</code> на реальном Postgres; UI-экраны → Vitest + MSW; мокировать свой репозиторий запрещено»).</p>

      <div class="callout callout-note">
        <div class="callout-title">Быстрый критерий выбора слоя для любой проверки</div>
        <p>Задайте себе два вопроса. Первый: <em>«Может ли этот баг случиться внутри чистой функции без БД, сети и DOM?»</em> Если да — проверяйте в быстром unit-тесте (1 мс). Второй: <em>«Ломается ли это из-за SQL, HTTP-сериализации, прав, гонок или реакции экрана на ответ сервера?»</em> Если да — поднимайте проверку в интеграционный слой (Testcontainers / MSW). В Playwright переносите только то, где критична склейка реального браузера, маршрутизации, кук и живого бэкенда.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите слой и форму тестового портфеля, которые дают максимальный сигнал при минимальной цене поддержки.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: карта реальных багов вашего сервиса</div>
        <p>Откройте последние 10 продакшен-багов (или тикетов из баг-трекера) по вашему сервису. Напротив каждого запишите, <strong>где именно жил дефект</strong>: в чистой формуле, в SQL/миграции, в контракте API, в состоянии UI или в инфраструктуре. Посчитайте доли — вы сразу увидите, какая форма (Пирамида, Трофей или Соты) нужна именно вашему репозиторию.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Spotify Engineering — «Testing of Microservices»</strong> — оригинальная статья, введшая модель Testing Honeycomb (Соты) для сервисов с высокой плотностью интеграций.</li>
        <li><strong>Kent C. Dodds — «The Testing Trophy and Testing Classifications»</strong> — обоснование смещения фокуса в интеграционные тесты с опорой на статический анализ.</li>
        <li><strong>Martin Fowler — «UnitTest» (Solitary vs Sociable) &amp; «The Practical Test Pyramid»</strong> — точное определение границ юнита и критериев выбора уровня проверки.</li>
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

    /* 1. Interactive Layer Map SVG */
    const layerNodes = {
      static: {
        title: 'Фундамент: статический анализ и строгие типы',
        badge: 'Самый дешёвый слой · < 10 сек',
        desc: 'Строгий TypeScript (strict: true), компилятор Go, линтеры (golangci-lint, errcheck, staticcheck) и кодогенерация API-клиентов закрывают опечатки, неверные типы и забытые ошибки без единого теста.',
        leftLabel: 'Что закрывает бесплатно',
        leftVal: 'Отсутствующие поля, необработанные ошибки в Go, null/undefined-падения в TypeScript, мёртвый код.',
        rightLabel: 'Слепая зона',
        rightVal: 'Не понимает бизнес-инварианты, SQL-логику и поведение системы под нагрузкой или при сбое сети.'
      },
      unit: {
        title: 'Чистые Unit-тесты (ядро без I/O)',
        badge: '15–30% · < 5 мс на сьют',
        desc: 'Идеальны для сложной алгоритмики: тарифы, комиссии, налоги, парсеры, конечные автоматы (FSM) и валидаторы. Работают без БД и без моков — только вход и выход.',
        leftLabel: 'Когда это лучший слой',
        leftVal: 'Когда нужно прогнать 40 граничных и комбинаторных кейсов по одной формуле за 2 миллисекунды.',
        rightLabel: 'Когда слой вреден',
        rightVal: 'Когда его пытаются натянуть на CRUD-хендлеры, обвешивая каждый метод 4 моками.'
      },
      integration: {
        title: 'Интеграционный слой (центр Трофея и Сот)',
        badge: '45–65% · ~1–3 мин в CI',
        desc: 'Проверяет реальные стыки внутри границы сервиса: Go HTTP/Kafka → Usecase → реальный Postgres (Testcontainers); во фронте — Vitest + Testing Library + MSW. Ловит ~70–80% реальных продакшен-дефектов.',
        leftLabel: 'Почему стойкость высокая',
        leftVal: 'Тест обращается к публичному входу сервиса или экрана и проверяет наблюдаемый результат, не зная о приватных функциях.',
        rightLabel: 'Как держать скорость',
        rightVal: 'Поднимайте один общий контейнер Postgres на пакет (TestMain) и изолируйте тесты транзакцией или уникальными ID.'
      },
      contracts: {
        title: 'Контрактный слой (OpenAPI / Buf / Pact)',
        badge: 'Защита межсервисных границ · < 15 сек',
        desc: 'Автоматически проверяет, что изменения в вашем PR не сломают старый мобильный клиент, веб-админку или соседний микросервис — без подъёма общего staging-стенда из 20 сервисов.',
        leftLabel: 'Что ловит мгновенно',
        leftVal: 'Удаление или переименование поля, смену типа данных, сужение enum и рассинхрон реального ответа с OpenAPI-спекой.',
        rightLabel: 'Когда нужен Pact',
        rightVal: 'Если у вашего провайдера много независимых команд-потребителей; внутри одной команды обычно хватает oasdiff и buf breaking.'
      },
      e2e: {
        title: 'Тонкий слой E2E (Playwright)',
        badge: '5–10% · 8–15 путей · 2–4 мин',
        desc: 'Реальный браузер против реального бэкенда проверяет склейку всего стека целиком: авторизацию, куки, CORS, бандл, навигацию и ключевую транзакцию выручки.',
        leftLabel: 'Правило дисциплины',
        leftVal: 'Никогда не проверяйте в E2E 30 вариантов валидации формы — оставьте 1–2 пути на критический сценарий.',
        rightLabel: 'Цена раздувания',
        rightVal: 'После 50–80 браузерных тестов без шардирования E2E превращается в главный тормоз релизов и источник флейков.'
      }
    };

    const inspectorEl = rootEl.querySelector('#trophyInspector');
    const svgNodes = rootEl.querySelectorAll('#trophyDiagramWidget .svg-node');

    function selectNode(key) {
      const d = layerNodes[key] || layerNodes.integration;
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
    selectNode('integration');

    /* 2. Interactive Layer Mix Calculator */
    const presets = {
      'crud-go': { logic: 30, io: 80, ui: 10, paths: 6, contract: true, sharedDb: true },
      'pricing-engine': { logic: 90, io: 40, ui: 0, paths: 4, contract: true, sharedDb: true },
      'spa-checkout': { logic: 30, io: 40, ui: 90, paths: 12, contract: true, sharedDb: true },
      'gateway-bff': { logic: 20, io: 90, ui: 20, paths: 8, contract: true, sharedDb: true }
    };

    const logicInput = rootEl.querySelector('#logicInput');
    const ioInput = rootEl.querySelector('#ioInput');
    const uiInput = rootEl.querySelector('#uiInput');
    const pathsInput = rootEl.querySelector('#pathsInput');
    const contractGateToggle = rootEl.querySelector('#contractGateToggle');
    const sharedContainerToggle = rootEl.querySelector('#sharedContainerToggle');

    const logicVal = rootEl.querySelector('#logicVal');
    const ioVal = rootEl.querySelector('#ioVal');
    const uiVal = rootEl.querySelector('#uiVal');
    const pathsVal = rootEl.querySelector('#pathsVal');

    const modelShapeVal = rootEl.querySelector('#modelShapeVal');
    const modelShapeHint = rootEl.querySelector('#modelShapeHint');
    const suiteTimeVal = rootEl.querySelector('#suiteTimeVal');
    const suiteTimeHint = rootEl.querySelector('#suiteTimeHint');
    const e2eCapVal = rootEl.querySelector('#e2eCapVal');
    const e2eCapHint = rootEl.querySelector('#e2eCapHint');
    const trophyBars = rootEl.querySelector('#trophyBars');
    const trophyVerdict = rootEl.querySelector('#trophyVerdict');
    const presetBtns = rootEl.querySelectorAll('#trophyPresets .preset-btn');

    function updateCalc() {
      const logic = Number(logicInput.value);
      const io = Number(ioInput.value);
      const ui = Number(uiInput.value);
      const paths = Number(pathsInput.value);
      const hasContract = contractGateToggle.checked;
      const sharedDb = sharedContainerToggle.checked;

      logicVal.textContent = `${logic}%`;
      ioVal.textContent = `${io}%`;
      uiVal.textContent = `${ui}%`;
      pathsVal.textContent = `${paths} ${pluralRu(paths, ['путь', 'пути', 'путей'])}`;

      // Compute normalized layer weights
      const wUnit = Math.max(10, logic * 0.85);
      const wInteg = Math.max(20, io * 0.75 + ui * 0.55);
      const wContract = hasContract ? Math.max(10, io * 0.3) : 6;
      const wE2E = Math.max(5, Math.min(22, ui * 0.16 + paths * 0.55));
      const sum = wUnit + wInteg + wContract + wE2E;

      const unitPct = Math.round((wUnit / sum) * 100);
      const integPct = Math.round((wInteg / sum) * 100);
      const contractPct = Math.round((wContract / sum) * 100);
      const e2ePct = Math.max(4, 100 - unitPct - integPct - contractPct);

      let shape = 'Соты (Honeycomb)';
      let shapeHint = 'Интеграция на стыках — главный слой';
      if (unitPct >= 44) {
        shape = 'Пирамида';
        shapeHint = 'Сложные формулы выгодно гонять в чистом Unit';
      } else if (ui >= 60) {
        shape = 'Трофей (Trophy)';
        shapeHint = 'Типы + Vitest/MSW + тонкий Playwright';
      }

      const e2eCount = Math.min(18, Math.max(2, ui >= 40 ? paths : Math.ceil(paths * 0.6)));
      const dbMinutes = (io / 100) * (sharedDb ? 1.4 : 4.6);
      const e2eMinutes = (e2eCount * 14) / 60 / 3; // 3 parallel workers
      const totalMin = Number(Math.max(0.8, 0.5 + dbMinutes + e2eMinutes + (hasContract ? 0.2 : 0)).toFixed(1));
      const coneMin = Number(Math.max(6.0, paths * 1.4 + io * 0.08 + ui * 0.09).toFixed(1));
      const speedup = Number(Math.max(1.1, coneMin / Math.max(0.5, totalMin)).toFixed(1));

      modelShapeVal.textContent = shape;
      modelShapeHint.textContent = shapeHint;

      suiteTimeVal.textContent = `${totalMin} мин`;
      suiteTimeHint.textContent = `В ${speedup} ${pluralRu(speedup, ['раз', 'раза', 'раз'])} быстрее E2E-конуса`;

      e2eCapVal.textContent = `${e2eCount} ${pluralRu(e2eCount, ['тест', 'теста', 'тестов'])}`;
      e2eCapHint.textContent = e2eCount <= 12 ? 'Низкий риск флейков' : 'Нужно шардирование в CI';

      const rows = [
        { label: 'Интеграция (БД / MSW)', val: integPct, cls: 'bar-fill-ok', note: `${integPct}% сьюта` },
        { label: 'Чистые Unit (ядро)', val: unitPct, cls: 'bar-fill-ok', note: `${unitPct}% сьюта` },
        { label: 'Контракты (API/Schema)', val: contractPct, cls: hasContract ? 'bar-fill-ok' : 'bar-fill-warn', note: `${contractPct}% сьюта` },
        { label: 'Тонкий E2E (Playwright)', val: e2ePct, cls: e2ePct > 20 ? 'bar-fill-warn' : 'bar-fill-ok', note: `${e2ePct}% сьюта` }
      ];

      trophyBars.innerHTML = rows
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

      const dbWarn = !sharedDb
        ? ' Вынесите запуск Testcontainers в общий <code>TestMain</code> — это сразу срежет ~3 мин на каждом PR.'
        : '';
      const contractWarn = !hasContract
        ? ' Включите <code>oasdiff</code>/<code>buf breaking</code>, чтобы не тащить проверку совместимости в медленный E2E.'
        : '';

      trophyVerdict.innerHTML = `<strong>Рекомендация (${shape}):</strong> направьте ${integPct}% усилий в реальную интеграцию и ${unitPct}% в чистое ядро, ограничив E2E потолком в ${e2eCount} ${pluralRu(e2eCount, ['тест', 'теста', 'тестов'])}. Прогон CI уложится в ~${totalMin} мин — это в ${speedup} ${pluralRu(speedup, ['раз', 'раза', 'раз'])} быстрее раздутого E2E-набора.${dbWarn}${contractWarn}`;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [logicInput, ioInput, uiInput, pathsInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [contractGateToggle, sharedContainerToggle].forEach((el) => {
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
        logicInput.value = p.logic;
        ioInput.value = p.io;
        uiInput.value = p.ui;
        pathsInput.value = p.paths;
        contractGateToggle.checked = p.contract;
        sharedContainerToggle.checked = p.sharedDb;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#profilesTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#profilesTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Go-сервис управления заказами в основном валидирует запросы, обновляет 4 таблицы в PostgreSQL и публикует события в Kafka. Какая форма тестового портфеля поймает больше реальных багов при минимальной хрупкости?',
        options: [
          'Соты (Testing Honeycomb): 55–65% интеграционных тестов через HTTP/Kafka с реальным Postgres, 15–20% чистых unit на сложные правила, контракты схем и тонкий E2E.',
          '90% Solitary unit-тестов с моками репозиториев и 10% ручной проверки.',
          '100% браузерных E2E-тестов в Playwright на каждый endpoint.',
          'Отказ от автотестов в пользу строгого код-ревью.'
        ],
        answer: 0,
        explanation: 'В I/O-насыщенном микросервисе главные дефекты живут на стыках (SQL, транзакции, сериализация, Kafka). Соты Spotify дают максимальную защиту без мокового шума.'
      },
      {
        q: '2. Чем Sociable-тест отличается от Solitary-теста на практике?',
        options: [
          'Sociable-тест всегда запускается в реальном браузере Chrome.',
          'Solitary-тест запрещено запускать в CI.',
          'Sociable-тест проверяет сценарий поведения через публичный вход с реальными внутренними коллабораторами, а Solitary изолирует одну функцию, мокируя всех соседей.',
          'Между ними нет разницы, это синонимы.'
        ],
        answer: 2,
        explanation: 'Sociable-тесты проверяют наблюдаемый контракт поведения и переживают внутренний рефакторинг, тогда как Solitary-тесты часто ломаются при переносе логики между классами.'
      },
      {
        q: '3. Вы пишете библиотеку расчёта сложных логистических тарифов (40 правил, геозоны, весовые коэффициенты, без БД и сети). Какая форма тестового набора здесь оптимальна?',
        options: [
          'Только 30 браузерных E2E-тестов.',
          'Классическая пирамида с мощным основанием из быстрых table-driven unit-тестов и fuzzing, так как 90% риска находится в чистых формулах.',
          'Только контрактные тесты OpenAPI.',
          'Мокирование математических функций стандартной библиотеки.'
        ],
        answer: 1,
        explanation: 'Пирамида отлично работает там, где основная сложность сосредоточена в чистом алгоритмическом ядре без I/O.'
      },
      {
        q: '4. В React/Vue-приложении форма оплаты вызывает API, меняет локальный стор и отображает ошибку 422 под конкретным полем. На каком слое лучше всего проверять 12 вариантов ошибок валидации?',
        options: [
          'Все 12 вариантов прогонять в реальном браузере Playwright против живого бэкенда.',
          'Написать 12 снапшотов DOM-дерева.',
          'Не проверять ошибки 422 вообще, если есть типы TypeScript.',
          'В компонентных интеграционных тестах (Vitest + Testing Library + MSW), оставив в Playwright 1–2 сквозных пути оплаты.'
        ],
        answer: 3,
        explanation: 'Vitest + MSW прогоняет 12 сценариев ошибок за доли секунды без флейков браузера, а Playwright подтверждает, что настоящая связка с бэкендом работает.'
      },
      {
        q: '5. После внедрения кодинг-агентов число тестов в Go-репозитории выросло с 80 до 420 за месяц, но число багов на стыке SQL и HTTP не снизилось. Что вероятнее всего произошло?',
        options: [
          'Go-компилятор перестал проверять типы в тестовых файлах.',
          'Агент по умолчанию нагенерировал Solitary unit-тесты на моках внутренних слоёв вместо интеграционных тестов против реальной БД и роутера.',
          'Тестов стало слишком много, и CPU не успевает их выполнять.',
          'Проблема в том, что в проекте не используется Selenium.'
        ],
        answer: 1,
        explanation: 'Без явного указания архитектуры тестов в инструкциях агент выбирает самый лёгкий путь — мокированные unit-тесты, которые не видят реальный SQL и роутинг.'
      },
      {
        q: '6. Команда добавила <code>oasdiff</code> и <code>buf breaking</code> в PR-гейт. Какие тесты это позволяет не дублировать на более дорогих слоях?',
        options: [
          'Отпадает необходимость в тестах транзакций БД.',
          'Отпадает необходимость в проверке прав доступа IDOR.',
          'Можно не держать тяжёлый общий staging-E2E ради отлова переименованных полей JSON, смены типов и сломанных enum-контрактов.',
          'Отпадает необходимость в unit-тестах на формулы.'
        ],
        answer: 2,
        explanation: 'Статическая проверка диффа схем за секунды ловит несовместимые изменения контрактов, разгружая дорогие межсервисные E2E-стенды.'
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
