window.QA_LESSONS['07-go-table-driven-and-subtests'] = {
  lead: 'В Go тестирование встроено в сам тулчейн, но плохой Go-тест вредит не меньше, чем его отсутствие: раздутая таблица с пятнадцатью флагами, гонка в t.Parallel и паузы time.Sleep превращают CI в лотерею. Разбираем идиоматичные table-driven тесты, go-cmp, golden files и виртуальное время через testing/synctest в Go 1.24–1.25.',
  html: `
    <section class="lesson-section">
      <h2 id="table-driven-craft">Table-driven тесты: когда помогают, а когда превращаются в кашу</h2>
      <p>Табличные тесты (table-driven tests) стали стандартом Go благодаря простоте: один цикл <code>for _, tc := range tests</code> с <code>t.Run(tc.name, ...)</code> проверяет десяток входных комбинаций без дублирования кода. Для чистых функций вроде расчёта комиссии, парсера заголовков или конечного автомата статусов таблица читается за секунды и легко дополняется новыми границами.</p>
      <p>Проблема возникает, когда в одну таблицу сваливают несовместимые сценарии с побочными эффектами. В кейсе появляются поля <code>wantErr</code>, <code>skipAuth</code>, <code>expectEmailSent</code>, <code>mockDBFailure</code>, <code>customClock</code>, а тело <code>t.Run</code> обрастает шестью уровнями <code>if</code>. Такой тест приходится отлаживать как отдельный сервис, потому что по заголовку кейса не ясно, какая ветка выполнилась.</p>
      <p><strong>Правило простое:</strong> если в теле <code>t.Run</code> больше двух веток по флагам кейса, делите таблицу на отдельные функции — позитивные расчёты в <code>TestCalcFee</code>, отказы валидации в <code>TestCalcFee_InvalidInput</code>, а многошаговые потоки линейно.</p>

      <div class="widget-card" id="goSubtestFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Жизненный цикл subtest, t.Parallel и t.Cleanup в Go</div>
            <div class="widget-subtitle">Кликните по любому этапу (или выберите клавишей Enter), чтобы увидеть порядок выполнения и частые ошибки</div>
          </div>
          <span class="badge badge-cobalt">Go testing lifecycle</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 240" role="img" aria-label="Схема жизненного цикла родительского теста, параллельных subtests и хуков t.Cleanup в Go">
              <defs>
                <marker id="qa07Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="356" height="212" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПОДГОТОВКА И РЕГИСТРАЦИЯ</text>

              <rect x="388" y="14" width="378" height="212" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="402" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПАРАЛЛЕЛЬНЫЙ ПРОГОН И ОЧИСТКА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="84" x2="200" y2="84" marker-end="url(#qa07Arrow)" />
                <line class="svg-arrow" x1="278" y1="116" x2="278" y2="144" marker-end="url(#qa07Arrow)" />
                <line class="svg-arrow" x1="354" y1="176" x2="404" y2="84" marker-end="url(#qa07Arrow)" />
                <line class="svg-arrow" x1="564" y1="84" x2="588" y2="84" marker-end="url(#qa07Arrow)" />
                <line class="svg-arrow" x1="670" y1="116" x2="670" y2="144" marker-end="url(#qa07Arrow)" />
              </g>

              <g class="svg-node active" data-node="parent" tabindex="0">
                <rect x="28" y="52" width="148" height="64" rx="10" />
                <text class="node-label" x="102" y="80" text-anchor="middle">1. TestParent</text>
                <text class="node-sub" x="102" y="99" text-anchor="middle">setup + t.Cleanup</text>
              </g>

              <g class="svg-node" data-node="loop" tabindex="0">
                <rect x="202" y="52" width="152" height="64" rx="10" />
                <text class="node-label" x="278" y="80" text-anchor="middle">2. Цикл t.Run</text>
                <text class="node-sub" x="278" y="99" text-anchor="middle">создаёт subtests</text>
              </g>

              <g class="svg-node" data-node="pause" tabindex="0">
                <rect x="28" y="146" width="326" height="64" rx="10" />
                <text class="node-label" x="191" y="174" text-anchor="middle">3. t.Parallel() ставит subtest на паузу</text>
                <text class="node-sub" x="191" y="193" text-anchor="middle">ждёт выхода из тела TestParent (но ДО Cleanup!)</text>
              </g>

              <g class="svg-node" data-node="exec" tabindex="0">
                <rect x="406" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="485" y="80" text-anchor="middle">4. Пул горутин</text>
                <text class="node-sub" x="485" y="99" text-anchor="middle">до -parallel (GOMAXPROCS)</text>
              </g>

              <g class="svg-node" data-node="subclean" tabindex="0">
                <rect x="590" y="52" width="160" height="64" rx="10" />
                <text class="node-label" x="670" y="80" text-anchor="middle">5. Cleanup subtest</text>
                <text class="node-sub" x="670" y="99" text-anchor="middle">LIFO по завершении</text>
              </g>

              <g class="svg-node" data-node="parentclean" tabindex="0">
                <rect x="406" y="146" width="344" height="64" rx="10" />
                <text class="node-label" x="578" y="174" text-anchor="middle">6. Cleanup родительского TestParent</text>
                <text class="node-sub" x="578" y="193" text-anchor="middle">выполняется ПОСЛЕ всех параллельных subtests</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="goSubtestInspector"></div>
        </div>
      </div>

      <p>Обратите внимание на шаги 3 и 6 схемы. Самый частый баг при переходе на <code>t.Parallel()</code> — использование <code>defer db.Close()</code> в теле родительского теста вместо <code>t.Cleanup(func() { _ = db.Close() })</code>. Конструкция <code>defer</code> сработает в момент возврата из <code>TestParent</code>, то есть <strong>до того</strong>, как параллельные подтесты вообще начнут выполняться. В итоге все подтесты упадут с ошибкой закрытого соединения. <code>t.Cleanup</code> гарантированно дожидается завершения каждого subtest и запускает очистку в порядке LIFO.</p>
    </section>

    <section class="lesson-section">
      <h2 id="testing-toolbox">Инструменты пакета testing: t.Helper, t.TempDir и чистота отказов</h2>
      <p>Когда тест падает в CI, у инженера есть 30 секунд, чтобы понять причину по логу. Если все ассерты спрятаны в общей вспомогательной функции без <code>t.Helper()</code>, Go покажет номер строки внутри хелпера, а не в конкретном кейсе. Первой строкой любой тестовой утилиты, принимающей <code>*testing.T</code> или <code>testing.TB</code>, всегда пишите <code>t.Helper()</code>.</p>
      <p>Второй базовый приём — изолированные ресурсы на каждый тест без ручного удаления. Функция <code>t.TempDir()</code> создаёт уникальную временную директорию и сама удаляет её через <code>t.Cleanup</code>, даже если тест завершился паникой. Аналогично <code>t.Setenv("APP_MODE", "test")</code> безопасно подменяет переменную окружения на время теста и возвращает прежнее значение после выхода (причём сам пакет <code>testing</code> запретит сочетать <code>t.Setenv</code> с <code>t.Parallel</code>, чтобы не сломать соседние тесты).</p>

<pre><code>func TestParseDiscount(t *testing.T) {
    t.Parallel()

    tests := []struct {
        name    string
        raw     string
        wantPct int
        wantErr error
    }{
        {name: "valid integer", raw: "15%", wantPct: 15},
        {name: "zero boundary", raw: "0%", wantPct: 0},
        {name: "max boundary", raw: "100%", wantPct: 100},
        {name: "above hundred", raw: "101%", wantErr: ErrOutOfRange},
        {name: "negative value", raw: "-5%", wantErr: ErrOutOfRange},
        {name: "missing suffix", raw: "15", wantErr: ErrInvalidFormat},
    }

    for _, tc := range tests {
        t.Run(tc.name, func(t *testing.T) {
            t.Parallel()

            got, err := ParseDiscount(tc.raw)
            if !errors.Is(err, tc.wantErr) {
                t.Fatalf("ParseDiscount(%q) err = %v, want %v", tc.raw, err, tc.wantErr)
            }
            if got != tc.wantPct {
                t.Errorf("ParseDiscount(%q) = %d, want %d", tc.raw, got, tc.wantPct)
            }
        })
    }
}</code></pre>

      <p>В Go 1.22+ переменная цикла <code>tc</code> создаётся заново на каждой итерации, поэтому <code>tc := tc</code> перед <code>t.Parallel()</code> больше не нужно. Осталась ловушка общего изменяемого состояния: срез или <code>map</code> внутри <code>tc</code> нельзя мутировать из параллельных подтестов. Запускайте пакет с <code>go test -race -shuffle=on -count=1 ./...</code>. Для критических предусловий (<code>err != nil</code>, <code>got == nil</code>) используйте <code>t.Fatalf</code>, а для независимых полей — <code>t.Errorf</code>, чтобы увидеть все расхождения сразу.</p>
    </section>

    <section class="lesson-section">
      <h2 id="cmp-vs-testify">Читаемые диффы: google/go-cmp против testify</h2>
      <p>Когда тест сравнивает вложенную структуру заказа из двадцати полей, стандартное <code>reflect.DeepEqual</code> выдаёт две простыни текста без подсказки, где именно разошлись значения. В Go-экосистеме доминируют два подхода: <code>github.com/google/go-cmp/cmp</code> и <code>github.com/stretchr/testify</code>. Сравните их поведение на реальных сценариях ниже.</p>

      <div class="widget-card" id="cmpCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Выбор инструмента проверок в Go-тестах</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы сравнить читаемость диффа, работу с time.Time и подводные камни</div>
          </div>
          <span class="badge badge-violet">go-cmp vs testify vs stdlib</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="gocmp">google/go-cmp</button>
            <button type="button" class="tab-btn" data-tab="testify">testify/require + assert</button>
            <button type="button" class="tab-btn" data-tab="stdlib">Чистый stdlib</button>
          </div>

          <div class="tab-panel active" data-panel="gocmp">
            <p><strong>Сильная сторона:</strong> строит точный структурный diff с символами <code>-</code> (want) и <code>+</code> (got) и умеет гибко настраивать сравнение через <code>cmpopts</code>. По умолчанию паникует на неэкспортированных полях без явной опции — это защищает от тихого пропуска важного состояния.</p>
<pre><code>opts := []cmp.Option{
    cmpopts.EquateApproxTime(time.Second),
    cmpopts.IgnoreFields(Order{}, "UpdatedAt"),
    cmpopts.EquateEmpty(), // nil-срез равен пустому []Item{}
}
if diff := cmp.Diff(want, got, opts...); diff != "" {
    t.Errorf("CreateOrder() mismatch (-want +got):\n%s", diff)
}</code></pre>
            <p><strong>Когда брать:</strong> доменные структуры, DTO, ответы API, сравнение сложных срезов с точностью до секунды для <code>time.Time</code>.</p>
          </div>

          <div class="tab-panel" data-panel="testify">
            <p><strong>Сильная сторона:</strong> богатый набор готовых проверок — <code>require.NoError</code>, <code>require.ErrorIs</code>, <code>assert.ElementsMatch</code>, <code>assert.JSONEq</code> и особенно <code>require.Eventually</code> для асинхронных проверок. Короткая запись ускоряет чтение интеграционных тестов.</p>
<pre><code>require.NoError(t, err)
require.NotNil(t, resp)
assert.Equal(t, int64(1500), resp.TotalCents)
assert.JSONEq(t, expectedJSON, string(rawBody))</code></pre>
            <p><strong>Подводный камень:</strong> <code>assert.Equal</code> считает <code>time.Time</code> с разными локациями (UTC и Local) неравными даже при одном моменте времени, а пустой срез <code>[]string{}</code> не равен <code>nil</code>. Для <code>time.Time</code> используйте <code>assert.True(t, want.Equal(got))</code> или <code>go-cmp</code>.</p>
          </div>

          <div class="tab-panel" data-panel="stdlib">
            <p><strong>Сильная сторона:</strong> ноль внешних зависимостей, идеальная скорость компиляции и чёткая семантика Go. Отлично работает для примитивов, ошибок (<code>errors.Is</code>, <code>errors.As</code>) и коротких публичных библиотек.</p>
<pre><code>if !errors.Is(err, ErrInsufficientFunds) {
    t.Fatalf("err = %v, want %v", err, ErrInsufficientFunds)
}
if !got.CreatedAt.Equal(wantTime) {
    t.Errorf("CreatedAt = %v, want %v", got.CreatedAt, wantTime)
}</code></pre>
            <p><strong>Ограничение:</strong> при сравнении структур с десятками полей и вложенных карт ручные <code>if</code> раздувают тест, а <code>reflect.DeepEqual</code> выдаёт нечитаемый лог.</p>
          </div>
        </div>
      </div>

      <div class="callout callout-note">
        <div class="callout-title">Рабочая комбинация для Go-сервиса</div>
        <p>Необязательно выбирать что-то одно. В зрелых Go-репозиториях прекрасно сочетаются <code>testify/require</code> для предусловий и асинхронных ожиданий (<code>require.NoError</code>, <code>require.Eventually</code>) и <code>google/go-cmp</code> для сравнения итоговых доменных структур с читаемым диффом.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="golden-files">Golden files и флаг -update: тестируем сложные документы без боли</h2>
      <p>Если сервис формирует JSON-накладную, SQL-отчёт или CSV из сорока колонок, держать эталонную строку прямо в Go-файле неудобно. В Go используют <strong>golden files</strong> в каталоге <code>testdata/</code> (инструментарий Go игнорирует <code>testdata</code> при сборке бинарника). Тест сравнивает фактический вывод с <code>testdata/&lt;case&gt;.golden</code> через <code>cmp.Diff</code>, а при законной смене формата эталон обновляют флагом <code>go test ./... -update</code> с обязательным просмотром <code>git diff testdata/</code>.</p>

<pre><code>var update = flag.Bool("update", false, "update golden files")

func assertGolden(t *testing.T, name string, got []byte) {
    t.Helper()
    path := filepath.Join("testdata", name+".golden")
    if *update {
        if err := os.MkdirAll("testdata", 0o755); err != nil {
            t.Fatalf("mkdir testdata: %v", err)
        }
        if err := os.WriteFile(path, got, 0o644); err != nil {
            t.Fatalf("write golden: %v", err)
        }
        return
    }
    want, err := os.ReadFile(path)
    if err != nil {
        t.Fatalf("read golden %s: %v (run with -update)", path, err)
    }
    if diff := cmp.Diff(string(want), string(got)); diff != "" {
        t.Errorf("golden mismatch %s (-want +got):\n%s", path, diff)
    }
}</code></pre>

      <p>У golden files ровно одна опасность: бездумный запуск <code>go test -update</code> после поломки кода закрепляет баг как новый «эталон». Поэтому правило для PR жёсткое: каждое изменение в <code>testdata/*.golden</code> проверяется на ревью наравне с кодом, а в самих golden-данных не должно быть плавающих полей (случайных UUID, текущих таймстампов, нестабильного порядка ключей map — для JSON всегда используйте детерминированный маршалинг и фиксированный <code>Clock</code>).</p>
    </section>

    <section class="lesson-section">
      <h2 id="synctest-virtual-time">Прорыв Go 1.24–1.25: testing/synctest против time.Sleep</h2>
      <p>Код с таймерами, TTL кэша и retry backoff раньше ставил перед выбором: протаскивать интерфейс <code>Clock</code> через все слои или вставлять <code>time.Sleep</code> и терпеть флейки в нагруженном CI. В Go 1.24 появился экспериментальный пакет <code>testing/synctest</code> (под <code>GOEXPERIMENT=synctest</code>), а в Go 1.25 он вышел в стабильный релиз с функцией <code>synctest.Test</code>.</p>
      <p>Внутри <code>synctest.Test(t, func(t *testing.T) { ... })</code> код работает в изолированном пузыре с виртуальными часами. Пока активна хоть одна горутина, виртуальное время стоит; как только все горутины пузыря переходят в состояние устойчивой блокировки (<em>durably blocked</em> на <code>time.Sleep</code>, <code>time.After</code>, внутренних каналах или <code>sync.WaitGroup</code>), рантайм мгновенно сдвигает часы к ближайшему таймеру. Функция <code>synctest.Wait()</code> ждёт, пока фоновые горутины пузыря дойдут до устойчивой блокировки.</p>

<pre><code>func TestCacheTTLWithSynctest(t *testing.T) {
    synctest.Test(t, func(t *testing.T) {
        c := NewTTLCache(5 * time.Minute)
        c.Set("promo:summer", 20)

        time.Sleep(4*time.Minute + 59*time.Second)
        if _, ok := c.Get("promo:summer"); !ok {
            t.Fatal("entry expired too early")
        }

        // Виртуальные часы мгновенно шагают ещё на 2 секунды
        time.Sleep(2 * time.Second)
        synctest.Wait()

        if _, ok := c.Get("promo:summer"); ok {
            t.Fatal("entry must be expired after 5 minutes")
        }
    })
}</code></pre>

      <p>Учитывайте границы пузыря: внешние каналы и реальный сетевой/файловый I/O не считаются durably blocked — заменяйте их in-memory трубами (<code>net.Pipe</code>). Всё, что завязано на <code>context.WithTimeout</code>, <code>time.Ticker</code>, retry-политики и TTL, тестируется мгновенно и без флейков.</p>

      <div class="widget-card" id="synctestSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор: реальные таймеры (time.Sleep) против testing/synctest</div>
            <div class="widget-subtitle">Сравните время прогона и риск флейка при нагрузке CPU в CI-раннере</div>
          </div>
          <span class="badge badge-accent">Time &amp; Flake Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="syncPresets">
            <button type="button" class="preset-btn active" data-preset="sleep-short">Короткие sleep (50 мс) в нагруженном CI</button>
            <button type="button" class="preset-btn" data-preset="sleep-safe">Раздутые sleep (500 мс) «наверняка»</button>
            <button type="button" class="preset-btn" data-preset="synctest-fast">testing/synctest + t.Parallel</button>
            <button type="button" class="preset-btn" data-preset="backoff-suite">Тесты ретраев и TTL (до 30 с)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество таймерных тест-кейсов</span>
                <span class="calc-field-val" id="syncCasesVal">30</span>
              </span>
              <input type="range" id="syncCasesInput" min="5" max="100" step="5" value="30" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Таймаут / TTL в каждом кейсе</span>
                <span class="calc-field-val" id="syncTimeoutVal">50 мс</span>
              </span>
              <input type="range" id="syncTimeoutInput" min="20" max="1000" step="20" value="60" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Джиттер планировщика в CI-раннере</span>
                <span class="calc-field-val" id="syncJitterVal">40 мс</span>
              </span>
              <input type="range" id="syncJitterInput" min="5" max="150" step="5" value="40" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Параллельность (ядер в -parallel)</span>
                <span class="calc-field-val" id="syncParVal">2</span>
              </span>
              <input type="range" id="syncParInput" min="1" max="8" step="1" value="2" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="useSynctestToggle" />
              <span>Использовать <code>testing/synctest</code> (виртуальные часы пузыря)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="useParallelToggle" checked />
              <span>Включён <code>t.Parallel()</code> в subtests</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время прогона сьюта</div>
              <div class="metric-value" id="syncWallVal">1.4 с</div>
              <div class="metric-hint" id="syncWallHint">Реальное ожидание ОС</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Вероятность зелёного прогона</div>
              <div class="metric-value" id="syncGreenVal">52%</div>
              <div class="metric-hint" id="syncGreenHint">Без ложных падений по таймингу</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Отношение запас / джиттер</div>
              <div class="metric-value" id="syncMarginVal">1.5×</div>
              <div class="metric-hint" id="syncMarginHint">Опасно близко к флейку</div>
            </div>
          </div>

          <div class="bar-rows" id="syncBars"></div>
          <div class="calc-verdict" id="syncVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-go-test-traps">Четыре ловушки ИИ-тестов на Go</h2>
      <p>Кодинг-агенты уверенно пишут синтаксически чистый Go, но систематически допускают четыре ошибки в структуре тестов. Проверяйте PR по этому списку до запуска CI.</p>

      <div class="accordion-list" id="goTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Таблица на 12 булевых флагов вместо двух ясных функций</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>ИИ любит свалить в одну таблицу успешный расчёт, отмену контекста, ошибку БД и панику, добавив поля <code>expectDBCall</code>, <code>cancelCtx</code>, <code>wantErrSubstr</code>. Через месяц никто не понимает, что проверяет шестой кейс. Делите сложные сценарии на отдельные <code>TestFoo_HappyPath</code>, <code>TestFoo_ValidationErrors</code> и <code>TestFoo_ContextCanceled</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Проверка ошибки по подстроке вместо errors.Is / errors.As</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агент часто пишет <code>assert.Contains(t, err.Error(), "not found")</code>. Любая правка формулировки сообщения ломает тест, а смена типа обёрнутой ошибки проходит незамеченной. Проверяйте контракт через sentinel-ошибки (<code>errors.Is(err, ErrOrderNotFound)</code>) или типизированные ошибки (<code>errors.As</code>).</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. defer вместо t.Cleanup при включённом t.Parallel()</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Добавив <code>t.Parallel()</code> в подтесты, агент забывает перенести закрытие фикстур из <code>defer</code> в <code>t.Cleanup</code>. Локально проблема иногда прячется, если закрываемый ресурс не сразу рвёт соединение, но на CI тесты падают с <code>use of closed network connection</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Магические time.Sleep(100 * time.Millisecond) в тестах таймеров</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>На ноутбуке разработчика пауза 100 мс срабатывает стабильно, а на общем Linux-раннере под нагрузкой планировщик задерживает горутину на 140 мс. Переводите тесты таймеров, тикеров и TTL на <code>testing/synctest</code> или инъекцию <code>Clock</code>.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое делает Go-тесты быстрыми, читаемыми и детерминированными в CI.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: перепишите один тест с time.Sleep на synctest</div>
        <p>Найдите в своём Go-проекте любой тест, где встречается <code>time.Sleep</code> (кэш с TTL, retry backoff, таймаут контекста или тикер). Прогоните его сейчас командой <code>go test -race -count=10 -shuffle=on -run TestName ./...</code> и замерьте время. Затем перепишите тест с <code>testing/synctest</code> (Go 1.25+, либо <code>GOEXPERIMENT=synctest</code> в Go 1.24), уберите реальное ожидание и сравните время прогона. Результат зафиксируйте в заметках.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Go Official Blog — «Testing Time (and other asynchronicities) with testing/synctest»</strong> — разбор модели пузыря, виртуальных часов и состояния durably blocked от авторов рантайма Go.</li>
        <li><strong>Dave Cheney — «Prefer Table Driven Tests»</strong> — классическое объяснение структуры табличных тестов и именования subtests.</li>
        <li><strong>Go Wiki — «TableDrivenTests»</strong> — официальные рекомендации команды Go по <code>t.Run</code>, <code>t.Parallel</code> и читаемым сообщениям об ошибках.</li>
        <li><strong>google/go-cmp Documentation</strong> — руководство по <code>cmp.Diff</code> и безопасным опциям сравнения структур в Go.</li>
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

    /* 1. Interactive Subtest Lifecycle Diagram */
    const lifecycleNodes = {
      parent: {
        title: '1. Родительский тест (TestParent)',
        badge: 'Инициализация общих фикстур',
        desc: 'Создаёт неизменяемые фикстуры, временные каталоги (t.TempDir) или пул соединений и регистрирует освобождение ресурсов через t.Cleanup, а не через defer.',
        leftLabel: 'Что делать здесь',
        leftVal: 'Регистрировать t.Cleanup(closeFn), вызывать t.Parallel() если тест изолирован от глобального состояния пакета.',
        rightLabel: 'Типичная ошибка',
        rightVal: 'Использовать defer closeFn(): он сработает до запуска параллельных подтестов и закроет ресурс у них под ногами.'
      },
      loop: {
        title: '2. Цикл регистрации t.Run(tc.name, ...)',
        badge: 'Создание подтестов',
        desc: 'Цикл пробегает таблицу кейсов и вызывает t.Run для каждой строки. Если подтест не вызывает t.Parallel(), он выполняется синхронно прямо внутри итерации.',
        leftLabel: 'Полезная фишка CLI',
        leftVal: 'Запуск одного кейса: go test -v -run TestParseDiscount/zero_boundary ./... ускоряет отладку в разы.',
        rightLabel: 'Общие мутабельные данные',
        rightVal: 'В Go 1.22+ переменная tc безопасна в замыкании, но срез или map внутри tc нельзя мутировать из параллельных подтестов.'
      },
      pause: {
        title: '3. Пауза в точке t.Parallel()',
        badge: 'Барьер запуска',
        desc: 'Когда подтест вызывает t.Parallel(), рантайм ставит его горутину на паузу до тех пор, пока тело родительского TestParent не дойдёт до return.',
        leftLabel: 'Зачем так устроено',
        leftVal: 'Пока родитель готовит окружение и регистрирует все t.Run, параллельные подтесты не вмешиваются в его инициализацию.',
        rightLabel: 'Скрытая ловушка',
        rightVal: 'Любой код после цикла t.Run в родителе выполнится ДО параллельных подтестов — не делайте там финальных проверок.'
      },
      exec: {
        title: '4. Параллельный пул горутин (-parallel)',
        badge: 'До GOMAXPROCS одновременно',
        desc: 'После выхода из тела родителя планировщик отпускает накопленные параллельные подтесты. Одновременно бежит не больше N тестов (флаг -parallel, по умолчанию GOMAXPROCS).',
        leftLabel: 'Как поймать скрытую связность',
        leftVal: 'Всегда прогоняйте пакет с -race -shuffle=on: перемешивание порядка мгновенно вскрывает общее глобальное состояние.',
        rightLabel: 'Ограничение t.Setenv',
        rightVal: 'Пакет testing намеренно паникует при вызове t.Setenv в параллельном тесте — переменные окружения общие на процесс.'
      },
      subclean: {
        title: '5. Очистка подтеста (subtest t.Cleanup)',
        badge: 'Порядок LIFO',
        desc: 'Как только конкретный подтест завершается (успешно, по t.Fatalf или даже по панике), запускаются его собственные функции t.Cleanup в обратном порядке регистрации.',
        leftLabel: 'Преимущество перед defer',
        leftVal: 'Хелпер может сам зарегистрировать t.Cleanup внутри себя — вызывающему тесту не нужно помнить о возвращаемой функции закрытия.',
        rightLabel: 'Диагностика',
        rightVal: 'Если очистка упала с ошибкой, вызывайте t.Errorf прямо в функции Cleanup — тест пометится упавшим.'
      },
      parentclean: {
        title: '6. Финальный Cleanup родителя',
        badge: 'После всех subtests',
        desc: 'Только когда завершился последний параллельный подтест и отработали все их Cleanup-хуки, Go вызывает t.Cleanup родительского TestParent.',
        leftLabel: 'Что безопасно закрывать',
        leftVal: 'Общий httptest.Server, пул БД, временный каталог t.TempDir() и любые разделяемые read-only фикстуры.',
        rightLabel: 'Проверка утечек',
        rightVal: 'В конец t.Cleanup удобно вешать проверку goleak.VerifyNone(t), чтобы убедиться, что подтесты не оставили фоновых горутин.'
      }
    };

    const inspectorEl = rootEl.querySelector('#goSubtestInspector');
    const svgNodes = rootEl.querySelectorAll('#goSubtestFlowWidget .svg-node');

    function selectNode(key) {
      const d = lifecycleNodes[key] || lifecycleNodes.parent;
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
    selectNode('parent');

    /* 2. Tabs: go-cmp vs testify vs stdlib */
    const tabBtns = rootEl.querySelectorAll('#cmpCompareWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#cmpCompareWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. Synctest vs Sleep Simulator */
    const syncPresets = {
      'sleep-short': { cases: 30, timeout: 60, jitter: 40, par: 2, synctest: false, parallel: true },
      'sleep-safe': { cases: 30, timeout: 500, jitter: 40, par: 2, synctest: false, parallel: true },
      'synctest-fast': { cases: 30, timeout: 500, jitter: 40, par: 4, synctest: true, parallel: true },
      'backoff-suite': { cases: 60, timeout: 1000, jitter: 60, par: 4, synctest: true, parallel: true }
    };

    const casesInput = rootEl.querySelector('#syncCasesInput');
    const timeoutInput = rootEl.querySelector('#syncTimeoutInput');
    const jitterInput = rootEl.querySelector('#syncJitterInput');
    const parInput = rootEl.querySelector('#syncParInput');
    const synctestToggle = rootEl.querySelector('#useSynctestToggle');
    const parallelToggle = rootEl.querySelector('#useParallelToggle');

    const casesVal = rootEl.querySelector('#syncCasesVal');
    const timeoutVal = rootEl.querySelector('#syncTimeoutVal');
    const jitterVal = rootEl.querySelector('#syncJitterVal');
    const parVal = rootEl.querySelector('#syncParVal');

    const wallVal = rootEl.querySelector('#syncWallVal');
    const wallHint = rootEl.querySelector('#syncWallHint');
    const greenVal = rootEl.querySelector('#syncGreenVal');
    const greenHint = rootEl.querySelector('#syncGreenHint');
    const marginVal = rootEl.querySelector('#syncMarginVal');
    const marginHint = rootEl.querySelector('#syncMarginHint');
    const barsEl = rootEl.querySelector('#syncBars');
    const verdictEl = rootEl.querySelector('#syncVerdict');
    const presetBtns = rootEl.querySelectorAll('#syncPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateSyncSim() {
      const cases = Number(casesInput.value);
      const timeoutMs = Number(timeoutInput.value);
      const jitterMs = Number(jitterInput.value);
      const par = Number(parInput.value);
      const useSynctest = synctestToggle.checked;
      const usePar = parallelToggle.checked;

      casesVal.textContent = `${cases} ${pluralRu(cases, ['кейс', 'кейса', 'кейсов'])}`;
      timeoutVal.textContent = `${timeoutMs} мс`;
      jitterVal.textContent = `${jitterMs} мс`;
      parVal.textContent = `${par} ${pluralRu(par, ['поток', 'потока', 'потоков'])}`;

      const workers = usePar ? par : 1;

      let wallSec = 0;
      let greenProb = 100;
      let marginRatio = 0;

      if (useSynctest) {
        // Virtual clock advances instantaneously: ~0.8 ms overhead per case
        wallSec = (cases * 0.8) / workers / 1000;
        greenProb = 100;
        marginRatio = 99;
      } else {
        // Real sleep: each case sleeps ~1.5 * timeoutMs (before + after boundary) + jitter
        const perCaseMs = timeoutMs * 1.45 + jitterMs * 0.5;
        wallSec = (cases * perCaseMs) / workers / 1000;
        marginRatio = timeoutMs / Math.max(1, jitterMs);
        // Per-case flake probability grows sharply when timeoutMs / jitterMs < 4
        const perCaseFlake =
          marginRatio >= 8 ? 0.001 :
          marginRatio >= 5 ? 0.004 :
          marginRatio >= 3 ? 0.015 :
          marginRatio >= 2 ? 0.045 :
          0.11;
        greenProb = clamp(Math.round(Math.pow(1 - perCaseFlake, cases) * 100), 1, 100);
      }

      const wallDisplay = wallSec < 0.1 ? `${Math.max(1, Math.round(wallSec * 1000))} мс` : `${wallSec.toFixed(2)} с`;
      wallVal.textContent = wallDisplay;
      wallHint.textContent = useSynctest
        ? 'Виртуальные часы: время пролетает мгновенно'
        : usePar
        ? `Реальное ожидание в ${workers} ${pluralRu(workers, ['потоке', 'потоках', 'потоках'])}`
        : 'Последовательное ожидание без t.Parallel()';

      greenVal.textContent = `${greenProb}%`;
      greenHint.textContent = useSynctest
        ? 'Детерминировано независимо от нагрузки CPU'
        : greenProb >= 90
        ? 'Приемлемая стабильность, но медленно'
        : greenProb >= 60
        ? 'Периодические ложные падения в CI'
        : 'Хронические флейки на загруженном раннере';

      marginVal.textContent = useSynctest ? '∞' : `${marginRatio.toFixed(1)}×`;
      marginHint.textContent = useSynctest
        ? 'Нет зависимости от системных часов ОС'
        : marginRatio >= 5
        ? 'Безопасный запас, но высокая цена по времени'
        : 'Слишком близко к джиттеру планировщика';

      const speedScore = useSynctest ? 99 : clamp(Math.round(100 - wallSec * 4.2), 6, 95);
      const determinismScore = greenProb;
      const ciCostScore = useSynctest ? 98 : clamp(Math.round(100 - (cases * timeoutMs) / 700), 10, 95);

      const rows = [
        { label: 'Скорость прогона', val: speedScore, note: wallDisplay },
        { label: 'Стабильность в CI', val: determinismScore, note: `${greenProb}% без флейка` },
        { label: 'Экономия CPU-времени', val: ciCostScore, note: `${ciCostScore}/100` }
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

      if (useSynctest) {
        verdictEl.innerHTML = `<strong>Оптимальный режим (Go 1.25+):</strong> ${cases} ${pluralRu(cases, ['таймерный кейс', 'таймерных кейса', 'таймерных кейсов'])} с таймаутом ${timeoutMs} мс завершаются за <strong>${wallDisplay}</strong> со 100% детерминизмом. Джиттер CI (${jitterMs} мс) вообще не влияет на результат.`;
      } else if (greenProb < 70) {
        verdictEl.innerHTML = `<strong>Ловушка короткого sleep:</strong> запас над джиттером всего ${marginRatio.toFixed(1)}×, поэтому прогон из ${cases} ${pluralRu(cases, ['кейса', 'кейсов', 'кейсов'])} пройдёт чисто лишь с вероятностью ${greenProb}%. Переведите тест на <code>testing/synctest</code> вместо подбора магических задержек.`;
      } else {
        verdictEl.innerHTML = `<strong>Цена надёжности через real sleep:</strong> чтобы обойти джиттер ${jitterMs} мс, приходится тратить ${wallDisplay} чистого ожидания на пакет. Включите <code>testing/synctest</code>, чтобы сохранить 100% стабильность и ускорить прогон в сотни раз.`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [casesInput, timeoutInput, jitterInput, parInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateSyncSim();
      });
    });
    [synctestToggle, parallelToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateSyncSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = syncPresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        casesInput.value = p.cases;
        timeoutInput.value = p.timeout;
        jitterInput.value = p.jitter;
        parInput.value = p.par;
        synctestToggle.checked = p.synctest;
        parallelToggle.checked = p.parallel;
        updateSyncSim();
      });
    });
    updateSyncSim();

    /* 4. Accordion */
    rootEl.querySelectorAll('#goTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. В родительском тесте вы запускаете тестовый сервер и делаете <code>defer srv.Close()</code>, а внутри цикла <code>t.Run</code> вызываете <code>t.Parallel()</code>. Что произойдёт при запуске?',
        options: [
          'Go автоматически отложит defer до окончания всех подтестов.',
          'Сервер закроется до старта параллельных подтестов, и запросы упадут с ошибкой закрытого соединения.',
          'Подтесты выполнятся последовательно, проигнорировав t.Parallel().',
          'Код не скомпилируется из-за конфликта defer и t.Parallel().'
        ],
        answer: 1,
        explanation: 'defer выполняется при выходе из тела родительской функции, а параллельные подтесты стартуют уже после этого. Для общей очистки всегда используйте t.Cleanup.'
      },
      {
        q: '2. Табличный тест разросся до 9 булевых флагов (<code>mockErr</code>, <code>skipAuth</code>, <code>wantRetry</code>, <code>emptyBody</code>) и пяти вложенных <code>if</code> внутри <code>t.Run</code>. Как правильно поступить?',
        options: [
          'Разбить сценарии на отдельные сфокусированные тестовые функции по классам поведения (валидация, ошибки БД, happy path).',
          'Вынести все 9 флагов в отдельный JSON-файл и читать его в цикле.',
          'Добавить ещё один флаг debugMode, чтобы логировать выбранную ветку.',
          'Заменить t.Run на обычный цикл без subtests.'
        ],
        answer: 0,
        explanation: 'Table-driven тесты хороши для однородных входов и выходов. Как только таблица обрастает условной логикой, отдельные линейные тесты читаются и поддерживаются намного проще.'
      },
      {
        q: '3. Зачем в первой строке вспомогательной функции <code>assertOrderValid(t *testing.T, got Order)</code> писать <code>t.Helper()</code>?',
        options: [
          'Чтобы функция автоматически запускалась параллельно в отдельной горутине.',
          'Чтобы Go пропустил эту функцию при подсчёте покрытия кода.',
          'Чтобы при падении теста в логе печатались файл и номер строки вызывающего тест-кейса, а не строка внутри хелпера.',
          'Чтобы функция могла перехватывать паники без recover().'
        ],
        answer: 2,
        explanation: 'Без t.Helper() все падения указывают на одну и ту же строку внутри вспомогательной функции, и в большой таблице приходится гадать, какой вызов сломался.'
      },
      {
        q: '4. Чем <code>testing/synctest</code> в Go 1.25 принципиально лучше теста с <code>time.Sleep(50 * time.Millisecond)</code> при проверке TTL кэша?',
        options: [
          'Он автоматически увеличивает таймаут CI-раннера в 10 раз.',
          'Он подменяет системные часы всей операционной системы на время прогона.',
          'Он отключает сборщик мусора внутри теста для ускорения.',
          'Он запускает тест с виртуальными часами, которые мгновенно прыгают вперёд, как только все горутины пузыря устойчиво заблокированы.'
        ],
        answer: 3,
        explanation: 'Пузырь synctest полностью исключает гонку со временем ОС и сжимает минутные таймауты в доли миллисекунды без единого флейка.'
      },
      {
        q: '5. Какая главная опасность скрыта в паттерне golden files с флагом <code>-update</code>?',
        options: [
          'Каталог testdata попадает в продакшен-бинарник и раздувает его размер.',
          'Без ревью diff в git команда может случайно обновить эталон сломанным выводом и навсегда закрепить баг.',
          'Golden files работают только с текстовыми файлами, но не с JSON.',
          'Флаг -update нельзя передать стандартной команде go test.'
        ],
        answer: 1,
        explanation: 'Обновление эталона — это смена контракта. Каждый изменённый файл в testdata/ обязан проходить такую же проверку глазами в PR, как и бизнес-логика.'
      },
      {
        q: '6. Вы проверяете доменную структуру <code>Invoice</code>, внутри которой есть <code>CreatedAt time.Time</code> и срез позиций. Какой вариант ассерта даст самый точный и устойчивый сигнал?',
        options: [
          '<code>cmp.Diff(want, got, cmpopts.EquateApproxTime(time.Second))</code> — показывает точный структурный diff и корректно сравнивает моменты времени.',
          '<code>reflect.DeepEqual(want, got)</code> — выводит подробную таблицу различий по каждому полю.',
          '<code>assert.Contains(t, fmt.Sprint(got), "paid")</code> — не зависит от типов полей.',
          'Сравнение только длины среза <code>len(got.Items) == len(want.Items)</code>.'
        ],
        answer: 0,
        explanation: 'go-cmp строит наглядный diff конкретных разошедшихся полей и избавляет от ложных падений из-за микросекунд или разных локаций time.Time.'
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
