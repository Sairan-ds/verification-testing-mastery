window.QA_LESSONS['06-testable-architecture-seams'] = {
  lead: 'Если для проверки простого бизнес-правила нужно поднять базу, подменить глобальные часы и замокать пять сервисов, виноват не фреймворк тестирования — виновата архитектура. Разбираем Functional Core / Imperative Shell, узкие порты в Go и TypeScript, детерминизм времени и швы Майкла Физерса для спасения legacy-кода.',
  html: `
    <section class="lesson-section">
      <h2 id="why-hard-to-test-means-bad-design">Почему «код невозможно протестировать» — это диагноз архитектуры</h2>
      <p>Большинство мучений с тестами начинается задолго до открытия <code>*_test.go</code> или <code>*.test.ts</code>. В типичном хендлере вперемешку живут чтение HTTP-запроса, вызов <code>time.Now()</code>, генерация <code>uuid.New()</code>, два SQL-запроса, сложная формула расчёта штрафа и отправка события в Kafka. Попытка написать тест на такой монстр немедленно толкает либо в 6 хрупких моков, либо в медленный E2E с <code>time.Sleep</code>.</p>
      <p>Боль при тестировании — лучший бесплатный архитектурный линтер. Если функцию тяжело проверить в отрыве от окружения, значит в ней <strong>смешаны принятие решений и побочные эффекты I/O</strong>. Особую опасность представляют скрытые глобальные зависимости: <code>time.Now()</code>, <code>Date.now()</code>, <code>math/rand</code>, переменные окружения <code>os.Getenv</code> и глобальные синглтоны. Из-за них тест проходит в 14:00 по Москве и таинственно падает 31 декабря в 23:55 UTC.</p>
      <p>Сильные инженеры решают это не хитрыми библиотеками monkey-patching, а двумя простыми принципами: <strong>отделением чистого ядра от императивной оболочки</strong> и <strong>узкими детерминированными швами (Seams)</strong>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="functional-core-shell">Functional Core / Imperative Shell: чистое ядро и тонкая оболочка</h2>
      <p>Гэри Бернхардт сформулировал паттерн <em>Functional Core, Imperative Shell</em>, который идеально ложится и на Go, и на TypeScript. Идея простая: вся сложная логика решений — расчёт скидок, допуски тарифов, переходы FSM, проверка просрочки подписки — живёт в <strong>чистых функциях</strong> (Functional Core). Они не знают ни про БД, ни про HTTP, ни про системные часы: принимают обычные структуры данных + текущее время <code>now</code> и возвращают новое состояние или список команд.</p>
      <p>Вокруг ядра стоит тонкая <strong>императивная оболочка (Imperative Shell)</strong>. В ней почти нет <code>if</code>: она лишь читает данные из БД, берёт <code>clock.Now()</code>, отдаёт их ядру и записывает результат обратно в Postgres или Outbox. В итоге 40 граничных сценариев проверяются чистыми тестами за 3 миллисекунды без единого мока, а оболочка — 3–5 интеграционными тестами против реальной БД.</p>

      <div class="widget-card" id="seamsArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия Functional Core / Imperative Shell</div>
            <div class="widget-subtitle">Кликните по любому блоку (или нажмите Enter), чтобы увидеть его роль и способ тестирования</div>
          </div>
          <span class="badge badge-cobalt">Core + Shell</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 248" role="img" aria-label="Архитектура Functional Core и Imperative Shell с портами Clock, IDGen и реальной БД">
              <defs>
                <marker id="qa06Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="220" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ИМПЕРАТИВНАЯ ОБОЛОЧКА (I/O) ОБОРАЧИВАЕТ ЧИСТОЕ ДЕТЕРМИНИРОВАННОЕ ЯДРО</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="168" y1="86" x2="206" y2="86" marker-end="url(#qa06Arrow)" />
                <line class="svg-arrow" x1="368" y1="86" x2="408" y2="86" marker-end="url(#qa06Arrow)" />
                <line class="svg-arrow" x1="598" y1="86" x2="626" y2="148" marker-end="url(#qa06Arrow)" />
                <line class="svg-arrow" x1="286" y1="154" x2="286" y2="122" marker-end="url(#qa06Arrow)" />
                <line class="svg-arrow" x1="504" y1="122" x2="504" y2="152" marker-end="url(#qa06Arrow)" />
              </g>

              <g class="svg-node" data-node="transport" tabindex="0">
                <rect x="28" y="54" width="140" height="64" rx="10" />
                <text class="node-label" x="98" y="82" text-anchor="middle">1. Транспорт</text>
                <text class="node-sub" x="98" y="101" text-anchor="middle">HTTP · Kafka · UI</text>
              </g>

              <g class="svg-node" data-node="shell-read" tabindex="0">
                <rect x="208" y="54" width="160" height="64" rx="10" />
                <text class="node-label" x="288" y="82" text-anchor="middle">2. Shell: чтение</text>
                <text class="node-sub" x="288" y="101" text-anchor="middle">БД + Clock + ID</text>
              </g>

              <g class="svg-node active" data-node="core" tabindex="0">
                <rect x="410" y="54" width="188" height="64" rx="10" />
                <text class="node-label" x="504" y="82" text-anchor="middle">3. Functional Core</text>
                <text class="node-sub" x="504" y="101" text-anchor="middle">0 I/O · 0 моков · &lt; 1 мс</text>
              </g>

              <g class="svg-node" data-node="ports" tabindex="0">
                <rect x="208" y="156" width="160" height="58" rx="10" />
                <text class="node-label" x="288" y="182" text-anchor="middle">4. Узкие порты</text>
                <text class="node-sub" x="288" y="199" text-anchor="middle">Clock · IDGen · Gateway</text>
              </g>

              <g class="svg-node" data-node="decisions" tabindex="0">
                <rect x="410" y="156" width="188" height="58" rx="10" />
                <text class="node-label" x="504" y="182" text-anchor="middle">5. План эффектов</text>
                <text class="node-sub" x="504" y="199" text-anchor="middle">Invoice + OutboxEvent</text>
              </g>

              <g class="svg-node" data-node="shell-write" tabindex="0">
                <rect x="614" y="156" width="138" height="58" rx="10" />
                <text class="node-label" x="683" y="182" text-anchor="middle">6. Shell: запись</text>
                <text class="node-sub" x="683" y="199" text-anchor="middle">Tx Postgres / Outbox</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="seamsInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="idiomatic-go-ports">Узкие интерфейсы на стороне потребителя и детерминизм в Go</h2>
      <p>В Go есть два частых перегиба. Первый — вообще не отделять логику от <code>*pgxpool.Pool</code> и <code>time.Now()</code>. Второй (его обожают ИИ-агенты, обученные на Java) — создавать гигантский интерфейс <code>IOrderRepository</code> на 18 методов в пакете реализации «на всякий случай, для моков». Оба подхода вредны.</p>
      <p>Идиоматичный Go опирается на правило <strong>«Accept interfaces, return structs»</strong> и узкие порты из 1–2 методов, объявленные <em>там, где их используют</em>. А для времени и идентификаторов вообще часто хватает простого функционального поля <code>now func() time.Time</code> или параметра <code>now time.Time</code> в чистой функции ядра:</p>

      <pre><code>// Go: Functional Core (чистая функция — 0 I/O, время передаётся явно)
type LateFeeDecision struct {
    FeeCents    int64
    ShouldBlock bool
}

func EvaluateOverdue(inv Invoice, now time.Time) LateFeeDecision {
    if inv.PaidAt != nil || !now.After(inv.DueAt) {
        return LateFeeDecision{}
    }
    daysLate := int64(now.Sub(inv.DueAt).Hours() / 24)
    fee := min(inv.AmountCents/2, daysLate*150_00) // 150 ₽/день, потолок 50%
    return LateFeeDecision{
        FeeCents:    fee,
        ShouldBlock: daysLate &gt;= 14,
    }
}

// Imperative Shell: узкие порты на стороне потребителя (по 1 методу)
type InvoiceStore interface {
    GetForUpdate(ctx context.Context, id string) (Invoice, error)
    SaveDecision(ctx context.Context, id string, d LateFeeDecision) error
}

type BillingShell struct {
    store InvoiceStore
    now   func() time.Time // в проде time.Now, в тесте фиксированная дата
}

func (s *BillingShell) ApplyOverdue(ctx context.Context, id string) error {
    inv, err := s.store.GetForUpdate(ctx, id)
    if err != nil {
        return err
    }
    decision := EvaluateOverdue(inv, s.now())
    return s.store.SaveDecision(ctx, id, decision)
}</code></pre>

      <p>Посмотрите на цену проверки: <code>EvaluateOverdue</code> тестируется на 15 граничных датах (23:59, 00:00, 13-й день, 14-й день, потолок 50%, уже оплачен) за <strong>0.2 миллисекунды</strong> с полной воспроизводимостью, а <code>BillingShell</code> проверяется парой интеграционных тестов против реального Postgres с подставленным <code>now</code>. Такой код одинаково легко читать человеку и безопасно изменять через кодинг-агента, не боясь скрытых побочных эффектов.</p>
    </section>

    <section class="lesson-section">
      <h2 id="deterministic-ts-architecture">Детерминизм в TypeScript: логика вне UI-компонентов и без глобальных патчей</h2>
      <p>Во фронтенде и Node.js та же проблема: бизнес-правила распиханы по <code>useEffect</code>, хукам и шаблонам JSX/Vue, внутри торчат <code>new Date()</code> и <code>crypto.randomUUID()</code>. Чтобы протестировать, покажется ли баннер истекающей подписки за 3 дня до продления, приходится патчить глобальный <code>Date</code> через <code>vi.useFakeTimers()</code>, который потом конфликтует с асинхронными промисами и MSW.</p>
      <p>Вынесение правила в чистый TypeScript-модуль с явным параметром <code>nowMs</code> и узким типом порта убирает 90% боли:</p>

      <pre><code>// TypeScript: чистый модуль ядра (легко тестировать и в Vitest, и переиспользовать)
export type BannerKind = 'none' | 'renew-soon' | 'grace-period' | 'expired';

export interface SubscriptionSnapshot {
  status: 'active' | 'cancelled';
  expiresAtMs: number;
  graceDays: number;
}

export function resolveSubscriptionBanner(
  sub: SubscriptionSnapshot,
  nowMs: number,
): BannerKind {
  if (sub.status === 'cancelled') return 'none';
  const dayMs = 86_400_000;
  const diffDays = (sub.expiresAtMs - nowMs) / dayMs;

  if (diffDays &gt; 3) return 'none';
  if (diffDays &gt;= 0) return 'renew-soon';
  if (diffDays &gt;= -sub.graceDays) return 'grace-period';
  return 'expired';
}

// Узкий порт времени для оболочки / стора (дефолт — системные часы)
export type Clock = () =&gt; number;
export function createSubscriptionStore(clock: Clock = Date.now) {
  return {
    getBanner(sub: SubscriptionSnapshot): BannerKind {
      return resolveSubscriptionBanner(sub, clock());
    },
  };
}</code></pre>

      <p>В тесте не нужен никакой <code>vi.useFakeTimers()</code>: передаёте фиксированный timestamp <code>Date.UTC(2026, 1, 28, 23, 59)</code> и за миллисекунду проверяете переход через границу суток, високосный год и окончание grace-периода.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Скрытая зависимость</th>
              <th>Почему ломает тесты</th>
              <th>Чистый шов в Go</th>
              <th>Чистый шов в TypeScript</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Текущее время</strong></td>
              <td>Флейки в полночь, на смене месяца и в разных таймзонах CI.</td>
              <td>Параметр <code>now time.Time</code> или поле <code>now func() time.Time</code>.</td>
              <td>Аргумент <code>nowMs: number</code> или порт <code>clock = Date.now</code>.</td>
            </tr>
            <tr>
              <td><strong>Генератор ID / UUID</strong></td>
              <td>Невозможно детерминированно сравнить ключи идемпотентности и события.</td>
              <td>Поле <code>newID func() string</code> со счётчиком в тесте.</td>
              <td>Опция <code>newId = () =&gt; crypto.randomUUID()</code>.</td>
            </tr>
            <tr>
              <td><strong>Случайность (Jitter / A-B)</strong></td>
              <td>Плавающие ветки и невоспроизводимые падения бэкоффа.</td>
              <td>Передача локального <code>*rand.Rand</code> с фиксированным seed.</td>
              <td>Параметр <code>rng: () =&gt; number</code> с фиксированной последовательностью.</td>
            </tr>
            <tr>
              <td><strong>Переменные окружения</strong></td>
              <td>Гонки при <code>t.Parallel()</code> из-за глобального <code>os.Setenv</code>.</td>
              <td>Парсинг <code>Config</code> один раз в <code>main</code> и передача структурой.</td>
              <td>Явный объект <code>config</code> аргументом фабрики, без чтения <code>process.env</code> вглубь.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-trap">
        <div class="callout-title">Ловушка «тестируемость ради интерфейсов» в коде от ИИ</div>
        <p>Кодинг-агенты часто воспринимают запрос «сделай код тестируемым» слишком буквально: плодят по интерфейсу на каждый struct, добавляют контейнеры DI и 200 строк бойлерплейта. Настоящая тестируемая архитектура делает кода <strong>меньше и проще</strong>: чистые функции вообще не требуют интерфейсов, а узкий порт нужен лишь на границе неуправляемого I/O и недетерминизма (время, ID, внешняя сеть). Если после рефакторинга файлов стало вдвое больше, а тесты всё ещё мокают внутренние вызовы, значит шов проложен не в том месте.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="seams-refactoring-lab">Калькулятор тестируемости и окупаемости швов</h2>
      <p>Не каждый кусок кода нужно немедленно переписывать под гексагональную архитектуру: лишние интерфейсы на 15 методов ради «чистоты» создают только шум и лишние файлы. Проверьте в симуляторе, как доля логики в чистом ядре, число глобальных зависимостей и размер интерфейсов влияют на индекс тестируемости и скорость отладки.</p>

      <div class="widget-card" id="seamsCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор архитектуры швов (Architecture Seams Lab)</div>
            <div class="widget-subtitle">Оцените, сколько времени экономит вынос логики в Functional Core и отказ от жирных интерфейсов</div>
          </div>
          <span class="badge badge-accent">Seams &amp; Core Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="seamsPresets">
            <button type="button" class="preset-btn active" data-preset="monolith-handler">Толстый хендлер (SQL + time.Now)</button>
            <button type="button" class="preset-btn" data-preset="di-boilerplate">Лишние интерфейсы на 12 методов</button>
            <button type="button" class="preset-btn" data-preset="functional-core">Functional Core + узкие порты</button>
            <button type="button" class="preset-btn" data-preset="legacy-rescue">Пошаговое спасение legacy</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля сложной логики в чистом ядре (без I/O)</span>
                <span class="calc-field-val" id="corePctVal">10%</span>
              </span>
              <input type="range" id="corePctInput" min="0" max="90" step="10" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Скрытых глобалей (<code>time.Now</code>, env, синглтоны)</span>
                <span class="calc-field-val" id="globalsVal">6 штук</span>
              </span>
              <input type="range" id="globalsInput" min="0" max="10" step="1" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Среднее число методов в интерфейсе-порте</span>
                <span class="calc-field-val" id="methodsVal">8 методов</span>
              </span>
              <input type="range" id="methodsInput" min="1" max="12" step="1" value="8" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Бизнес-сценариев на проверку в модуле</span>
                <span class="calc-field-val" id="rulesVal">24 сценария</span>
              </span>
              <input type="range" id="rulesInput" min="4" max="40" step="4" value="24" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="clockInjectToggle" />
              <span>Внедрены <code>Clock</code> и детерминированный <code>IDGen</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="shellIntegToggle" checked />
              <span>Оболочка покрыта 3–5 интеграционными тестами с реальной БД</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Индекс тестируемости</div>
              <div class="metric-value" id="testabilityVal">32 / 100</div>
              <div class="metric-hint" id="testabilityHint">Высокая связанность с окружением</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Прогон проверки правил</div>
              <div class="metric-value" id="feedbackMsVal">2 840 мс</div>
              <div class="metric-hint" id="feedbackMsHint">Тяжёлый цикл через I/O</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Скорость написания и отладки</div>
              <div class="metric-value" id="debugGainVal">1.0 раза</div>
              <div class="metric-hint" id="debugGainHint">Против базового толстого хендлера</div>
            </div>
          </div>

          <div class="bar-rows" id="seamsBars"></div>
          <div class="calc-verdict" id="seamsVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="legacy-seams-playbook">Швы (Seams) Майкла Физерса для спасения legacy-кода</h2>
      <p>В реальном проекте редко дают две недели на переписывание старого модуля с нуля. Майкл Физерс в книге <em>Working Effectively with Legacy Code</em> ввёл понятие <strong>шва (Seam)</strong> — точки, где можно подменить поведение кода в тесте без масштабной переделки архитектуры. Переключите вкладки ниже, чтобы выбрать самый дешёвый шов под свою задачу.</p>

      <div class="widget-card" id="seamsTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре практических шва для Go и TypeScript</div>
            <div class="widget-subtitle">От самого простого параметра до фиксации поведения legacy перед правкой</div>
          </div>
          <span class="badge badge-violet">4 Practical Seams</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="param">1. Parameter Seam</button>
            <button type="button" class="tab-btn" data-tab="fn">2. Function Field Seam</button>
            <button type="button" class="tab-btn" data-tab="port">3. Narrow Port Seam</button>
            <button type="button" class="tab-btn" data-tab="char">4. Characterization Test</button>
          </div>

          <div class="tab-panel active" data-panel="param">
            <p><strong>Когда применять:</strong> внутри функции зашиты <code>time.Now()</code>, <code>Date.now()</code> или <code>uuid.New()</code>.</p>
            <p><strong>Как ввести за 2 минуты:</strong> выделите внутреннюю функцию <code>calc(order, now)</code>, принимающую время аргументом, а публичный метод оставьте обёрткой <code>return calc(order, time.Now())</code>. Ноль новых интерфейсов, ноль риска сломать вызывающий код, мгновенный детерминизм.</p>
          </div>

          <div class="tab-panel" data-panel="fn">
            <p><strong>Когда применять:</strong> нужно подменить один коллбэк (генератор ID, чтение фича-флага, случайный jitter) без создания отдельного интерфейса и мок-файла.</p>
            <p><strong>Как ввести:</strong> добавьте в структуру поле <code>newID func() string</code> (в конструкторе ставится <code>uuid.NewString</code>; в TS — параметр по умолчанию <code>newId = crypto.randomUUID</code>). В тесте подставляется счётчик <code>id-1, id-2</code> — читаемо и без бойлерплейта.</p>
          </div>

          <div class="tab-panel" data-panel="port">
            <p><strong>Когда применять:</strong> legacy-метод напрямую зовёт внешний SDK (Stripe, S3, чужой gRPC) и мешает тестировать обработку ошибок.</p>
            <p><strong>Как ввести:</strong> объявите прямо рядом с потребителем интерфейс на 1–2 нужных метода (<code>type PaymentCharger interface { Charge(ctx, req) (Receipt, error) }</code>). Не тащите туда остальные 14 методов SDK. Реальная обёртка реализует его неявно в Go или тонким адаптером в TS.</p>
          </div>

          <div class="tab-panel" data-panel="char">
            <p><strong>Когда применять:</strong> перед вами 400 строк критического legacy-кода без документации, и вы боитесь что-то сломать при выносе ядра.</p>
            <p><strong>Как ввести:</strong> сначала напишите 5–8 характеризующих тестов (Characterization Tests), фиксирующих <em>фактическое текущее поведение</em> кода на реальных входах (даже если оно кажется странным). Только когда этот страховочный контур стал зелёным, извлекайте Functional Core — и каждый шаг проверяйте прогоном.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как отличить здоровую тестируемую архитектуру от лишнего DI-бойлерплейта и скрытых глобальных ловушек.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: вытащить одно чистое правило из хендлера</div>
        <p>Откройте самый длинный HTTP-хендлер или UI-компонент в вашем текущем проекте. Найдите в нём одно бизнес-правило, завязанное на <code>time.Now()</code> / <code>Date.now()</code> или на чтение БД. Набросайте в заметках сигнатуру чистой функции <code>Functional Core</code> (что входит, что выходит) и минимальный шов (Parameter или Function Field), который позволит проверить 8 граничных случаев за 1 мс без моков.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Gary Bernhardt — «Boundaries» (Functional Core, Imperative Shell)</strong> — эталонный доклад о том, как разделение чистых решений и I/O-оболочки избавляет от моков и медленных тестов.</li>
        <li><strong>Michael Feathers — «Working Effectively with Legacy Code»</strong> — классика по безопасному введению швов (Seams) и характеризующих тестов в сложный существующий код.</li>
        <li><strong>Dave Cheney — «Practical Go: Real World Advice for Writing Maintainable Go Programs»</strong> — идиоматичные узкие интерфейсы на стороне потребителя и отказ от лишней абстракции.</li>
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

    /* 1. Interactive Functional Core / Imperative Shell SVG */
    const archNodes = {
      transport: {
        title: '1. Транспортный слой (HTTP / gRPC / Kafka / UI)',
        badge: 'Тонкий адаптер · 0 бизнес-формул',
        desc: 'Разбирает JSON/Protobuf, проверяет аутентификацию/права и маппит доменные ошибки в HTTP-коды (400/403/409/422). Не содержит расчётов скидок и правил FSM.',
        leftLabel: 'Как тестировать',
        leftVal: 'Функциональным тестом через реальный роутер (httptest / bufconn) или Testing Library + MSW.',
        rightLabel: 'Сигнал тревоги',
        rightVal: 'Если внутри HTTP-хендлера больше 40 строк и три вложенных if — бизнес-логика утекла в транспорт.'
      },
      'shell-read': {
        title: '2. Императивная оболочка: сбор контекста и времени',
        badge: 'Чтение из БД и портов',
        desc: 'Оболочка загружает текущее состояние сущностей из Postgres, берёт текущее время из Clock и передаёт неизменяемый снимок данных в чистое ядро.',
        leftLabel: 'Главная задача',
        leftVal: 'Собрать все внешние факты (запись в БД, текущий timestamp, флаги) до принятия решения.',
        rightLabel: 'Что уходит в прошлое',
        rightVal: 'Внутри ядра больше не нужно вызывать БД по ходу расчёта или гадать, какое сегодня число.'
      },
      core: {
        title: '3. Функциональное ядро (Functional Core)',
        badge: 'Чистые функции · 0 I/O · < 1 мс',
        desc: 'Все сложные формулы, проверки границ, таблицы решений и переходы состояний живут здесь. Одинаковый вход всегда даёт одинаковый выход — без сети, без БД, без гонок и без моков.',
        leftLabel: 'Идеальный тест',
        leftVal: 'Table-driven unit-тесты на 20–50 граничных случаев + fuzzing/property-based тесты, пролетающие за миллисекунды.',
        rightLabel: 'Выигрыш с ИИ',
        rightVal: 'Кодинг-агенту легко читать и безопасно править чистые функции, а баг в формуле мгновенно ловится без Docker.'
      },
      ports: {
        title: '4. Узкие порты на стороне потребителя',
        badge: '1–2 метода · без лишнего DI',
        desc: 'Для времени, генераторов ID и внешних шлюзов объявляем минимальные порты (или простые функциональные поля now func() time.Time) прямо в пакете потребителя.',
        leftLabel: 'Антипаттерн',
        leftVal: 'Создавать интерфейс на 15 методов ради одного метода GetByID — каждый новый метод ломает все заглушки.',
        rightLabel: 'Правило Go и TS',
        rightVal: 'Не вводите интерфейс, пока нет хотя бы двух реальных причин (внешняя граница или детерминизм времени/ID).'
      },
      decisions: {
        title: '5. Возврат явного плана эффектов (Value / Command)',
        badge: 'Наблюдаемый результат',
        desc: 'Вместо того чтобы внутри расчёта дергать email.Send() и db.Update(), ядро возвращает структуру решения: новая сумма, флаг блокировки и список доменных событий для Outbox.',
        leftLabel: 'Почему это удобно',
        leftVal: 'Тест просто сравнивает возвращённую структуру через go-cmp или expect().toEqual() — никаких Spy на внутренние вызовы.',
        rightLabel: 'Бонус надёжности',
        rightVal: 'Оболочка записывает изменение состояния и события Outbox в одной ACID-транзакции.'
      },
      'shell-write': {
        title: '6. Императивная оболочка: атомарная запись',
        badge: 'Реальный Postgres в тестах',
        desc: 'Применяет решение ядра в реальной транзакции БД (с SELECT FOR UPDATE или оптимистичной версией) и фиксирует Outbox-события.',
        leftLabel: 'Как тестировать',
        leftVal: '3–5 интеграционными тестами против реального Postgres (Testcontainers) + барьерный тест с -race.',
        rightLabel: 'Сколько нужно тестов',
        rightVal: 'Мало! Все 30 комбинаций формул уже проверены в ядре, здесь проверяем только транзакцию, SQL и конкурентность.'
      }
    };

    const inspectorEl = rootEl.querySelector('#seamsInspector');
    const svgNodes = rootEl.querySelectorAll('#seamsArchWidget .svg-node');

    function selectNode(key) {
      const d = archNodes[key] || archNodes.core;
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
    selectNode('core');

    /* 2. Interactive Architecture Seams Calculator */
    const presets = {
      'monolith-handler': { corePct: 10, globals: 6, methods: 8, rules: 24, clock: false, shellInteg: true },
      'di-boilerplate': { corePct: 20, globals: 2, methods: 12, rules: 24, clock: true, shellInteg: false },
      'functional-core': { corePct: 80, globals: 0, methods: 2, rules: 24, clock: true, shellInteg: true },
      'legacy-rescue': { corePct: 50, globals: 2, methods: 3, rules: 20, clock: true, shellInteg: true }
    };

    const corePctInput = rootEl.querySelector('#corePctInput');
    const globalsInput = rootEl.querySelector('#globalsInput');
    const methodsInput = rootEl.querySelector('#methodsInput');
    const rulesInput = rootEl.querySelector('#rulesInput');
    const clockInjectToggle = rootEl.querySelector('#clockInjectToggle');
    const shellIntegToggle = rootEl.querySelector('#shellIntegToggle');

    const corePctVal = rootEl.querySelector('#corePctVal');
    const globalsVal = rootEl.querySelector('#globalsVal');
    const methodsVal = rootEl.querySelector('#methodsVal');
    const rulesVal = rootEl.querySelector('#rulesVal');

    const testabilityVal = rootEl.querySelector('#testabilityVal');
    const testabilityHint = rootEl.querySelector('#testabilityHint');
    const feedbackMsVal = rootEl.querySelector('#feedbackMsVal');
    const feedbackMsHint = rootEl.querySelector('#feedbackMsHint');
    const debugGainVal = rootEl.querySelector('#debugGainVal');
    const debugGainHint = rootEl.querySelector('#debugGainHint');
    const seamsBars = rootEl.querySelector('#seamsBars');
    const seamsVerdict = rootEl.querySelector('#seamsVerdict');
    const presetBtns = rootEl.querySelectorAll('#seamsPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const corePct = Number(corePctInput.value);
      const globals = Number(globalsInput.value);
      const methods = Number(methodsInput.value);
      const rules = Number(rulesInput.value);
      const hasClock = clockInjectToggle.checked;
      const hasShellInteg = shellIntegToggle.checked;

      corePctVal.textContent = `${corePct}%`;
      globalsVal.textContent = `${globals} ${pluralRu(globals, ['штука', 'штуки', 'штук'])}`;
      methodsVal.textContent = `${methods} ${pluralRu(methods, ['метод', 'метода', 'методов'])}`;
      rulesVal.textContent = `${rules} ${pluralRu(rules, ['сценарий', 'сценария', 'сценариев'])}`;

      // Determinism score (0..100)
      const determinism = clamp(Math.round(94 - globals * 9 + (hasClock ? 12 : -14)), 8, 99);
      // Interface ergonomics (narrow ports 1-3 methods are best; fat >6 hurt)
      const portErgonomics = clamp(Math.round(100 - Math.max(0, methods - 2) * 8.5), 14, 98);
      // Seam coverage score (pure core + shell integration)
      const seamCoverage = clamp(Math.round(corePct * 0.55 + (hasShellInteg ? 42 : 8)), 12, 97);

      // Runtime for checking business rules: pure core rules take ~0.4ms each; I/O-coupled rules take ~130ms each
      const pureRules = Math.round((rules * corePct) / 100);
      const ioRules = Math.max(0, rules - pureRules);
      const shellFixedMs = hasShellInteg ? 320 : 0;
      const feedbackMs = Math.max(2, Math.round(pureRules * 0.5 + ioRules * 130 + shellFixedMs));
      const speedScore = clamp(Math.round(100 - Math.log10(Math.max(10, feedbackMs)) * 22 + 24), 10, 98);

      // Composite testability index
      const testability = clamp(
        Math.round(corePct * 0.34 + determinism * 0.28 + portErgonomics * 0.2 + seamCoverage * 0.18),
        10,
        98
      );

      // Speedup factor in writing & debugging tests vs monolithic handler baseline
      const baselineFriction = 4.6;
      const currentFriction = Math.max(0.75, 4.4 - (corePct / 100) * 2.4 + globals * 0.16 + Math.max(0, methods - 3) * 0.15 - (hasClock ? 0.5 : 0));
      const debugGain = Number(clamp(baselineFriction / currentFriction, 0.7, 6.2).toFixed(1));

      testabilityVal.textContent = `${testability} / 100`;
      testabilityHint.textContent =
        testability >= 75
          ? 'Чистые швы и мгновенные тесты'
          : testability >= 48
          ? 'Рабочая база, но есть лишнее трение'
          : 'Код зацементирован с окружением';

      feedbackMsVal.textContent =
        feedbackMs >= 1000 ? `${(feedbackMs / 1000).toFixed(2)} с` : `${feedbackMs} мс`;
      feedbackMsHint.textContent = `${pureRules} в чистом ядре · ${ioRules} через I/O`;

      debugGainVal.textContent = `${debugGain} ${pluralRu(debugGain, ['раз', 'раза', 'раз'])}`;
      debugGainHint.textContent =
        debugGain >= 2.2 ? 'Быстрая разработка и правки с ИИ' : 'Много возни с окружением в каждом тесте';

      const rows = [
        { label: 'Детерминизм (Clock/ID)', val: determinism, cls: determinism >= 70 ? 'bar-fill-ok' : determinism >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${determinism}/100` },
        { label: 'Узость портов', val: portErgonomics, cls: portErgonomics >= 70 ? 'bar-fill-ok' : portErgonomics >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${methods} ${pluralRu(methods, ['метод', 'метода', 'методов'])}` },
        { label: 'Скорость фидбека', val: speedScore, cls: speedScore >= 70 ? 'bar-fill-ok' : speedScore >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: feedbackMs >= 1000 ? `${(feedbackMs / 1000).toFixed(1)} с` : `${feedbackMs} мс` },
        { label: 'Защита стыков Shell', val: seamCoverage, cls: seamCoverage >= 70 ? 'bar-fill-ok' : seamCoverage >= 45 ? 'bar-fill-warn' : 'bar-fill-bad', note: `${seamCoverage}/100` }
      ];

      seamsBars.innerHTML = rows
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

      if (methods >= 8) {
        seamsVerdict.innerHTML = `<strong>Перекос в жирные интерфейсы:</strong> порты по ${methods} ${pluralRu(methods, ['методу', 'метода', 'методов'])} создают лишний DI-бойлерплейт и хрупкие заглушки. Сожмите порты до 1–2 методов на стороне потребителя и перенесите расчёты в чистые функции.`;
      } else if (globals >= 4 || !hasClock) {
        seamsVerdict.innerHTML = `<strong>Недетерминированный код:</strong> ${globals} ${pluralRu(globals, ['скрытый глобал', 'скрытых глобала', 'скрытых глобалов'])} и системное время внутри логики гарантируют флейки на стыке суток и таймзон. Передайте <code>now</code> параметром в ядро — это даст прирост скорости отладки в 2–3 раза без переписывания сервиса.`;
      } else if (!hasShellInteg) {
        seamsVerdict.innerHTML = `<strong>Ядро чистое, но оболочка не проверена:</strong> чистые правила бегают быстро, но без 3–5 интеграционных тестов Shell против реальной БД вы не поймаете SQL, транзакции и маппинг транспорта.`;
      } else {
        seamsVerdict.innerHTML = `<strong>Эталонный баланс Core + Shell:</strong> индекс тестируемости ${testability}/100, детерминизм ${determinism}/100, а отладка и добавление новых правил идут в ${debugGain} ${pluralRu(debugGain, ['раз', 'раза', 'раз'])} быстрее, чем в толстом хендлере.`;
      }
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [corePctInput, globalsInput, methodsInput, rulesInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [clockInjectToggle, shellIntegToggle].forEach((el) => {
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
        corePctInput.value = p.corePct;
        globalsInput.value = p.globals;
        methodsInput.value = p.methods;
        rulesInput.value = p.rules;
        clockInjectToggle.checked = p.clock;
        shellIntegToggle.checked = p.shellInteg;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Tabs (4 Seams) */
    const tabBtns = rootEl.querySelectorAll('#seamsTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#seamsTabsWidget .tab-panel');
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
        q: '1. Функция расчёта штрафа за просрочку платежа внутри вызывает <code>time.Now()</code>, делает <code>SELECT</code> в Postgres и шлёт письмо в SMTP. Как лучше всего перестроить её по паттерну Functional Core / Imperative Shell?',
        options: [
          'Оставить всё в одной функции, но обернуть <code>time.Now()</code> в глобальную переменную пакета и замокать SQL через go-sqlmock.',
          'Вынести расчёт штрафа и решение о блокировке в чистую функцию <code>EvaluateOverdue(inv, now)</code> без I/O, а чтение из БД, передачу <code>now</code> и отправку оставить в тонкой оболочке.',
          'Перенести проверку функции исключительно в Playwright E2E с задержкой <code>time.Sleep</code>.',
          'Создать общий интерфейс на 15 методов для всех таблиц базы данных.'
        ],
        answer: 1,
        explanation: 'Вынос чистой логики решений отделяет 30 граничных сценариев от БД и часов, а тонкая оболочка легко покрывается 3–4 интеграционными тестами.'
      },
      {
        q: '2. В Go-сервисе пакет <code>billing</code> нуждается только в одном методе <code>GetInvoice(ctx, id)</code> из пакета <code>storage</code>, у которого 14 методов. Где и какого размера должен быть интерфейс по идиоме Go?',
        options: [
          'Интерфейс из 14 методов в пакете <code>storage</code>.',
          'Глобальный интерфейс <code>IDatabase</code> в корне репозитория.',
          'Узкий интерфейс из 1 метода, объявленный прямо в пакете-потребителе <code>billing</code> (или вообще без интерфейса, если оболочка тестируется против реального Postgres).',
          'Отдельный пакет <code>interfaces</code> со всеми структурами проекта.'
        ],
        answer: 2,
        explanation: 'В Go интерфейсы принадлежат потребителю и должны быть минимальными: это убирает лишнюю связанность и избавляет от переписывания заглушек при росте storage.'
      },
      {
        q: '3. Тест во фронтенде на TypeScript проверяет показ предупреждения «подписка истекает через 3 дня», используя <code>Date.now()</code> внутри React-компонента, и начинает падать в конце месяца из-за часового пояса CI-раннера. Какой самый чистый способ сделать его детерминированным?',
        options: [
          'Вынести правило расчёта статуса баннера в чистую функцию <code>resolveSubscriptionBanner(sub, nowMs)</code> с явным параметром времени (или инжектируемым <code>Clock</code>), а в тесте передавать фиксированный UTC timestamp.',
          'Менять системную таймзону CI-раннера перед каждым тестом.',
          'Проверять только на 15-е число, а в остальные дни делать <code>test.skip</code>.',
          'Добавить в тест <code>setTimeout</code> на 1 секунду.'
        ],
        answer: 0,
        explanation: 'Явная передача времени (Parameter Seam) делает тест 100% воспроизводимым в любом часовом поясе и не требует глобальных патчей Date.'
      },
      {
        q: '4. Вам нужно безопасно отрефакторить 350-строчную legacy-функцию расчёта налогов, у которой нет тестов и актуальной спецификации. С чего начать по методике Майкла Физерса?',
        options: [
          'Сразу переписать функцию с нуля «как кажется правильным».',
          'Удалить все глобальные переменные и только потом запускать сервис на проде.',
          'Заменить все вызовы на <code>gomock</code> без запуска реального кода.',
          'Сначала написать характеризующие тесты (Characterization Tests), фиксирующие фактическое поведение legacy на ключевых входах, и лишь затем извлекать чистое ядро.'
        ],
        answer: 3,
        explanation: 'Характеризующие тесты создают страховочную сетку до первой правки, гарантируя, что вы не сломаете скрытые правила, о которых никто уже не помнит.'
      },
      {
        q: '5. Кодинг-агент в Go-проекте сгенерировал интерфейс на каждую структуру и по 3 файла моков для простого CRUD-модуля без внешней интеграции. Почему это вредно?',
        options: [
          'Лишние абстракции ухудшают читаемость, затрудняют навигацию «Go to Definition» и подталкивают к хрупким мокам вместо простых тестов против реальной БД.',
          'Go-компилятор не поддерживает более 5 интерфейсов в одном пакете.',
          'Интерфейсы замедляют сетевые запросы PostgreSQL в 10 раз.',
          'Из-за интерфейсов невозможно запустить <code>go test -race</code>.'
        ],
        answer: 0,
        explanation: 'Интерфейс нужен там, где есть реальный шов (внешний шлюз, Clock, полиморфизм), а не для каждого внутреннего класса «по привычке».'
      },
      {
        q: '6. Вы вынесли всю формулу расчёта тарифа в Functional Core и покрыли её 35 чистыми unit-тестами. Достаточно ли этого, чтобы отказаться от интеграционных тестов Imperative Shell?',
        options: [
          'Да, если покрытие ядра равно 100%, оболочка не может содержать багов.',
          'Да, достаточно добавить линтер.',
          'Нет: оболочка отвечает за SQL, транзакции, блокировки, права доступа и сериализацию, поэтому ей нужны 3–5 интеграционных тестов с реальной БД и транспортом.',
          'Нет, нужно продублировать все 35 формульных кейсов ещё раз в Playwright.'
        ],
        answer: 2,
        explanation: 'Functional Core гарантирует правильность решений, а короткий интеграционный сьют Shell проверяет, что данные корректно читаются, блокируются и сохраняются.'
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
