window.QA_LESSONS['08-concurrency-and-race-testing'] = {
  lead: 'Конкурентные баги в Go коварны: локальный прогон проходит чисто, а в пятницу вечером под пиковой нагрузкой сервис падает с fatal error: concurrent map writes или тихо сжигает 4 ГБ памяти на зависших горутинах. Разбираем механику -race, слепые зоны детектора, goleak и барьерные стресс-тесты.',
  html: `
    <section class="lesson-section">
      <h2 id="data-race-vs-race-condition">Data Race против логической гонки: почему -race ловит не всё</h2>
      <p>Разработчики часто ставят знак равенства между зелёным <code>go test -race</code> и безопасностью конкурентного кода. Это опасная иллюзия. В Go существуют два разных класса дефектов:</p>
      <ul>
        <li><strong>Data Race (гонка данных):</strong> две горутины одновременно обращаются к одной ячейке памяти без синхронизации, и хотя бы одно обращение — запись. По спецификации Go Memory Model поведение программы становится неопределённым (вплоть до порчи заголовка среза, падения рантайма или чтения наполовину записанного интерфейса). Именно это ловит флаг <code>-race</code>.</li>
        <li><strong>Race Condition (логическая гонка):</strong> каждое отдельное обращение к памяти защищено мьютексом, поэтому <code>-race</code> молчит. Но бизнес-инвариант всё равно рушится из-за чередования шагов разных горутин (классический паттерн <em>check-then-act</em>).</li>
      </ul>
      <p>Простой пример логической гонки: метод <code>Balance()</code> берёт <code>mu.Lock()</code>, читает 100 рублей и отпускает мьютекс; следом вызывающий код проверяет <code>if bal &gt;= 100</code> и вызывает <code>Withdraw(100)</code>, который снова берёт <code>mu.Lock()</code>. Две горутины одновременно пройдут проверку и спишут по 100 рублей. Детектор гонок покажет идеальный зелёный отчёт, а счёт уйдёт в минус.</p>

      <div class="widget-card" id="concurrencyDefenseWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре барьера против конкурентных багов в Go</div>
            <div class="widget-subtitle">Кликните по любому инструменту (или нажмите Enter), чтобы увидеть его механику и слепые зоны</div>
          </div>
          <span class="badge badge-cobalt">-race · Start Gate · goleak</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Схема четырёх барьеров проверки конкурентного кода в Go: Race Detector, Start Gate, goleak и Stress CI">
              <defs>
                <marker id="qa08Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ОБНАРУЖЕНИЕ ПАМЯТИ И ГОРУТИН</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПРОВОКАЦИЯ ИНТЕРЛИВИНГА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa08Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa08Arrow)" />
                <line class="svg-arrow" x1="364" y1="176" x2="412" y2="86" marker-end="url(#qa08Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa08Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa08Arrow)" />
              </g>

              <g class="svg-node active" data-node="tsan" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. go test -race</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">ThreadSanitizer v3</text>
              </g>

              <g class="svg-node" data-node="goleak" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. uber-go/goleak</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">VerifyTestMain / None</text>
              </g>

              <g class="svg-node" data-node="shutdown" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Отмена context и таймаут теста</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">ловит дедлоки и зависшие каналы</text>
              </g>

              <g class="svg-node" data-node="gate" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Start Gate</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">close(start) для N горутин</text>
              </g>

              <g class="svg-node" data-node="stress" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Стресс-флаги</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">-count=50 -shuffle=on</text>
              </g>

              <g class="svg-node" data-node="invariant" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Проверка бизнес-инварианта после барьера</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">сумма == const · ровно 1 победитель · 0 потерь</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="concurrencyInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="race-detector-internals">Как работает Go Race Detector и чего он не видит</h2>
      <p>Флаг <code>-race</code> компилирует программу с инструментацией библиотеки ThreadSanitizer (C/C++ рантайм, встроенный в Go; требуется CGO). На каждое чтение и запись памяти рантайм обновляет теневую память (shadow memory) и векторные часы (vector clocks) для отношений <em>happens-before</em> между горутинами: операции с каналами, мьютексами, <code>sync/atomic</code> и запуском <code>go fn()</code>.</p>
      <p>Цена инструментации заметна: потребление памяти вырастает в 5–10 раз, время работы — в 2–20 раз, а число одновременно отслеживаемых горутин ограничено (в ранних версиях до 8 128, в актуальном TSan v3 лимит выше, но всё равно конечен). При этом детектор даёт <strong>ноль ложных срабатываний</strong>: если <code>-race</code> сообщил о гонке данных, она реально существует в коде.</p>
      <p>Но у динамического анализа есть фундаментальное ограничение: <strong>детектор видит только те ветки кода, которые фактически выполнились конкурентно во время этого прогона</strong>. Если ваш тест запускает воркер в одиночку или две горутины случайно разминулись во времени (первая успела завершиться до старта второй), <code>-race</code> промолчит. Ещё три класса проблем тоже проходят мимо него: дедлоки (взаимная блокировка мьютексов), утечки горутин на вечном чтении из канала и логические гонки поверх мьютексов.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Ловушка кеширования тестов в Go</div>
        <p>Команда <code>go test -race ./...</code> без изменений в файлах отдаст кешированный результат <code>(cached)</code> за 0 мс. Для охоты за плавающей гонкой всегда отключайте кеш флагом <code>-count=1</code> (или запускайте серию <code>go test -race -count=30 -shuffle=on ./internal/cache/...</code>).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="goleak-and-shutdown">Утечки горутин, uber-go/goleak и тест graceful shutdown</h2>
      <p>В Go запуск фоновой горутины стоит 2 КБ стека, поэтому её легко «забыть». Классическая авария: HTTP-хендлер запускает горутину для фонового запроса и пишет результат в небуферизованный канал <code>resCh &lt;- val</code>. Клиент отвалился по таймауту, хендлер вышел по <code>&lt;-ctx.Done()</code> и перестал читать из <code>resCh</code>. Горутина повисла навсегда. При 50 таймаутах в секунду за ночь сервис накапливает миллионы зависших горутин и погибает от OOMKilled.</p>
      <p>Библиотека <code>go.uber.org/goleak</code> закрывает этот класс багов за три строки. Вы вызываете <code>goleak.VerifyTestMain(m)</code> на уровне пакета (или <code>defer goleak.VerifyNone(t)</code> в конкретном тесте). В конце прогона <code>goleak</code> снимает снимок стеков через <code>runtime.Stack</code>, отбрасывает служебные горутины рантайма и валит тест с точным стектрейсом каждой посторонней горутины.</p>

<pre><code>func TestMain(m *testing.M) {
    // Проверяет, что после всех тестов пакета не осталось висячих горутин
    goleak.VerifyTestMain(m,
        // Если пул драйвера открывает фоновую горутину намеренно:
        goleak.IgnoreTopFunction("database/sql.(*DB).connectionOpener"),
    )
}

func TestWorkerPool_StopsCleanlyOnCancel(t *testing.T) {
    defer goleak.VerifyNone(t)

    ctx, cancel := context.WithCancel(context.Background())
    pool := NewWorkerPool(4)

    done := make(chan error, 1)
    go func() {
        done &lt;- pool.Run(ctx)
    }()

    // Подаём несколько задач, затем резко отменяем контекст
    for i := 0; i &lt; 20; i++ {
        pool.Submit(Job{ID: i})
    }
    cancel()

    select {
    case err := &lt;-done:
        if err != nil &amp;&amp; !errors.Is(err, context.Canceled) {
            t.Fatalf("unexpected shutdown err: %v", err)
        }
    case &lt;-time.After(2 * time.Second):
        t.Fatal("worker pool deadlocked on shutdown")
    }
}</code></pre>

      <p>Важная деталь: <code>defer goleak.VerifyNone(t)</code> плохо сочетается с <code>t.Parallel()</code> внутри одного пакета, потому что в момент завершения вашего теста соседние параллельные тесты ещё работают и их горутины попадут в снимок как «утечка». Поэтому для параллельных тестов используйте пакетный <code>goleak.VerifyTestMain(m)</code> — он запускается один раз, когда все тесты пакета уже завершились, либо передавайте <code>goleak.IgnoreCurrent()</code> в начале последовательного теста.</p>
    </section>

    <section class="lesson-section">
      <h2 id="barrier-and-stress">Барьерный старт и стресс-прогон: как заставить гонку взорваться</h2>
      <p>Если вы просто напишете цикл <code>for i := 0; i &lt; 10; i++ { go fn() }</code>, на быстром процессоре первые три горутины успеют выполнить короткий код ещё до того, как планировщик создаст четвёртую. В итоге вместо конкурентного столкновения получается почти последовательный прогон.</p>
      <p>Решает проблему паттерн <strong>Start Gate (стартовый барьер)</strong>: все N горутин стартуют, отмечают готовность через <code>ready.Done()</code> и замирают на чтении общего канала <code>&lt;-start</code>. Когда все готовы, тест закрывает канал <code>close(start)</code>, мгновенно высвобождая всю толпу одновременно. После <code>wg.Wait()</code> тест проверяет итоговый бизнес-инвариант.</p>

<pre><code>func TestPromoLimiter_ConcurrentRedeem(t *testing.T) {
    limiter := NewMemoryPromoLimiter(1) // ровно 1 использование
    const workers = 32

    var ready, done sync.WaitGroup
    ready.Add(workers)
    done.Add(workers)
    start := make(chan struct{})
    var wins atomic.Int32

    for i := 0; i &lt; workers; i++ {
        go func() {
            defer done.Done()
            ready.Done()
            &lt;-start // ждём общего сигнала старта
            if limiter.TryRedeem("PROMO2026") {
                wins.Add(1)
            }
        }()
    }

    ready.Wait()
    close(start)
    done.Wait()

    if got := wins.Load(); got != 1 {
        t.Fatalf("redeemed %d times, want exactly 1", got)
    }
}</code></pre>

      <p>Чтобы выжать максимум из планировщика в CI или при отладке бага, комбинируйте флаги: <code>go test -race -count=50 -shuffle=on -cpu=1,4,8 ./internal/limiter/...</code>. Флаг <code>-cpu=1,4,8</code> прогоняет тест при разном <code>GOMAXPROCS</code> — часть гонок лучше всплывает на одном потоке при вытеснении, а часть только при настоящем параллелизме на нескольких ядрах.</p>

      <div class="widget-card" id="raceCatchSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор обнаружения плавающей гонки в CI</div>
            <div class="widget-subtitle">Подберите число горутин, повторов -count и барьер Start Gate, чтобы увидеть реальный шанс поймать гонку до прода</div>
          </div>
          <span class="badge badge-accent">Race Catch Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="racePresets">
            <button type="button" class="preset-btn active" data-preset="naive">Наивный тест (2 горутины, 1 прогон)</button>
            <button type="button" class="preset-btn" data-preset="race-only">Только -race без барьера</button>
            <button type="button" class="preset-btn" data-preset="barrier-stress">Start Gate + -race + -count=30</button>
            <button type="button" class="preset-btn" data-preset="hardcore">Тяжёлая охота (64 горутины, -count=100)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Горутин в конкурентном тесте</span>
                <span class="calc-field-val" id="raceGoroutinesVal">2</span>
              </span>
              <input type="range" id="raceGoroutinesInput" min="2" max="64" step="2" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Число повторов (-count=N)</span>
                <span class="calc-field-val" id="raceCountVal">1</span>
              </span>
              <input type="range" id="raceCountInput" min="1" max="100" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Узость окна гонки (чем меньше, тем реже)</span>
                <span class="calc-field-val" id="raceWindowVal">Среднее (5%)</span>
              </span>
              <input type="range" id="raceWindowInput" min="1" max="10" step="1" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Конфигураций -cpu (1, 4, 8...)</span>
                <span class="calc-field-val" id="raceCpuVal">1</span>
              </span>
              <input type="range" id="raceCpuInput" min="1" max="4" step="1" value="1" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="raceGateToggle" />
              <span>Стартовый барьер (<code>close(start)</code>)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="raceFlagToggle" />
              <span>Флаг <code>-race</code> (ThreadSanitizer)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="raceLogicalToggle" />
              <span>Это логическая гонка поверх мьютекса</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Шанс поймать баг в PR</div>
              <div class="metric-value" id="raceProbVal">9%</div>
              <div class="metric-hint" id="raceProbHint">Высокий риск пропустить в прод</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время стресс-прогона</div>
              <div class="metric-value" id="raceTimeVal">0.1 с</div>
              <div class="metric-hint" id="raceTimeHint">С учётом оверхеда -race</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Ожидаемо прогонов до красного</div>
              <div class="metric-value" id="raceRunsVal">11</div>
              <div class="metric-hint" id="raceRunsHint">Среднее число запусков</div>
            </div>
          </div>

          <div class="bar-rows" id="raceBars"></div>
          <div class="calc-verdict" id="raceVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="concurrency-patterns-compare">Что именно проверять в разных конкурентных компонентах</h2>
      <p>У кэша, пула воркеров и HTTP-сервера разные точки отказа. Переключите вкладки ниже, чтобы увидеть минимальный чек-лист проверок для каждого узла.</p>

      <div class="widget-card" id="concurrencyPatternsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Матрица проверок конкурентных узлов Go</div>
            <div class="widget-subtitle">Конкретные сценарии, которые нужно закрыть автотестом до мержа</div>
          </div>
          <span class="badge badge-violet">Cache · Pool · Shutdown</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="cache">In-memory кэш / RWMutex</button>
            <button type="button" class="tab-btn" data-tab="pool">Worker Pool / errgroup</button>
            <button type="button" class="tab-btn" data-tab="server">Graceful Shutdown</button>
          </div>

          <div class="tab-panel active" data-panel="cache">
            <p><strong>Главные риски:</strong> параллельная запись и чтение <code>map</code>, гонка в double-checked locking при промахе (thundering herd / <code>singleflight</code>), возврат указателя или среза, который вызывающий код мутирует снаружи.</p>
            <p><strong>Обязательный тест:</strong> 32 горутины за Start Gate одновременно делают <code>Get</code>, <code>Set</code>, <code>Delete</code> и <code>Invalidate</code> на одном наборе ключей под <code>-race</code>. Для <code>singleflight</code> дополнительно проверяем счётчик вызовов загрузчика: при 32 одновременных промахах база должна дёрнуться ровно 1 раз.</p>
          </div>

          <div class="tab-panel" data-panel="pool">
            <p><strong>Главные риски:</strong> паника в одной задаче не перехватывается и роняет весь процесс; первая ошибка в <code>errgroup.WithContext</code> отменяет контекст, но остальные воркеры зависают при попытке отправить результат в небуферизованный канал; закрытие канала задач со стороны получателя вызывает панику <code>send on closed channel</code>.</p>
            <p><strong>Обязательный тест:</strong> подать 100 задач, на третьей вернуть ошибку, убедиться, что все воркеры завершились за &lt; 500 мс, <code>goleak.VerifyNone(t)</code> зелёный, а паника в обработчике превращается в возвращаемую ошибку (если пул обязан её изолировать).</p>
          </div>

          <div class="tab-panel" data-panel="server">
            <p><strong>Главные риски:</strong> активный запрос обрывается на полуслове при <code>SIGTERM</code>, либо наоборот — зависший keep-alive клиент держит <code>Shutdown</code> до принудительного <code>SIGKILL</code> от Kubernetes.</p>
            <p><strong>Обязательный тест:</strong> запустить медленный запрос, дождаться через канал-сигнал, что он зашёл внутрь хендлера (без <code>time.Sleep</code>!), вызвать <code>srv.Shutdown(ctx)</code>, отпустить хендлер и проверить два инварианта: текущий запрос получил 200 OK, а новый запрос, отправленный после начала <code>Shutdown</code>, получил отказ соединения.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-concurrency-traps">Четыре ловушки ИИ в конкурентных тестах</h2>
      <p>ИИ-агенты часто создают видимость проверки многопоточности, но на деле пишут тесты, которые физически не могут поймать гонку.</p>

      <div class="accordion-list" id="concTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Горутины запускаются, но не синхронизируются с концом теста</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Агент пишет <code>go worker.Process(job)</code>, следом ставит <code>time.Sleep(10 * time.Millisecond)</code> и завершает тест без <code>wg.Wait()</code>. Тест успевает закончиться до того, как горутина доходит до <code>t.Errorf</code>, что к тому же вызывает панику рантайма <code>Fail in goroutine after TestX has completed</code>. Всегда дожидайтесь <code>wg.Wait()</code> до выхода из теста и не вызывайте <code>t.Fatalf</code> из дочерних горутин.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Вызов t.Fatalf внутри дочерней горутины</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Документация Go прямо запрещает вызывать <code>t.FailNow</code> / <code>t.Fatalf</code> / <code>require.*</code> не из главной горутины теста: они делают <code>runtime.Goexit()</code>, останавливая только дочернюю горутину и оставляя <code>wg.Wait()</code> в вечном дедлоке. Собирайте ошибки в буферизованный канал <code>errCh</code> или используйте <code>errgroup</code>, а <code>t.Fatalf</code> вызывайте в главной горутине.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Тест проверяет только «не упало с паникой», без проверки инварианта</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Запустить 20 горутин и в конце ничего не проверить (кроме отсутствия паники) — любимый приём генерации тестов на скорую руку. Такой тест поймает Data Race под <code>-race</code>, но пропустит двойное списание, потерянное событие или отрицательный остаток. Всегда проверяйте финальное состояние после барьера.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Использование atomic только в тесте, чтобы заглушить -race</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Иногда после красного <code>-race</code> агент оборачивает вызовы тестируемого сервиса в мьютекс прямо внутри тестового файла. Гонка в тесте исчезает, но продакшен-код остаётся сломанным. Синхронизация в тесте допустима только для собственных счётчиков теста, никогда — вокруг вызовов SUT.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, где сработает <code>-race</code>, где нужен <code>goleak</code>, а где поможет только барьерный тест инварианта.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: аудит фоновых горутин и -race в своём сервисе</div>
        <p>Запустите в одном из пакетов с фоновыми воркерами или кэшем команду <code>go test -race -count=10 -shuffle=on ./...</code>. Затем добавьте <code>goleak.VerifyTestMain(m)</code> в <code>main_test.go</code> этого пакета и прогоните тесты ещё раз. Посмотрите, какие горутины остались висеть после завершения тестов (HTTP keep-alive соединения, незакрытые тикеры, забытые контексты) и запишите найденные точки утечки в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>The Go Memory Model (go.dev/ref/mem)</strong> — формальное определение happens-before, гонок данных и гарантий каналов/мьютексов в Go.</li>
        <li><strong>Go Data Race Detector Documentation (go.dev/doc/articles/race_detector)</strong> — устройство ThreadSanitizer, ограничения по памяти и флаги запуска.</li>
        <li><strong>Uber Engineering — goleak (github.com/uber-go/goleak)</strong> — документация по поиску утечек горутин через <code>VerifyTestMain</code> и <code>VerifyNone</code>.</li>
        <li><strong>Go Official Blog — «Introducing the Go Race Detector»</strong> — разбор реальных гонок из стандартной библиотеки и продакшен-сервисов.</li>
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

    /* 1. Interactive Concurrency Defense Diagram */
    const concNodes = {
      tsan: {
        title: '1. Go Race Detector (go test -race)',
        badge: 'Обязательный CI-гейт',
        desc: 'Инструментирует каждое чтение и запись памяти через ThreadSanitizer. Отслеживает векторные часы и отношения happens-before без ложных срабатываний.',
        leftLabel: 'Что ловит гарантированно',
        leftVal: 'Несинхронизированный доступ к map, срезам, полям структур, флагам и общим переменным при параллельном выполнении.',
        rightLabel: 'Слепая зона',
        rightVal: 'Не видит дедлоки, утечки горутин, логические гонки под мьютексами и ветки кода, которые не столкнулись в текущем запуске.'
      },
      goleak: {
        title: '2. Детектор утечек горутин (uber-go/goleak)',
        badge: 'VerifyTestMain / VerifyNone',
        desc: 'Сравнивает стек активных горутин после окончания тестов со списком системных горутин Go. Если воркер завис на чтении канала или тикер не остановлен — тест падает со стектрейсом.',
        leftLabel: 'Как подключать правильно',
        leftVal: 'Через TestMain(m) на уровне пакета — работает совместимо с t.Parallel() во всех тестах пакета.',
        rightLabel: 'Когда нужен IgnoreTopFunction',
        rightVal: 'Только для осознанно долгих горутин драйверов (например, connectionOpener), но не для маскировки своих багов.'
      },
      shutdown: {
        title: '3. Отмена context и верхний таймаут',
        badge: 'Защита от дедлоков',
        desc: 'Каждый тест с фоновыми воркерами обязан проверять реакцию на cancel() и иметь верхний предел ожидания (select с time.After или go test -timeout 30s).',
        leftLabel: 'Что проверяем',
        leftVal: 'После cancel() воркер не блокируется навечно на отправке в небуферизованный канал и корректно освобождает ресурсы.',
        rightLabel: 'Если пропустить',
        rightVal: 'В проде зависший воркер будет копить горутины, а в CI тест повиснет на дефолтные 10 минут до таймаута.'
      },
      gate: {
        title: '4. Стартовый барьер (Start Gate)',
        badge: 'ready.Wait() → close(start)',
        desc: 'Синхронизирует старт 16–64 горутин в одну микросекунду. Без барьера ранние горутины часто успевают отработать до создания поздних.',
        leftLabel: 'Зачем нужен канал ready',
        leftVal: 'Гарантирует, что планировщик уже запустил все горутины и поставил их перед линией старта до сигнала close(start).',
        rightLabel: 'Что нельзя делать внутри горутин',
        rightVal: 'Нельзя вызывать t.Fatalf или require.* из дочерних горутин — только собирать ошибки в канал и проверять в главной.'
      },
      stress: {
        title: '5. Стресс-флаги (-count, -shuffle, -cpu)',
        badge: 'Повторное перемешивание',
        desc: 'Флаг -count=30 отключает кеш Go и прогоняет тест тридцать раз подряд, -shuffle=on меняет порядок тестов, а -cpu=1,4,8 меняет режим планировщика.',
        leftLabel: 'Когда крутить -count=100',
        leftVal: 'При правке мьютексов, кэшей, пулов и воспроизведении плавающих инцидентов из прода перед отправкой PR.',
        rightLabel: 'Бюджет CI',
        rightVal: 'В обычном PR хватит -race -count=1 -shuffle=on; тяжёлый стресс -count=50 держите на критических пакетах или nightly.'
      },
      invariant: {
        title: '6. Проверка бизнес-инварианта после барьера',
        badge: 'Ловит логические гонки',
        desc: 'После wg.Wait() тест сверяет математику домена: одноразовый промокод сработал ровно 1 раз, сумма переводов между счетами не изменилась, все N задач обработаны без дублей.',
        leftLabel: 'Почему это критично',
        leftVal: 'Единственный способ поймать check-then-act гонку, когда мьютексы расставлены «по кускам» и -race считает код чистым.',
        rightLabel: 'Хороший признак',
        rightVal: 'Инвариант сформулирован на языке бизнеса, а не завязан на внутренние счётчики мьютекса.'
      }
    };

    const inspectorEl = rootEl.querySelector('#concurrencyInspector');
    const svgNodes = rootEl.querySelectorAll('#concurrencyDefenseWidget .svg-node');

    function selectNode(key) {
      const d = concNodes[key] || concNodes.tsan;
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
    selectNode('tsan');

    /* 2. Race Catch Probability Simulator */
    const racePresets = {
      naive: { goroutines: 2, count: 1, win: 5, cpu: 1, gate: false, raceFlag: false, logical: false },
      'race-only': { goroutines: 8, count: 1, win: 4, cpu: 1, gate: false, raceFlag: true, logical: false },
      'barrier-stress': { goroutines: 32, count: 30, win: 3, cpu: 2, gate: true, raceFlag: true, logical: false },
      hardcore: { goroutines: 64, count: 100, win: 2, cpu: 3, gate: true, raceFlag: true, logical: true }
    };

    const goroutinesInput = rootEl.querySelector('#raceGoroutinesInput');
    const countInput = rootEl.querySelector('#raceCountInput');
    const windowInput = rootEl.querySelector('#raceWindowInput');
    const cpuInput = rootEl.querySelector('#raceCpuInput');
    const gateToggle = rootEl.querySelector('#raceGateToggle');
    const flagToggle = rootEl.querySelector('#raceFlagToggle');
    const logicalToggle = rootEl.querySelector('#raceLogicalToggle');

    const goroutinesVal = rootEl.querySelector('#raceGoroutinesVal');
    const countVal = rootEl.querySelector('#raceCountVal');
    const windowVal = rootEl.querySelector('#raceWindowVal');
    const cpuVal = rootEl.querySelector('#raceCpuVal');

    const probVal = rootEl.querySelector('#raceProbVal');
    const probHint = rootEl.querySelector('#raceProbHint');
    const timeVal = rootEl.querySelector('#raceTimeVal');
    const timeHint = rootEl.querySelector('#raceTimeHint');
    const runsVal = rootEl.querySelector('#raceRunsVal');
    const runsHint = rootEl.querySelector('#raceRunsHint');
    const barsEl = rootEl.querySelector('#raceBars');
    const verdictEl = rootEl.querySelector('#raceVerdict');
    const presetBtns = rootEl.querySelectorAll('#racePresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateRaceSim() {
      const g = Number(goroutinesInput.value);
      const count = Number(countInput.value);
      const win = Number(windowInput.value); // 1..10
      const cpuConfigs = Number(cpuInput.value);
      const hasGate = gateToggle.checked;
      const hasRace = flagToggle.checked;
      const isLogical = logicalToggle.checked;

      goroutinesVal.textContent = `${g} ${pluralRu(g, ['горутина', 'горутины', 'горутин'])}`;
      countVal.textContent = `${count} ${pluralRu(count, ['повтор', 'повтора', 'повторов'])}`;
      const winLabel = win <= 2 ? 'Очень узкое' : win <= 5 ? 'Среднее' : 'Широкое';
      windowVal.textContent = `${winLabel} (${win}%)`;
      cpuVal.textContent = `${cpuConfigs} ${pluralRu(cpuConfigs, ['режим', 'режима', 'режимов'])}`;

      // Single-run collision probability
      const baseP = win * 0.008; // 0.8%..8%
      const goroutineFactor = Math.min(4.2, 0.6 + Math.log2(g) * 0.65);
      const gateFactor = hasGate ? 2.8 : 0.75;
      // -race detects data race even without visible corruption (huge boost), but gives 0 boost to logical races
      const detectorFactor = isLogical ? 1.0 : (hasRace ? 3.5 : 0.45);
      const pSingle = clamp(baseP * goroutineFactor * gateFactor * detectorFactor, 0.003, 0.92);

      const totalTrials = count * cpuConfigs;
      const catchProb = clamp(Math.round((1 - Math.pow(1 - pSingle, totalTrials)) * 100), 1, 100);
      const expectedRuns = Math.max(1, Math.round(1 / pSingle));

      // Estimated duration in seconds
      const perRunMs = (4 + g * 0.45) * (hasRace ? 4.5 : 1.0);
      const totalSec = (perRunMs * totalTrials) / 1000;
      const timeText = totalSec < 1 ? `${Math.round(totalSec * 1000)} мс` : `${totalSec.toFixed(1)} с`;

      probVal.textContent = `${catchProb}%`;
      probHint.textContent =
        catchProb >= 90
          ? 'Надёжный барьер до мержа'
          : catchProb >= 60
          ? 'Ловит чаще половины раз, но риск остаётся'
          : 'Баг почти наверняка проскочит в прод';

      timeVal.textContent = timeText;
      timeHint.textContent = hasRace
        ? 'С инструментацией ThreadSanitizer (~4.5×)'
        : 'Без оверхеда -race (быстро, но слепо к Data Race)';

      runsVal.textContent = `${expectedRuns} ${pluralRu(expectedRuns, ['запуск', 'запуска', 'запусков'])}`;
      runsHint.textContent = `Шанс на 1 запуск: ~${Math.round(pSingle * 100)}%`;

      const speedScore = clamp(Math.round(100 - totalSec * 2.8), 10, 99);
      const signalQuality = isLogical
        ? clamp(Math.round(catchProb * (hasGate ? 1 : 0.75)), 5, 99)
        : clamp(Math.round(catchProb * (hasRace ? 1 : 0.5)), 5, 99);

      const rows = [
        { label: 'Шанс поймать в PR', val: catchProb, note: `${catchProb}%` },
        { label: 'Качество сигнала', val: signalQuality, note: `${signalQuality}/100` },
        { label: 'Скорость в CI', val: speedScore, note: timeText }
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

      if (isLogical && !hasGate) {
        verdictEl.innerHTML = `<strong>Логическая гонка поверх мьютекса:</strong> флаг <code>-race</code> здесь бессилен, а без Start Gate шанс поймать нарушение инварианта лишь ${catchProb}%. Добавьте барьер <code>close(start)</code>, увеличьте число горутин и проверяйте итоговое состояние домена.`;
      } else if (!isLogical && !hasRace) {
        verdictEl.innerHTML = `<strong>Слепой прогон без -race:</strong> при Data Race программа может молча портить память без паники, поэтому шанс детекции всего ${catchProb}%. Включите <code>go test -race</code> как обязательный шаг в CI.`;
      } else if (catchProb >= 90) {
        verdictEl.innerHTML = `<strong>Сильная провокация гонки:</strong> ${g} ${pluralRu(g, ['горутина', 'горутины', 'горутин'])} и ${totalTrials} ${pluralRu(totalTrials, ['прогон', 'прогона', 'прогонов'])} дают ${catchProb}% вероятности вскрыть дефект за ${timeText}.`;
      } else {
        verdictEl.innerHTML = `<strong>Недостаточное давление:</strong> при узком окне (${win}%) шанс поймать гонку равен ${catchProb}%. Увеличьте <code>-count</code> или добавьте Start Gate, чтобы сжать момент столкновения горутин.`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [goroutinesInput, countInput, windowInput, cpuInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateRaceSim();
      });
    });
    [gateToggle, flagToggle, logicalToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateRaceSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = racePresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        goroutinesInput.value = p.goroutines;
        countInput.value = p.count;
        windowInput.value = p.win;
        cpuInput.value = p.cpu;
        gateToggle.checked = p.gate;
        flagToggle.checked = p.raceFlag;
        logicalToggle.checked = p.logical;
        updateRaceSim();
      });
    });
    updateRaceSim();

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#concurrencyPatternsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#concurrencyPatternsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Accordion */
    rootEl.querySelectorAll('#concTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Код списания делает <code>mu.Lock(); bal := a.bal; mu.Unlock()</code>, затем проверяет <code>if bal &gt;= amount</code> и вызывает <code>mu.Lock(); a.bal -= amount; mu.Unlock()</code>. Что покажет <code>go test -race</code>?',
        options: [
          'Упадёт с DATA RACE на первом же запуске.',
          'Упадёт с предупреждением о двойной блокировке мьютекса.',
          'Пройдёт зелёным: гонки данных нет, но есть логическая гонка (check-then-act), которую поймает только тест бизнес-инварианта под барьером.',
          'Выдаст ошибку компиляции при включённом CGO.'
        ],
        answer: 2,
        explanation: 'Каждое обращение к памяти синхронизировано мьютексом, поэтому ThreadSanitizer не видит Data Race. Атомарность операции «проверил и списал» нарушена — это ловит тест инварианта баланса.'
      },
      {
        q: '2. Почему вызов <code>require.NoError(t, err)</code> или <code>t.Fatalf</code> внутри дочерней горутины, запущенной из теста, считается серьёзным багом?',
        options: [
          'Они вызывают runtime.Goexit() только в дочерней горутине, не прерывая родительский тест и часто оставляя wg.Wait() в дедлоке.',
          'Пакет testing запрещает читать указатель *testing.T из других горутин на уровне компилятора.',
          'Они автоматически выключают флаг -race для текущего теста.',
          'Они замедляют выполнение теста в 100 раз.'
        ],
        answer: 0,
        explanation: 't.FailNow (внутри t.Fatalf и require) обязан вызываться только в главной горутине теста. Из воркеров возвращайте ошибки через канал или errgroup.'
      },
      {
        q: '3. Вы запускаете в тесте <code>defer goleak.VerifyNone(t)</code>, но тесты в этом пакете помечены <code>t.Parallel()</code>. Чем это грозит?',
        options: [
          'goleak перестанет проверять утечки и молча пропустит баги.',
          'Ложными падениями: goleak примет живые горутины соседних параллельных тестов за утечку вашего теста.',
          'Go отключит параллелизм во всём репозитории.',
          'Потребуется запускать Docker для каждого теста.'
        ],
        answer: 1,
        explanation: 'Снимок runtime.Stack общий на процесс. Для пакетов с t.Parallel() подключайте goleak.VerifyTestMain(m), который срабатывает один раз после всех тестов пакета.'
      },
      {
        q: '4. Зачем в конкурентном тесте использовать паттерн Start Gate (<code>ready.Wait()</code> и <code>close(start)</code>) вместо простого цикла <code>for i := 0; i &lt; 20; i++ { go fn() }</code>?',
        options: [
          'Чтобы сэкономить память на стеке горутин.',
          'Чтобы обойти ограничение GOMAXPROCS на число ядер.',
          'Чтобы детектор -race не ругался на цикл for.',
          'Чтобы гарантированно столкнуть все 20 горутин в одной точке времени, иначе ранние успевают завершиться до старта поздних.'
        ],
        answer: 3,
        explanation: 'Без барьера короткая критическая секция часто выполняется почти последовательно, и гонка остаётся скрытой до продакшена.'
      },
      {
        q: '5. Вы повторно запустили <code>go test -race ./internal/cache</code> без изменения файлов, и команда отработала за 0.01 с с пометкой <code>(cached)</code>. Что это значит?',
        options: [
          'Go переиспользовал прошлый результат и реально не запускал код; для нового прогона нужен флаг <code>-count=1</code> (или <code>-count=30</code>).',
          'ThreadSanitizer доказал математическое отсутствие гонок в пакете.',
          'Флаг -race был проигнорирован из-за отсутствия тестов в пакете.',
          'Кеш нужно чистить вручную удалением /tmp.'
        ],
        answer: 0,
        explanation: 'Кеш go test не знает о недетерминированных гонках. Для воспроизведения плавающих дефектов всегда передавайте -count=N и -shuffle=on.'
      },
      {
        q: '6. Как надёжно протестировать, что <code>http.Server.Shutdown</code> дожидается активного запроса, но отвергает новые, не вставляя <code>time.Sleep</code>?',
        options: [
          'Поставить time.Sleep(500 * time.Millisecond) перед Shutdown и надеяться на удачу.',
          'Проверить только, что srv.Shutdown(ctx) не возвращает ошибку на пустом сервере без запросов.',
          'Замокать net.Listener и проверить счётчик вызовов Close().',
          'Внутри тестового хендлера закрыть канал entered (сигнал, что запрос внутри), ждать канала release, в тесте после &lt;-entered запустить Shutdown и затем закрыть release.'
        ],
        answer: 3,
        explanation: 'Синхронизация через каналы entered/release делает сценарий 100% детерминированным: вы точно знаете, что Shutdown начался ровно во время обработки активного запроса.'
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
