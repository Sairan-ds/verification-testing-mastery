window.QA_LESSONS['05-test-doubles-and-mock-hell'] = {
  lead: 'Вы оптимизируете два SQL-запроса в один JOIN, не меняя ни одной буквы в контракте API — и тут же краснеют 58 тестов на gomock. Разбираем пять видов тест-дублёров Месароша, границу управляемых и неуправляемых зависимостей Хорикова и то, как заменить хрупкий «mock hell» реальным Postgres и честными фейками.',
  html: `
    <section class="lesson-section">
      <h2 id="mock-hell-postmortem">Как «Mock Hell» парализует рефакторинг</h2>
      <p>Типичный сценарий из жизни бэкенд-команды: сервис заказов работает медленно из-за двух последовательных запросов <code>FindUser</code> и <code>FindOrders</code>. Инженер объединяет их в один эффективный <code>JOIN</code>. Контракт HTTP не изменился, схема БД не изменилась, бизнес-поведение идентично. Он запускает <code>go test ./...</code> — и получает <strong>58 упавших тестов</strong> с ошибками <code>Unexpected call to FindOrderWithUser</code> и <code>Missing call to FindUser.Times(1)</code>.</p>
      <p>Что произошло? Тесты проверяли не поведение системы, а <strong>точный сценарий внутренних вызовов</strong> (overspecification). Они зацементировали старую реализацию. Через полгода такой жизни разработчики начинают бояться трогать старый код: проще прикрутить костыль сбоку, чем переписывать 60 моков. При этом реальный баг в SQL или в таймауте внешнего шлюза эти моки всё равно не ловят.</p>
      <p>Кодинг-агенты усугубляют проблему в разы: при любой неясности ИИ тянет <code>gomock</code>, <code>testify/mock</code> или <code>vi.mock</code>, выписывает строгие <code>EXPECT().Times(1)</code> на каждый внутренний метод и гордо рапортует о 95% coverage. Чтобы разорвать этот цикл, нужно точно различать пять видов дублёров и знать единственное место, где моки действительно уместны.</p>
    </section>

    <section class="lesson-section">
      <h2 id="meszaros-taxonomy">Пять тест-дублёров Месароша и дерево выбора</h2>
      <p>В повседневной речи инженеры называют «моком» любую подмену. Но Джерард Месарош в <em>xUnit Test Patterns</em> разделил дублёры на пять разных инструментов — и путаница между ними напрямую порождает хрупкие тесты:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Тип дублёра</th>
              <th>Что делает</th>
              <th>Проверяет ли вызовы?</th>
              <th>Хрупкость</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Dummy</strong></td>
              <td>Пустой объект, передаётся только ради сигнатуры (например, <code>nopLogger</code>).</td>
              <td class="mono">Нет</td>
              <td class="mono">Нулевая</td>
            </tr>
            <tr>
              <td><strong>Stub</strong></td>
              <td>Возвращает заранее заданный ответ на входящий запрос (например, курс валют или 503 от внешнего API).</td>
              <td class="mono">Никогда!</td>
              <td class="mono">Низкая</td>
            </tr>
            <tr>
              <td><strong>Spy</strong></td>
              <td>Запоминает исходящие вызовы и аргументы, чтобы в конце проверить внешний эффект (письмо ушло 1 раз).</td>
              <td class="mono">Да (после действия)</td>
              <td class="mono">Низкая (на границе)</td>
            </tr>
            <tr>
              <td><strong>Mock</strong></td>
              <td>Заранее задаёт жёсткие ожидания вызовов, порядка и счётчиков (<code>EXPECT().Times(1)</code>).</td>
              <td class="mono">Да (строгий контракт)</td>
              <td class="mono">Высокая внутри</td>
            </tr>
            <tr>
              <td><strong>Fake</strong></td>
              <td>Упрощённая рабочая реализация зависимости (например, in-memory хранилище или локальный HTTP-шлюз).</td>
              <td class="mono">Нет (проверяем состояние)</td>
              <td class="mono">Низкая (при контракте)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Нажмите на узлы схемы ниже, чтобы пройти инженерное дерево решений: когда брать реальную зависимость, когда — Fake или Stub, а когда допустим Spy/Mock.</p>

      <div class="widget-card" id="doubleTreeWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Дерево выбора тест-дублёра (правило Хорикова + Месароша)</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть критерий и конкретный пример</div>
          </div>
          <span class="badge badge-cobalt">Decision Tree</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 248" role="img" aria-label="Дерево выбора тест-дублёра для управляемых и неуправляемых зависимостей">
              <defs>
                <marker id="qa05Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="220" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ВЫБОР ДУБЛЁРА ПО ГРАНИЦЕ ВЛАДЕНИЯ ЗАВИСИМОСТЬЮ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="126" x2="226" y2="80" marker-end="url(#qa05Arrow)" />
                <line class="svg-arrow" x1="184" y1="126" x2="226" y2="174" marker-end="url(#qa05Arrow)" />
                <line class="svg-arrow" x1="422" y1="80" x2="466" y2="80" marker-end="url(#qa05Arrow)" />
                <line class="svg-arrow" x1="422" y1="174" x2="466" y2="146" marker-end="url(#qa05Arrow)" />
                <line class="svg-arrow" x1="422" y1="174" x2="466" y2="196" marker-end="url(#qa05Arrow)" />
              </g>

              <g class="svg-node active" data-node="root" tabindex="0">
                <rect x="28" y="94" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="122" text-anchor="middle">1. Кто владеет?</text>
                <text class="node-sub" x="106" y="141" text-anchor="middle">Своя vs чужая система</text>
              </g>

              <g class="svg-node" data-node="managed" tabindex="0">
                <rect x="228" y="48" width="194" height="64" rx="10" />
                <text class="node-label" x="325" y="76" text-anchor="middle">2a. Управляемая</text>
                <text class="node-sub" x="325" y="95" text-anchor="middle">Свой Postgres · Redis</text>
              </g>

              <g class="svg-node" data-node="unmanaged" tabindex="0">
                <rect x="228" y="142" width="194" height="64" rx="10" />
                <text class="node-label" x="325" y="170" text-anchor="middle">2b. Неуправляемая</text>
                <text class="node-sub" x="325" y="189" text-anchor="middle">Stripe · SMS · Чужое API</text>
              </g>

              <g class="svg-node" data-node="real-or-fake" tabindex="0">
                <rect x="468" y="48" width="284" height="64" rx="10" />
                <text class="node-label" x="610" y="76" text-anchor="middle">Реальная БД (Testcontainers)</text>
                <text class="node-sub" x="610" y="95" text-anchor="middle">Или In-Memory Fake + контрактный тест</text>
              </g>

              <g class="svg-node" data-node="stub-in" tabindex="0">
                <rect x="468" y="122" width="284" height="44" rx="9" />
                <text class="node-label" x="610" y="141" text-anchor="middle">Чтение данных → Stub / httptest</text>
                <text class="node-sub" x="610" y="157" text-anchor="middle">Не проверяй Times(1) на чтении!</text>
              </g>

              <g class="svg-node" data-node="spy-out" tabindex="0">
                <rect x="468" y="176" width="284" height="44" rx="9" />
                <text class="node-label" x="610" y="195" text-anchor="middle">Внешний эффект → Spy / WireMock</text>
                <text class="node-sub" x="610" y="211" text-anchor="middle">Проверяем факт отправки и payload</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="doubleInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="managed-vs-unmanaged">Управляемые против неуправляемых зависимостей</h2>
      <p>Владимир Хориков сформулировал самое практичное правило во всей индустрии тестирования:</p>
      <ul>
        <li><strong>Управляемые зависимости (managed):</strong> системы, к которым обращаетесь только вы (ваша БД PostgreSQL, ваш Redis, внутренние пакеты сервиса). Взаимодействие с ними — деталь вашей реализации. <strong>Никогда не проверяйте их через моки</strong>: тестируйте против реального контейнера и проверяйте конечное состояние данных.</li>
        <li><strong>Неуправляемые зависимости (unmanaged):</strong> внешние системы, чьи побочные эффекты видны снаружи и не принадлежат вам (платёжный шлюз, SMTP-почта, SMS-провайдер, шина событий для других команд). Здесь коммуникация сама является частью публичного контракта, поэтому <strong>Spy или локальный HTTP-стаб (httptest / WireMock / MSW) на внешней границе уместен и полезен</strong>.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Почему go-sqlmock почти всегда вредит</div>
        <p>Когда тест использует <code>go-sqlmock</code>, он сравнивает регулярку SQL-строки и возвращает фиктивные строки, придуманные автором. Если в запросе пропущен <code>WHERE</code>, несовместим тип <code>TIMESTAMPTZ</code> или забыт индекс <code>UNIQUE</code>, тест остаётся зелёным. Зато перенос колонки или форматирование SQL немедленно ломает сборку. Поднять реальный Postgres через Testcontainers сегодня занимает 2 секунды на весь пакет.</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Зависимость в системе</th>
              <th>Управляемая?</th>
              <th>Чем заменять в тесте</th>
              <th>Что проверяем в assert</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Свой PostgreSQL / ClickHouse</strong></td>
              <td class="mono">Да (managed)</td>
              <td>Реальный контейнер (Testcontainers)</td>
              <td>Конечное состояние строк в БД, коды ошибок и инварианты.</td>
            </tr>
            <tr>
              <td><strong>Свой Redis-кэш / внутренний пакет</strong></td>
              <td class="mono">Да (managed)</td>
              <td>Реальный контейнер или реальный код</td>
              <td>Наблюдаемый ответ API; число попаданий в кэш — не в unit-моке.</td>
            </tr>
            <tr>
              <td><strong>Внешний API справочника (чтение)</strong></td>
              <td class="mono">Нет (unmanaged)</td>
              <td><code>httptest.NewServer</code> / WireMock / MSW (Stub)</td>
              <td>Поведение сервиса на 200, 429, 503 и таймауте; без <code>Times(1)</code>.</td>
            </tr>
            <tr>
              <td><strong>Платёжный шлюз / SMTP / вебхук</strong></td>
              <td class="mono">Нет (unmanaged)</td>
              <td>Spy на порту или локальный HTTP-сервер</td>
              <td>Факт отправки, тело запроса, <code>Idempotency-Key</code> и отсутствие дублей.</td>
            </tr>
            <tr>
              <td><strong>Логгер и метрики</strong></td>
              <td class="mono">Вспомогательная</td>
              <td>Dummy (<code>slog.DiscardHandler</code> / nop)</td>
              <td>Ничего (если логирование не является юридическим аудит-логом).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="code-refactor-go-ts">От хрупкого мока к Fake + контрактному тесту (Go и TS)</h2>
      <p>Если в быстром unit-сьюте всё же нужен in-memory <strong>Fake</strong> (например, для прогона 500 комбинаций фаззинга без дискового I/O), у него есть обязательное условие: <strong>один и тот же контрактный тест-сьют должен проходить и на Fake, и на реальной реализации PostgreSQL</strong>. Тогда Fake физически не сможет разъехаться с продом:</p>

      <pre><code>// Go: контрактный тест-сьют, который держит In-Memory Fake и Postgres в одном контракте
func RunCouponStoreContract(t *testing.T, newStore func(t *testing.T) CouponStore) {
    t.Helper()

    t.Run("redeem is atomic and rejects second use when limit=1", func(t *testing.T) {
        s := newStore(t)
        ctx := context.Background()
        if err := s.Create(ctx, Coupon{Code: "VIP10", MaxUses: 1}); err != nil {
            t.Fatalf("create: %v", err)
        }
        if err := s.Redeem(ctx, "VIP10", "user-1"); err != nil {
            t.Fatalf("first redeem failed: %v", err)
        }
        if err := s.Redeem(ctx, "VIP10", "user-2"); !errors.Is(err, ErrCouponExhausted) {
            t.Fatalf("second redeem got err=%v, want ErrCouponExhausted", err)
        }
    })
}

// Запускаем один и тот же контракт на обеих реализациях:
func TestFakeCouponStore_Contract(t *testing.T)     { RunCouponStoreContract(t, newFakeStore) }
func TestPostgresCouponStore_Contract(t *testing.T) { RunCouponStoreContract(t, newPGStore) }</code></pre>

      <p>В TypeScript аналогичная ловушка — <code>vi.mock('./paymentApi')</code> с проверкой внутренней функции-клиента. Если завтра вы переименуете метод клиента или замените <code>axios</code> на <code>fetch</code>, все тесты рухнут. Вместо мока модуля ставьте <strong>Spy/Fake ровно на сетевой границе (MSW)</strong>:</p>

      <pre><code>// TypeScript: ПЛОХО — привязка к внутреннему модулю и его аргументам
// vi.mock('./paymentClient');
// expect(paymentClient.chargeCard).toHaveBeenCalledTimes(1);

// TypeScript: ХОРОШО — Spy на внешней HTTP-границе через MSW (стойкость к рефакторингу)
it('sends idempotency key to payment gateway once on submit', async () =&gt; {
  const capturedHeaders: string[] = [];
  server.use(
    http.post('https://payments.example/v1/charges', ({ request }) =&gt; {
      capturedHeaders.push(request.headers.get('Idempotency-Key') ?? '');
      return HttpResponse.json({ id: 'ch_123', status: 'succeeded' }, { status: 201 });
    }),
  );

  const res = await checkoutService.payOrder('ord-77', 4900);
  expect(res.status).toBe('paid');
  expect(capturedHeaders).toHaveLength(1);
  expect(capturedHeaders[0]).toMatch(/^ord-77-/);
});</code></pre>

      <div class="callout callout-accent">
        <div class="callout-title">Правило «один слой — одна граница подмены»</div>
        <p>Если тест проверяет HTTP-клиент платежей, подменяйте только HTTP-транспорт (<code>httptest.NewServer</code> в Go или MSW в TypeScript). Если тест проверяет доменный usecase поверх узкого порта <code>PaymentGateway</code>, используйте простую ручную Spy-структуру на 10 строк вместо генератора <code>mockgen</code>: она читается с первого взгляда, не требует кодогенерации и не проверяет лишний порядок вызовов.</p>
      </div>

      <p>Посмотрите, как лаконично выглядит ручной Spy на Go для неуправляемого платёжного шлюза. Он занимает дюжину строк, не требует запуска <code>go generate</code> и даёт кристально понятные сообщения при падении:</p>

      <pre><code>// Go: ручной Spy для неуправляемого внешнего шлюза (читаемо и без mockgen)
type spyPaymentGateway struct {
    mu      sync.Mutex
    charges []ChargeRequest
    err     error
}

func (s *spyPaymentGateway) Charge(_ context.Context, req ChargeRequest) error {
    s.mu.Lock()
    defer s.mu.Unlock()
    s.charges = append(s.charges, req)
    return s.err
}

// В тесте проверяем внешний контракт: ровно 1 списание с верной суммой и ключом
if len(gw.charges) != 1 || gw.charges[0].AmountCents != 4900 {
    t.Fatalf("unexpected gateway charges: %+v", gw.charges)
}</code></pre>

      <p>Когда в Google сформулировали рекомендацию «Prefer Fakes and real implementations over Mocks», главной причиной стала экономика сопровождения: ручной Spy или контрактный Fake пишется один раз на пакет и используется в 40 тестах без переписывания при каждом рефакторинге. Заодно исчезает класс багов, когда тест проверяет старую сигнатуру мока, пока реальный метод давно работает иначе.</p>
    </section>

    <section class="lesson-section">
      <h2 id="fragility-simulator">Симулятор: сколько часов сжигает «Mock Hell» за квартал</h2>
      <p>Хрупкость моков редко заметна в день написания PR — счёт приходит через два месяца, когда нужно переделать структуру сервиса. Покрутите параметры ниже и посмотрите, во сколько раз вырастает цена рефакторинга и риск пропущенного бага интеграции при злоупотреблении строгими моками.</p>

      <div class="widget-card" id="mockFragilityWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор цены рефакторинга и риска моков</div>
            <div class="widget-subtitle">Сравните сьют на строгих внутренних моках с тестами на реальных границах</div>
          </div>
          <span class="badge badge-accent">Mock Fragility Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="mockPresets">
            <button type="button" class="preset-btn active" data-preset="gomock-hell">90% gomock на репозиториях</button>
            <button type="button" class="preset-btn" data-preset="sqlmock-legacy">go-sqlmock + моки сервисов</button>
            <button type="button" class="preset-btn" data-preset="boundary-fakes">Fake с контрактом + Spy наружу</button>
            <button type="button" class="preset-btn" data-preset="pure-real">Реальный Postgres + HTTP-стабы</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество тестов в модуле</span>
                <span class="calc-field-val" id="testsCountVal">80 тестов</span>
              </span>
              <input type="range" id="testsCountInput" min="20" max="200" step="10" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля строгих call-order моков внутри сервиса</span>
                <span class="calc-field-val" id="strictMockVal">80%</span>
              </span>
              <input type="range" id="strictMockInput" min="0" max="90" step="10" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Мокируемых зависимостей в среднем на тест</span>
                <span class="calc-field-val" id="depsPerTestVal">4 зависимости</span>
              </span>
              <input type="range" id="depsPerTestInput" min="0" max="6" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Внутренних рефакторингов модуля за квартал</span>
                <span class="calc-field-val" id="refactorsVal">6 рефакторингов</span>
              </span>
              <input type="range" id="refactorsInput" min="1" max="12" step="1" value="6" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="contractFakeToggle" />
              <span>Для in-memory Fake есть общий контрактный тест с БД</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="realDbToggle" />
              <span>Своя БД проверяется против реального Postgres (Testcontainers)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Ложных падений за рефакторинг</div>
              <div class="metric-value" id="falseBreaksVal">38 тестов</div>
              <div class="metric-hint" id="falseBreaksHint">Код работает верно, но CI красный</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Потери времени в квартал</div>
              <div class="metric-value" id="hoursLostVal">26.4 часа</div>
              <div class="metric-hint" id="hoursLostHint">В 8.8 раза дороже эталона</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Слепая зона на стыках</div>
              <div class="metric-value" id="blindSpotVal">74%</div>
              <div class="metric-hint" id="blindSpotHint">Высокий риск SQL/контрактного бага</div>
            </div>
          </div>

          <div class="bar-rows" id="mockBars"></div>
          <div class="calc-verdict" id="mockVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="mock-antipatterns">Четыре антипаттерна мокирования (особенно в коде от ИИ)</h2>
      <p>Эти четыре ошибки встречаются в 9 из 10 репозиториев, где тесты генерируют агенты без жёстких ограничений. Раскройте каждый пункт и сравните со своим кодом.</p>

      <div class="accordion-list" id="mockAntipatternsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 1. «Тестируем сам мок» (тавтология)</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Тест настраивает <code>repo.EXPECT().GetTotal().Return(500)</code>, вызывает тонкий метод сервиса <code>return s.repo.GetTotal()</code> и проверяет <code>assert.Equal(t, 500, got)</code>. Такой тест проверяет, что библиотека моков возвращает то, что ей подсунули. При замене реальной функции на пустышку тест часто остаётся зелёным.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 2. Проверка <code>Times(1)</code> на операциях чтения (Stub как Mock)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Вы добавили кэширование или батчинг чтения — вызов <code>GetRate()</code> перестал выполняться второй раз, сервис стал быстрее, а тест упал, потому что на Stub повесили <code>Times(2)</code>. Правило простое: <strong>никогда не делайте assert на количество вызовов Stub</strong>, проверяйте только результат работы системы.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 3. Дрейфующий in-memory Fake без контрактного теста</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Команда написала <code>FakeOrderRepo</code> на Go-мапе <code>map[string]Order</code>. Через полгода в Postgres добавили <code>UNIQUE(org_id, external_id)</code> и сортировку по <code>created_at DESC</code>, а в Fake забыли. Все unit-тесты зелёные, но на дубле внешнего ID прод падает с 500. Лечится общим контрактным тест-сьютом на обе реализации.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Антипаттерн 4. Мокирование чужих типов напрямую вместо своего порта</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Правило «Don’t mock types you don’t own»: не мокайте напрямую <code>*sql.DB</code>, <code>*redis.Client</code> или огромный SDK платёжного провайдера. Оберните внешний шлюз в узкий интерфейс из 1–2 методов на своей стороне (порт) — либо перехватывайте реальные HTTP-запросы через <code>httptest.NewServer</code> / WireMock / MSW.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите правильный тип тест-дублёра или реальную зависимость для каждой инженерной ситуации.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: аудит одного мока в вашем проекте</div>
        <p>Найдите в своём репозитории один тестовый файл с <code>gomock</code>, <code>testify/mock</code>, <code>go-sqlmock</code> или <code>vi.mock</code>. Разберите каждую подмену по правилу Хорикова: это <strong>управляемая</strong> (своя БД/модуль) или <strong>неуправляемая</strong> (внешний шлюз) зависимость? Запишите в заметки, какой конкретный тест можно перевести на реальный контейнер или MSW и сколько хрупких <code>EXPECT</code> при этом исчезнет.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Gerard Meszaros — «xUnit Test Patterns: Refactoring Test Code»</strong> — каноническая таксономия тест-дублёров (Dummy, Stub, Spy, Mock, Fake) и паттерны борьбы с хрупкостью.</li>
        <li><strong>Vladimir Khorikov — «Unit Testing Principles, Practices, and Patterns», глава 5</strong> — строгое разделение управляемых и неуправляемых зависимостей и почему assert на Stub — антипаттерн.</li>
        <li><strong>Google Testing Blog — «Testing on the Toilet: Don’t Overuse Mocks»</strong> — опыт Google, почему реальные реализации и контрактные Fake почти всегда выигрывают у строгих моков.</li>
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

    /* 1. Interactive Test Double Decision Tree SVG */
    const doubleNodes = {
      root: {
        title: '1. Главный вопрос: кто владеет зависимостью?',
        badge: 'Граница системы',
        desc: 'Перед тем как писать мок, ответьте: эта зависимость принадлежит вашему сервису (внутренний пакет, своя БД, свой кэш) или внешнему миру (платёжный провайдер, чужой сервис, почта)? От этого зависит весь дизайн теста.',
        leftLabel: 'Типичная ошибка',
        leftVal: 'Мокировать всё, что спрятано за Go-интерфейсом, только потому что «так легко сгенерировать mockgen».',
        rightLabel: 'Золотое правило',
        rightVal: 'Моки и Spy имеют смысл только на внешней границе системы, видимой сторонним клиентам.'
      },
      managed: {
        title: '2a. Управляемая зависимость (своя БД, свой Redis, внутренние слои)',
        badge: 'Деталь реализации · не мокать',
        desc: 'Никто кроме вашего сервиса не должен читать ваши таблицы напрямую. Способ, которым вы делаете SQL-запросы или разбиваете код на структуры, — внутренняя кухня. Проверка вызовов здесь убивает рефакторинг.',
        leftLabel: 'Как проверять',
        leftVal: 'Поднимайте реальный Postgres/Redis в Testcontainers и проверяйте конечное состояние данных и возвращённый ответ.',
        rightLabel: 'Когда нужен Fake',
        rightVal: 'Только если нужно прогнать тысячи кейсов фаззинга за миллисекунды — и обязательно с общим контрактным тестом.'
      },
      unmanaged: {
        title: '2b. Неуправляемая зависимость (внешние API, банки, SMS, SMTP)',
        badge: 'Внешняя граница · подмена обязательна',
        desc: 'В CI нельзя дергать реальный Stripe или рассылать настоящие SMS: это медленно, нестабильно, стоит денег и не позволяет воспроизвести 429/502/таймаут по команде.',
        leftLabel: 'Лучший инструмент',
        leftVal: 'Локальный HTTP-сервер (httptest.NewServer, WireMock, MSW) проверяет заодно сериализацию JSON, заголовки и ретраи.',
        rightLabel: 'Когда брать Stub/Spy в памяти',
        rightVal: 'Для чистых тестов бизнес-ядра через узкий собственный порт (1–2 метода) на стороне потребителя.'
      },
      'real-or-fake': {
        title: 'Реальный контейнер (Testcontainers) или контрактный Fake',
        badge: 'Максимальная защита + стойкость',
        desc: 'Реальный Postgres ловит синтаксис SQL, constraint-ошибки, NULL-логику и блокировки строк. Если вы оптимизируете два запроса в один JOIN, такой тест останется зелёным без единой правки.',
        leftLabel: 'Скорость на практике',
        leftVal: 'Один общий контейнер на пакет стартует за ~2 с, а каждый тест внутри идёт 15–40 мс.',
        rightLabel: 'Обязательное условие для Fake',
        rightVal: 'Функция RunRepoContract(t, factory), прогоняющая одинаковые сценарии на Fake и на реальной БД.'
      },
      'stub-in': {
        title: 'Входящие данные извне → Stub / httptest-ответ',
        badge: 'Без assert на вызовы',
        desc: 'Если ваш сервис читает курс валют, конфиг или профиль из внешнего API, используйте Stub (или хендлер httptest/MSW), который отдаёт нужный сценарий: 200 OK, пустой список, 429 или 503.',
        leftLabel: 'Чего НЕ проверять',
        leftVal: 'Не ставьте Times(1) на чтение — иначе добавление кэша сломает тест без реального бага.',
        rightLabel: 'Что проверять',
        rightVal: 'Конечное поведение вашего сервиса: корректный пересчёт, fallback или возврат понятной ошибки.'
      },
      'spy-out': {
        title: 'Исходящий побочный эффект → Spy / WireMock-журнал',
        badge: 'Единственное место для проверки вызова',
        desc: 'Если сервис обязан списать карту во внешнем шлюзе, отправить вебхук партнёру или положить письмо в SMTP-релей — сам факт и тело этого исходящего вызова являются наблюдаемым поведением.',
        leftLabel: 'Что проверяет Spy',
        leftVal: 'Что запрос ушёл ровно 1 раз, содержит верный Idempotency-Key, сумму и не уходит повторно при ошибке валидации.',
        rightLabel: 'Почему Spy лучше строгого Mock',
        rightVal: 'Spy записывает факты и проверяется обычным assert в конце теста — сообщения об ошибках в разы понятнее.'
      }
    };

    const inspectorEl = rootEl.querySelector('#doubleInspector');
    const svgNodes = rootEl.querySelectorAll('#doubleTreeWidget .svg-node');

    function selectNode(key) {
      const d = doubleNodes[key] || doubleNodes.root;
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
    selectNode('root');

    /* 2. Interactive Mock Fragility Simulator */
    const presets = {
      'gomock-hell': { tests: 80, strict: 80, deps: 4, refactors: 6, contractFake: false, realDb: false },
      'sqlmock-legacy': { tests: 120, strict: 60, deps: 3, refactors: 5, contractFake: false, realDb: false },
      'boundary-fakes': { tests: 80, strict: 10, deps: 1, refactors: 6, contractFake: true, realDb: true },
      'pure-real': { tests: 80, strict: 0, deps: 1, refactors: 6, contractFake: true, realDb: true }
    };

    const testsCountInput = rootEl.querySelector('#testsCountInput');
    const strictMockInput = rootEl.querySelector('#strictMockInput');
    const depsPerTestInput = rootEl.querySelector('#depsPerTestInput');
    const refactorsInput = rootEl.querySelector('#refactorsInput');
    const contractFakeToggle = rootEl.querySelector('#contractFakeToggle');
    const realDbToggle = rootEl.querySelector('#realDbToggle');

    const testsCountVal = rootEl.querySelector('#testsCountVal');
    const strictMockVal = rootEl.querySelector('#strictMockVal');
    const depsPerTestVal = rootEl.querySelector('#depsPerTestVal');
    const refactorsVal = rootEl.querySelector('#refactorsVal');

    const falseBreaksVal = rootEl.querySelector('#falseBreaksVal');
    const falseBreaksHint = rootEl.querySelector('#falseBreaksHint');
    const hoursLostVal = rootEl.querySelector('#hoursLostVal');
    const hoursLostHint = rootEl.querySelector('#hoursLostHint');
    const blindSpotVal = rootEl.querySelector('#blindSpotVal');
    const blindSpotHint = rootEl.querySelector('#blindSpotHint');
    const mockBars = rootEl.querySelector('#mockBars');
    const mockVerdict = rootEl.querySelector('#mockVerdict');
    const presetBtns = rootEl.querySelectorAll('#mockPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const tests = Number(testsCountInput.value);
      const strictPct = Number(strictMockInput.value);
      const deps = Number(depsPerTestInput.value);
      const refactors = Number(refactorsInput.value);
      const hasContractFake = contractFakeToggle.checked;
      const hasRealDb = realDbToggle.checked;

      testsCountVal.textContent = `${tests} ${pluralRu(tests, ['тест', 'теста', 'тестов'])}`;
      strictMockVal.textContent = `${strictPct}%`;
      depsPerTestVal.textContent = `${deps} ${pluralRu(deps, ['зависимость', 'зависимости', 'зависимостей'])}`;
      refactorsVal.textContent = `${refactors} ${pluralRu(refactors, ['рефакторинг', 'рефакторинга', 'рефакторингов'])}`;

      // Expected false-positive test breakages per internal refactoring
      const breakRate = clamp((strictPct / 100) * (0.28 + deps * 0.085), 0.01, 0.85);
      const falseBreaks = Math.round(tests * breakRate);

      // Hours wasted per quarter fixing brittle tests (~7 min per broken mock test + baseline 0.3h)
      const baselineHours = Number((refactors * 0.45).toFixed(1));
      const hoursLost = Number((baselineHours + (falseBreaks * refactors * 6.5) / 60).toFixed(1));
      const costRatio = Number(Math.max(1.0, hoursLost / Math.max(0.5, baselineHours)).toFixed(1));

      // Blind spot on real integration seams (0..92%)
      let blindSpot = 18 + strictPct * 0.55 + deps * 4 - (hasRealDb ? 38 : 0) - (hasContractFake ? 14 : 0);
      blindSpot = clamp(Math.round(blindSpot), 6, 92);

      const resilience = clamp(Math.round(100 - breakRate * 105), 8, 98);
      const realSafety = clamp(100 - blindSpot, 8, 94);

      falseBreaksVal.textContent = `${falseBreaks} ${pluralRu(falseBreaks, ['тест', 'теста', 'тестов'])}`;
      falseBreaksHint.textContent =
        falseBreaks <= 4
          ? 'Рефакторинг проходит спокойно'
          : falseBreaks <= 15
          ? 'Заметный шум на каждый крупный PR'
          : 'Код боятся трогать из-за красных моков';

      hoursLostVal.textContent = `${hoursLost} ${pluralRu(hoursLost, ['час', 'часа', 'часов'])}`;
      hoursLostHint.textContent =
        costRatio > 1.2
          ? `В ${costRatio} ${pluralRu(costRatio, ['раз', 'раза', 'раз'])} дороже эталона`
          : 'Близко к минимальным затратам';

      blindSpotVal.textContent = `${blindSpot}%`;
      blindSpotHint.textContent =
        blindSpot <= 22
          ? 'Стыки БД и контрактов под защитой'
          : blindSpot <= 50
          ? 'Есть дыры на SQL или дрейфе Fake'
          : 'Моки скрывают реальные баги интеграции';

      const rows = [
        { label: 'Стойкость рефакторинга', val: resilience, cls: resilience >= 70 ? 'bar-fill-ok' : resilience >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${resilience}/100` },
        { label: 'Реальная защита стыков', val: realSafety, cls: realSafety >= 70 ? 'bar-fill-ok' : realSafety >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${realSafety}/100` },
        { label: 'Риск дрейфа и SQL-дыр', val: blindSpot, cls: blindSpot <= 25 ? 'bar-fill-ok' : blindSpot <= 50 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${blindSpot}%` }
      ];

      mockBars.innerHTML = rows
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

      if (strictPct >= 50 || (!hasRealDb && deps >= 3)) {
        mockVerdict.innerHTML = `<strong>Зона «Mock Hell»:</strong> при каждом рефакторинге падает ~${falseBreaks} ${pluralRu(falseBreaks, ['тест', 'теста', 'тестов'])}, сжигая ${hoursLost} ${pluralRu(hoursLost, ['час', 'часа', 'часов'])} в квартал (в ${costRatio} ${pluralRu(costRatio, ['раз', 'раза', 'раз'])} дороже здорового сьюта). Замените внутренние моки реальным Postgres и переведите проверки на публичный контракт.`;
      } else if (!hasRealDb || !hasContractFake) {
        mockVerdict.innerHTML = `<strong>Почти чисто, но есть риск дрейфа:</strong> рефакторинг дешёвый (~${falseBreaks} ${pluralRu(falseBreaks, ['падение', 'падения', 'падений'])}), но слепая зона составляет ${blindSpot}%. ${!hasRealDb ? 'Подключите реальный Postgres через Testcontainers.' : 'Добавьте общий контрактный тест, чтобы Fake не разошёлся с БД.'}`;
      } else {
        mockVerdict.innerHTML = `<strong>Устойчивый контур без Mock Hell:</strong> ложных падений почти нет (~${falseBreaks}), реальная защита стыков ${realSafety}/100, а команда тратит на поддержку тестов лишь ~${hoursLost} ${pluralRu(hoursLost, ['час', 'часа', 'часов'])} в квартал.`;
      }
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [testsCountInput, strictMockInput, depsPerTestInput, refactorsInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [contractFakeToggle, realDbToggle].forEach((el) => {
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
        testsCountInput.value = p.tests;
        strictMockInput.value = p.strict;
        depsPerTestInput.value = p.deps;
        refactorsInput.value = p.refactors;
        contractFakeToggle.checked = p.contractFake;
        realDbToggle.checked = p.realDb;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#mockAntipatternsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Вы добавили кэширование курсов валют в сервисе расчёта цены, и количество вызовов <code>rateClient.GetRate()</code> сократилось с 3 до 1. Из-за этого упали 9 тестов с ошибкой <code>expected 3 calls, got 1</code>. Какой антипаттерн допущен в тестах?',
        options: [
          'Использование реального контейнера PostgreSQL.',
          'Нарушение правила Stub vs Mock: на входящую операцию чтения повесили строгую проверку количества вызовов (Times), зацементировав деталь реализации.',
          'Отсутствие флага -race при запуске тестов.',
          'Недостаточное покрытие строк кода.'
        ],
        answer: 1,
        explanation: 'Чтение данных из зависимости моделируется Stub-ом без проверки числа вызовов. Оптимизация числа обращений не меняет наблюдаемый результат и не должна ронять тесты.'
      },
      {
        q: '2. Какие зависимости по классификации Хорикова являются «неуправляемыми», и для них проверка исходящего вызова через Spy или локальный HTTP-стаб оправдана?',
        options: [
          'Собственная база данных PostgreSQL этого сервиса.',
          'Внутренний helper-пакет валидации внутри того же Go-модуля.',
          'Внешний платёжный шлюз (Stripe/эквайринг), провайдер SMS и исходящие вебхуки для сторонних партнёров.',
          'Локальная структура кэша в памяти сервиса.'
        ],
        answer: 2,
        explanation: 'Неуправляемые зависимости принадлежат внешнему миру: их побочные эффекты — часть публичного контракта сервиса, и в CI их нельзя дергать по-настоящему.'
      },
      {
        q: '3. В Go-сервисе написали быстрый <code>InMemoryOrderRepo</code> (Fake) для unit-тестов. Как гарантировать, что через полгода поведение Fake не разойдётся с реальным PostgreSQL (например, по уникальным ограничениям и сортировке)?',
        options: [
          'Написать общий контрактный тест-сьют (<code>RunOrderRepoContract</code>) и прогонять его в CI и против Fake, и против реального Postgres в Testcontainers.',
          'Запретить любые миграции PostgreSQL в репозитории.',
          'Заменить Fake на go-sqlmock.',
          'Попросить ИИ раз в месяц визуально сверять два файла.'
        ],
        answer: 0,
        explanation: 'Контрактный тест-сьют автоматически держит обе реализации в одном поведенческом контракте и сразу ловит расхождение.'
      },
      {
        q: '4. Чем Spy отличается от Fake по таксономии Месароша?',
        options: [
          'Spy всегда запускается в Docker, а Fake — нет.',
          'Fake можно использовать только во фронтенде.',
          'Ничем — это два названия для мока.',
          'Fake — упрощённая рабочая реализация (например, in-memory хранилище), а Spy — дублёр, записывающий факт и аргументы исходящих вызовов для последующей проверки.'
        ],
        answer: 3,
        explanation: 'Fake моделирует состояние и логику зависимости, тогда как Spy фиксирует исходящие обращения (например, отправленные письма или HTTP-запросы шлюзу).'
      },
      {
        q: '5. В TypeScript-проекте тест оплаты использует <code>vi.mock("./apiClient")</code> и проверяет <code>expect(apiClient.post).toHaveBeenCalledWith("/pay", ...)</code>. На что лучше заменить эту конструкцию?',
        options: [
          'На перехват реального HTTP-запроса на границе сети через MSW (Mock Service Worker) с проверкой payload/заголовков и поведения компонента.',
          'На увеличение числа вызовов <code>toHaveBeenCalledTimes</code>.',
          'На снапшот объекта <code>apiClient</code>.',
          'На отключение строгой типизации в тестах.'
        ],
        answer: 0,
        explanation: 'MSW работает на границе сетевого протокола: вы можете поменять axios на fetch или переименовать внутренний клиент, и тест останется валидным и зелёным.'
      },
      {
        q: '6. Коллега предлагает заменить Testcontainers Postgres на <code>go-sqlmock</code>, чтобы ускорить тесты на 4 секунды. Какой главный риск он привносит в проект?',
        options: [
          'Тесты перестанут запускаться на macOS.',
          'Go-компилятор начнёт собирать бинарник в 2 раза дольше.',
          'Тесты перестанут проверять реальный SQL, constraint-ограничения, транзакции и типы Postgres, но начнут падать при каждом переформатировании запроса.',
          'Исчезнет возможность использовать table-driven тесты.'
        ],
        answer: 2,
        explanation: 'go-sqlmock комбинирует худшие свойства: нулевую защиту от реальных SQL/БД-багов и максимальную хрупкость при изменении текста запросов.'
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
