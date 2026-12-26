window.QA_LESSONS['09-real-database-testing-testcontainers'] = {
  lead: 'Мок SQL-драйвера тестирует регулярное выражение в вашем воображении, а не реальный PostgreSQL: синтаксические опечатки, NULL в агрегатах, нарушения UNIQUE и сломанные миграции проходят зелёными. Разбираем, как поднять один контейнер Testcontainers на пакет за 2 секунды, изолировать параллельные тесты и ловить N+1 автоматически.',
  html: `
    <section class="lesson-section">
      <h2 id="why-sqlmock-lies">Почему go-sqlmock врёт и тормозит рефакторинг</h2>
      <p>В 2016 году <code>go-sqlmock</code> казался разумным компромиссом: поднять локальный Postgres в CI было долго и муторно. Сегодня эта библиотека почти всегда приносит чистый вред. Она проваливает оба главных столпа Хорикова одновременно: даёт почти нулевую защиту от регрессий и нулевую устойчивость к рефакторингу.</p>
      <p>Посмотрите на механику: вы пишете <code>mock.ExpectQuery("SELECT id, total FROM orders WHERE user_id = \\$1").WithArgs(42).WillReturnRows(...)</code>. Если в реальном SQL перепутано имя колонки, забыт <code>COALESCE</code> на <code>NULL</code>, сломан <code>ON CONFLICT (key) DO NOTHING</code> или отсутствует составной индекс, тест останется зелёным — потому что запрос никогда не доходил до парсера и движка PostgreSQL. А стоит вам переписать подзапрос на CTE или добавить в выборку одно поле, как разваливаются тридцать тестов сразу.</p>
      <p><strong>Правило для бэкенда простое:</strong> своя база данных — управляемая зависимость. Её никогда не мокают. Вместо имитации драйвера мы поднимаем реальный контейнер PostgreSQL той же мажорной версии, что работает в продакшене, и гоняем по нему весь слой репозитория и транзакций.</p>

      <div class="widget-card" id="dbArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектура быстрых и изолированных тестов с Testcontainers</div>
            <div class="widget-subtitle">Кликните по любому этапу (или выберите клавишей Enter), чтобы разобрать выигрыш по скорости и изоляции</div>
          </div>
          <span class="badge badge-cobalt">TestMain → Template DB</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Схема запуска одного контейнера PostgreSQL в TestMain, наката миграций в шаблонную БД и клонирования для параллельных тестов">
              <defs>
                <marker id="qa09Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">1 РАЗ НА ПАКЕТ (TESTMAIN · ~2–3 СЕК)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">НА КАЖДЫЙ ТЕСТ (T.PARALLEL · ~15–40 МС)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa09Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa09Arrow)" />
                <line class="svg-arrow" x1="364" y1="176" x2="412" y2="86" marker-end="url(#qa09Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa09Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa09Arrow)" />
              </g>

              <g class="svg-node active" data-node="container" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Postgres контейнер</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">fsync=off · tmpfs</text>
              </g>

              <g class="svg-node" data-node="migrate" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Реальные миграции</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">goose / migrate up</text>
              </g>

              <g class="svg-node" data-node="template" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Заморозка базы-шаблона (template_app)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">схема и справочники готовы один раз для всех</text>
              </g>

              <g class="svg-node" data-node="clone" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Изоляция теста</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">CREATE DB TEMPLATE</text>
              </g>

              <g class="svg-node" data-node="run" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Реальный pgxpool</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">SQL · TX · Tracer</text>
              </g>

              <g class="svg-node" data-node="drop" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. t.Cleanup: закрыть пул + DROP DATABASE</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">в конце TestMain контейнер удаляется через Ryuk</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="dbArchInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="testcontainers-fast-setup">Один контейнер на пакет в TestMain: быстро и без мусора</h2>
      <p>Главная причина, по которой команды жалуются на медленные тесты с Docker — запуск нового контейнера внутри каждой тестовой функции. Старт образа Postgres занимает 1.5–2.5 секунды: на пятидесяти тестах это выливается в две минуты чистого простоя. Вместо этого контейнер поднимают <strong>один раз на пакет в <code>TestMain</code></strong> (либо в переиспользуемом хелпере с <code>sync.Once</code>).</p>
      <p>Второй ускоритель — отключение дисковой надёжности внутри эфемерного тестового контейнера. В продакшене <code>fsync=on</code> и <code>synchronous_commit=on</code> спасают данные при отключении электричества. В контейнере, который умрёт через десять секунд, они только жгут IOPS. Флаги <code>-c fsync=off -c synchronous_commit=off -c full_page_writes=off</code> и монтирование <code>PGDATA</code> в <code>tmpfs</code> ускоряют запись и клонирование баз в 3–5 раз.</p>

<pre><code>var adminDSN string

func TestMain(m *testing.M) {
    ctx := context.Background()
    pgContainer, err := postgres.Run(ctx, "postgres:16-alpine",
        postgres.WithDatabase("postgres"),
        postgres.WithUsername("test"),
        postgres.WithPassword("test"),
        testcontainers.WithCmdArgs(
            "-c", "fsync=off",
            "-c", "synchronous_commit=off",
            "-c", "full_page_writes=off",
            "-c", "max_connections=200",
        ),
        testcontainers.WithWaitStrategy(
            wait.ForLog("database system is ready to accept connections").
                WithOccurrence(2).WithStartupTimeout(30*time.Second),
        ),
    )
    if err != nil {
        log.Fatalf("start postgres: %v", err)
    }

    adminDSN, err = pgContainer.ConnectionString(ctx, "sslmode=disable")
    if err != nil {
        log.Fatalf("connection string: %v", err)
    }

    if err := prepareTemplateDB(ctx, adminDSN, "template_app"); err != nil {
        log.Fatalf("migrate template db: %v", err)
    }

    code := m.Run()
    _ = pgContainer.Terminate(ctx)
    os.Exit(code)
}</code></pre>

      <p>Обратите внимание на <code>WithOccurrence(2)</code> в стратегии ожидания: при первом старте официальный образ PostgreSQL запускает временный сервер для инициализации кластера (первая запись в логе), перезапускается и только после второй записи начинает принимать внешние подключения. Если ждать первое вхождение, тесты будут периодически падать с <code>connection refused</code> прямо на старте. Параметр <code>max_connections=200</code> тоже не случаен: при <code>t.Parallel()</code> восемь тестов с пулом по 10 соединений быстро упрутся в дефолтный лимит 100.</p>
    </section>

    <section class="lesson-section">
      <h2 id="isolation-strategies">Три стратегии изоляции: Transaction Rollback, Schema и Template DB</h2>
      <p>Общий контейнер требует строгой изоляции данных, иначе тесты начнут видеть чужие строки и падать в случайном порядке. Есть три проверенных стратегии — выберите вкладку, чтобы сравнить их механику, скорость и ограничения.</p>

      <div class="widget-card" id="dbIsolationWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Сравнение стратегий изоляции тестов в PostgreSQL</div>
            <div class="widget-subtitle">Какую стратегию выбрать под обычные репозитории, сложные транзакции и конкурентные тесты</div>
          </div>
          <span class="badge badge-violet">Tx Rollback · Schema · Template DB</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="template">1. Template Database (рекомендуемый)</button>
            <button type="button" class="tab-btn" data-tab="tx">2. Откат транзакции (Tx Rollback)</button>
            <button type="button" class="tab-btn" data-tab="schema">3. Схема на тест (Schema-per-test)</button>
          </div>

          <div class="tab-panel active" data-panel="template">
            <p><strong>Как работает:</strong> один раз в <code>TestMain</code> накатываются все миграции в базу <code>template_app</code> и закрываются соединения к ней. Каждый тест за ~15–35 мс выполняет <code>CREATE DATABASE test_42 TEMPLATE template_app</code>, получает свой <code>pgxpool</code>, а в <code>t.Cleanup</code> закрывает пул и делает <code>DROP DATABASE test_42 WITH (FORCE)</code>.</p>
<pre><code>func NewTestDB(t *testing.T) *pgxpool.Pool {
    t.Helper()
    ctx := context.Background()
    dbName := fmt.Sprintf("t_%d_%d", time.Now().UnixNano(), rand.IntN(10000))

    admin, err := pgx.Connect(ctx, adminDSN)
    require.NoError(t, err)
    _, err = admin.Exec(ctx, "CREATE DATABASE "+dbName+" TEMPLATE template_app")
    require.NoError(t, err)
    _ = admin.Close(ctx)

    pool, err := pgxpool.New(ctx, replaceDBName(adminDSN, dbName))
    require.NoError(t, err)

    t.Cleanup(func() {
        pool.Close()
        a, _ := pgx.Connect(context.Background(), adminDSN)
        if a != nil {
            _, _ = a.Exec(context.Background(), "DROP DATABASE IF EXISTS "+dbName+" WITH (FORCE)")
            _ = a.Close(context.Background())
        }
    })
    return pool
}</code></pre>
            <p><strong>Плюсы:</strong> полная 100% изоляция (включая <code>SERIAL</code> последовательности, конкурентные транзакции, <code>LISTEN/NOTIFY</code>, уровни изоляции), идеальная работа с <code>t.Parallel()</code>. <strong>Минус:</strong> 15–35 мс на создание БД и необходимость закрыть все подключения к шаблону перед клонированием.</p>
          </div>

          <div class="tab-panel" data-panel="tx">
            <p><strong>Как работает:</strong> тест открывает <code>tx, _ := pool.Begin(ctx)</code>, передаёт <code>tx</code> вместо пула в репозиторий (через общий интерфейс <code>DBTX</code>), прогоняет проверки и в <code>t.Cleanup</code> делает <code>tx.Rollback(ctx)</code>.</p>
            <p><strong>Плюсы:</strong> молниеносно — 1–3 мс на тест, почти нулевая нагрузка на диск и память.</p>
            <p><strong>Жёсткие ограничения:</strong> ломается, как только сам тестируемый сервис открывает собственные транзакции с уровнем <code>SERIALIZABLE</code>, использует несколько соединений параллельно (конкурентные тесты гонок из следующего урока невозможны внутри одной транзакции!) или полагается на <code>AFTER COMMIT</code> хуки. Подходит для простых CRUD-репозиториев, но не для сервисного слоя с транзакциями.</p>
          </div>

          <div class="tab-panel" data-panel="schema">
            <p><strong>Как работает:</strong> тест создаёт схему <code>CREATE SCHEMA test_42</code>, задаёт <code>search_path=test_42</code> в строке подключения и накатывает DDL в эту схему.</p>
            <p><strong>Плюсы:</strong> все тесты сидят в одной БД и могут делить один сервер без <code>CREATE DATABASE</code>; хорошо работает, если миграции быстрые.</p>
            <p><strong>Ограничения:</strong> нужно прогонять миграции заново для каждой схемы (при 80 миграциях это дорого), а любой SQL с жёстким префиксом <code>public.users</code> сломает изоляцию и начнёт читать чужие данные.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="speed-budget-simulator">Лаборатория: бюджет скорости БД-тестов в CI</h2>
      <p>Многие команды боятся Testcontainers из-за мифа «интеграционные тесты с Postgres идут по 20 минут». На практике всё решает стратегия изоляции и параллельность. Проверьте на калькуляторе ниже, как меняется время прогона при 120 реальных БД-тестах.</p>

      <div class="widget-card" id="dbSpeedWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор времени сьюта на реальном PostgreSQL</div>
            <div class="widget-subtitle">Сравните «контейнер на тест», последовательный TRUNCATE, Template DB и Tx Rollback</div>
          </div>
          <span class="badge badge-accent">DB Speed Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="dbPresets">
            <button type="button" class="preset-btn active" data-preset="container-per-test">Антипаттерн: контейнер на каждый тест</button>
            <button type="button" class="preset-btn" data-preset="truncate-seq">1 контейнер + TRUNCATE (последовательно)</button>
            <button type="button" class="preset-btn" data-preset="template-par">Template DB + tmpfs + t.Parallel</button>
            <button type="button" class="preset-btn" data-preset="tx-rollback">Tx Rollback (CRUD-репозитории)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество БД-тестов в пакете</span>
                <span class="calc-field-val" id="dbTestsVal">60</span>
              </span>
              <input type="range" id="dbTestsInput" min="10" max="200" step="10" value="60" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Параллельность (-parallel)</span>
                <span class="calc-field-val" id="dbParVal">4</span>
              </span>
              <input type="range" id="dbParInput" min="1" max="8" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Время прогона всех миграций</span>
                <span class="calc-field-val" id="dbMigVal">400 мс</span>
              </span>
              <input type="range" id="dbMigInput" min="100" max="2000" step="100" value="400" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Стратегия изоляции (1..4)</span>
                <span class="calc-field-val" id="dbStratVal">Контейнер на тест</span>
              </span>
              <input type="range" id="dbStratInput" min="1" max="4" step="1" value="1" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="dbTmpfsToggle" />
              <span>Включены <code>fsync=off</code> и <code>tmpfs</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="dbNeedTxToggle" checked />
              <span>Нужны конкурентные транзакции и проверка <code>COMMIT</code></span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Общее время пакета</div>
              <div class="metric-value" id="dbTotalVal">48.5 с</div>
              <div class="metric-hint" id="dbTotalHint">Слишком долго для локального цикла</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Накладные на 1 тест</div>
              <div class="metric-value" id="dbPerTestVal">808 мс</div>
              <div class="metric-hint" id="dbPerTestHint">Включая старт и очистку</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Безопасность изоляции</div>
              <div class="metric-value" id="dbIsoVal">100%</div>
              <div class="metric-hint" id="dbIsoHint">Полная изоляция</div>
            </div>
          </div>

          <div class="bar-rows" id="dbBars"></div>
          <div class="calc-verdict" id="dbVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="migrations-and-query-guards">Реальные миграции, контроль N+1 и автоматический EXPLAIN</h2>
      <p>Раз уж в тестах работает настоящий PostgreSQL, выжимайте из него пользу на сто процентов. Первый обязательный тест — <strong>проверка миграций на непустых данных</strong>. Накатить пустую схему легко, а вот миграция <code>ALTER TABLE orders ADD COLUMN currency TEXT NOT NULL</code> упадёт в проде, если в таблице уже есть строки и забыт <code>DEFAULT</code>. Напишите отдельный тест: накатить миграцию N-1, вставить реалистичные строки, накатить N (up), проверить данные и откатить (down), если команда поддерживает rollback-миграции.</p>
      <p>Вторая сильная проверка — <strong>защита от проблемы N+1 запросов</strong>. Драйвер <code>pgx/v5</code> позволяет подключить <code>pgx.QueryTracer</code> прямо в конфиг тестового пула и посчитать точное число SQL-запросов, которые выполнил эндпоинт или метод списка. Если вы загружаете 20 заказов с позициями и тест проверяет <code>require.LessOrEqual(t, counter.Count(), 2)</code>, любой случайный цикл запросов внутри <code>for _, order := range orders</code> немедленно уронит CI.</p>

<pre><code>type queryCounter struct {
    n atomic.Int32
}

func (q *queryCounter) TraceQueryStart(ctx context.Context, _ *pgx.Conn, _ pgx.TraceQueryStartData) context.Context {
    q.n.Add(1)
    return ctx
}
func (q *queryCounter) TraceQueryEnd(context.Context, *pgx.Conn, pgx.TraceQueryEndData) {}

func TestListOrders_NoNPlusOne(t *testing.T) {
    counter := &amp;queryCounter{}
    pool := NewTestDBWithTracer(t, counter)
    seedOrdersWithItems(t, pool, 25) // 25 заказов по 3 позиции

    counter.n.Store(0)
    orders, err := NewOrderRepo(pool).ListByUser(context.Background(), 101, 25)
    require.NoError(t, err)
    require.Len(t, orders, 25)

    // Независимо от числа заказов допускаем максимум 2 запроса (orders + items)
    require.LessOrEqual(t, counter.n.Load(), int32(2), "detected N+1 query regression")
}</code></pre>

      <p>Третий приём для горячих запросов — проверка плана через <code>EXPLAIN (FORMAT JSON)</code>. На таблице из 5 строк планировщик Postgres выберет <code>Seq Scan</code> просто потому, что читать одну страницу с диска дешевле индекса. Чтобы проверить использование индекса в тесте, засейте реалистичный объём (например, 5 000 строк через <code>generate_series</code>), вызовите <code>ANALYZE orders</code> и проверьте, что в JSON-плане для вашего фильтра появился <code>Index Scan</code> или <code>Index Only Scan</code>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ai-db-traps">Четыре ловушки ИИ в тестах баз данных</h2>
      <p>Если попросить агента «напиши тесты на репозиторий», он по умолчанию идёт по пути наименьшего сопротивления и подсовывает один из этих антипаттернов.</p>

      <div class="accordion-list" id="dbTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Генерация go-sqlmock или in-memory SQLite вместо PostgreSQL</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>SQLite не поддерживает синтаксис <code>$1</code>, типы <code>JSONB</code>, массивы, <code>TIMESTAMPTZ</code>, <code>ON CONFLICT</code> с частичными индексами и реальные блокировки строк. Тесты на SQLite либо заставляют уродовать рабочий SQL под два диалекта, либо вообще не проверяют реальные запросы. Всегда требуйте реальный PostgreSQL той же версии, что в проде.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Тестовый SQL копирует продакшен-схему вручную вместо запуска миграций</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агент вставляет <code>CREATE TABLE orders (...)</code> прямо в тест вместо вызова <code>goose.Up</code>. Через два месяца реальная миграция добавляет <code>CHECK (amount &gt; 0)</code> и переименовывает индекс, а ручной DDL в тесте тихо устаревает и больше не отражает продакшен.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Общая таблица с TRUNCATE и включённым t.Parallel()</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Один тест вставляет заказ, второй в этот же момент вызывает <code>TRUNCATE orders CASCADE</code> — первый падает с <code>sql.ErrNoRows</code> или ловит дедлок на блокировке <code>ACCESS EXCLUSIVE</code>. При использовании <code>TRUNCATE</code> параллельность внутри БД запрещена; для <code>t.Parallel()</code> берите Template Database.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Проверка только happy path без граничных SQL-кейсов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>ИИ проверяет вставку валидного заказа и чтение по ID, но забывает проверить: пустой результат <code>pgx.ErrNoRows</code>, дубликат по <code>UNIQUE</code> (<code>23505</code>), нарушение <code>FOREIGN KEY</code> (<code>23503</code>), <code>NULL</code> в опциональных колонках и корректную пагинацию на стыке страниц.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как правильно строить быстрый и честный тестовый слой над PostgreSQL.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: аудит БД-тестов и проверка N+1</div>
        <p>Откройте слой репозиториев в своём Go-сервисе. Если там есть <code>go-sqlmock</code>, выберите один репозиторий с <code>JOIN</code> или <code>ON CONFLICT</code> и переведите его на реальный PostgreSQL через Testcontainers с Template DB. Подключите счётчик запросов через <code>pgx.QueryTracer</code> к одному списочному методу и убедитесь, что число SQL-запросов не растёт при увеличении сидированных строк с 5 до 50. Запишите время прогона до и после в заметки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Testcontainers for Go Documentation (golang.testcontainers.org)</strong> — официальное руководство по модулю PostgreSQL, стратегиям ожидания и Ryuk cleanup.</li>
        <li><strong>Brandur Leach — «Fast, Isolated PostgreSQL Tests»</strong> — практический разбор стратегий изоляции, пулов и скорости прогона на реальном Postgres.</li>
        <li><strong>PostgreSQL Documentation — «Non-Durable Settings» &amp; «Template Databases»</strong> — официальные параметры <code>fsync=off</code>, <code>synchronous_commit=off</code> и механика <code>CREATE DATABASE ... TEMPLATE</code>.</li>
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

    /* 1. Interactive DB Architecture Diagram */
    const dbNodes = {
      container: {
        title: '1. Единый контейнер PostgreSQL на пакет',
        badge: 'Старт ~1.5–2.5 с один раз',
        desc: 'Запускается в TestMain с той же мажорной версией Postgres, что в продакшене. Настройки fsync=off, synchronous_commit=off и full_page_writes=off убирают лишнее ожидание диска.',
        leftLabel: 'Почему не на каждый тест',
        leftVal: 'Поднятие контейнера в каждом тесте умножает 2 секунды на число тестов и убивает обратную связь.',
        rightLabel: 'Не забудьте в конфиге',
        rightVal: 'Увеличьте max_connections=200 и ждите 2-е появление лога «ready to accept connections».'
      },
      migrate: {
        title: '2. Прогон реальных миграций (goose / golang-migrate)',
        badge: 'Единый источник схемы',
        desc: 'Миграции накатываются один раз в будущую базу-шаблон. Тесты всегда работают против актуальной продакшен-схемы со всеми индексами, триггерами и CHECK-ограничениями.',
        leftLabel: 'Дополнительная выгода',
        leftVal: 'Любая сломанная миграция или синтаксическая ошибка в SQL-файле падает ещё до запуска первого бизнес-теста.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не дублируйте CREATE TABLE вручную в Go-коде тестов — они неминуемо разойдутся с миграциями.'
      },
      template: {
        title: '3. База-шаблон (template_app)',
        badge: 'Готовый слепок схемы',
        desc: 'После наката миграций все подключения к template_app закрываются. PostgreSQL умеет копировать её на уровне файловой системы командой CREATE DATABASE ... TEMPLATE.',
        leftLabel: 'Важное условие Postgres',
        leftVal: 'В момент клонирования к базе-шаблону не должно быть активных сессий, иначе Postgres вернёт ошибку «is being accessed by other users».',
        rightLabel: 'Справочники',
        rightVal: 'Статические справочники (валюты, роли) можно засеять прямо в шаблон один раз, сэкономив время на каждом тесте.'
      },
      clone: {
        title: '4. Клонирование БД на каждый тест',
        badge: '~15–35 мс · полная изоляция',
        desc: 'Каждый тест получает собственную базу t_<unique> с чистыми таблицами и сброшенными sequence. Тесты могут идти параллельно без малейшего конфликта.',
        leftLabel: 'Что становится доступным',
        leftVal: 'Реальные транзакции, SERIALIZABLE, конкурентные гонки из 20 горутин и независимые счетчики ID.',
        rightLabel: 'Альтернатива для простых CRUD',
        rightVal: 'Если метод не открывает свои транзакции, откат одной транзакции (Tx Rollback) даст ~2 мс на тест.'
      },
      run: {
        title: '5. Реальный pgxpool + QueryTracer',
        badge: 'Проверка SQL, типов и N+1',
        desc: 'Через пул гоняется настоящий SQL-драйвер: проверяются сканирование NULL/JSONB/TIMESTAMPTZ, коды ошибок pgconn.PgError и число запросов через QueryTracer.',
        leftLabel: 'Что ловит этот слой',
        leftVal: 'Ошибки типов, забытый ON CONFLICT, регрессии N+1, нарушение UNIQUE/FK и неверные условия WHERE.',
        rightLabel: 'Совет по пулу',
        rightVal: 'Ограничивайте MaxConns в тесте (например, 4–6 для обычных тестов и 25 для барьерных), чтобы не исчерпать max_connections.'
      },
      drop: {
        title: '6. Очистка в t.Cleanup и Ryuk',
        badge: 'Ноль оставленного мусора',
        desc: 'После выхода из теста t.Cleanup закрывает pgxpool и удаляет временную БД (DROP DATABASE ... WITH (FORCE)). После m.Run() контейнер завершается; даже при панике его уберёт контейнер-сторож Ryuk.',
        leftLabel: 'Зачем WITH (FORCE)',
        leftVal: 'В PostgreSQL 13+ принудительно обрывает задержавшиеся фоновые сессии, не давая DROP зависнуть или упасть.',
        rightLabel: 'Диагностика падений',
        rightVal: 'При отладке можно временно пропустить DROP и подключиться к базе упавшего теста через psql.'
      }
    };

    const inspectorEl = rootEl.querySelector('#dbArchInspector');
    const svgNodes = rootEl.querySelectorAll('#dbArchWidget .svg-node');

    function selectNode(key) {
      const d = dbNodes[key] || dbNodes.container;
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
    selectNode('container');

    /* 2. Tabs */
    const tabBtns = rootEl.querySelectorAll('#dbIsolationWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#dbIsolationWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. DB Speed Budget Simulator */
    const stratNames = {
      1: 'Контейнер на тест',
      2: '1 контейнер + TRUNCATE',
      3: 'Template DB + t.Parallel',
      4: 'Tx Rollback'
    };

    const dbPresets = {
      'container-per-test': { tests: 60, par: 4, mig: 400, strat: 1, tmpfs: false, needTx: true },
      'truncate-seq': { tests: 60, par: 4, mig: 400, strat: 2, tmpfs: true, needTx: true },
      'template-par': { tests: 60, par: 4, mig: 400, strat: 3, tmpfs: true, needTx: true },
      'tx-rollback': { tests: 60, par: 4, mig: 400, strat: 4, tmpfs: true, needTx: false }
    };

    const testsInput = rootEl.querySelector('#dbTestsInput');
    const parInput = rootEl.querySelector('#dbParInput');
    const migInput = rootEl.querySelector('#dbMigInput');
    const stratInput = rootEl.querySelector('#dbStratInput');
    const tmpfsToggle = rootEl.querySelector('#dbTmpfsToggle');
    const needTxToggle = rootEl.querySelector('#dbNeedTxToggle');

    const testsVal = rootEl.querySelector('#dbTestsVal');
    const parVal = rootEl.querySelector('#dbParVal');
    const migVal = rootEl.querySelector('#dbMigVal');
    const stratVal = rootEl.querySelector('#dbStratVal');

    const totalVal = rootEl.querySelector('#dbTotalVal');
    const totalHint = rootEl.querySelector('#dbTotalHint');
    const perTestVal = rootEl.querySelector('#dbPerTestVal');
    const perTestHint = rootEl.querySelector('#dbPerTestHint');
    const isoVal = rootEl.querySelector('#dbIsoVal');
    const isoHint = rootEl.querySelector('#dbIsoHint');
    const barsEl = rootEl.querySelector('#dbBars');
    const verdictEl = rootEl.querySelector('#dbVerdict');
    const presetBtns = rootEl.querySelectorAll('#dbPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateDbSim() {
      const tests = Number(testsInput.value);
      const par = Number(parInput.value);
      const migMs = Number(migInput.value);
      const strat = Number(stratInput.value);
      const tmpfs = tmpfsToggle.checked;
      const needTx = needTxToggle.checked;

      testsVal.textContent = `${tests} ${pluralRu(tests, ['тест', 'теста', 'тестов'])}`;
      parVal.textContent = `${par} ${pluralRu(par, ['поток', 'потока', 'потоков'])}`;
      migVal.textContent = `${migMs} мс`;
      stratVal.textContent = stratNames[strat];

      const ioFactor = tmpfs ? 0.45 : 1.0;
      const startupMs = 2100;
      const testBodyMs = 18 * ioFactor;

      let totalMs = 0;
      let isoScore = 100;
      let isoText = 'Полная изоляция';

      if (strat === 1) {
        // Container per test: startup + migrations every test, bounded by container overhead
        const effPar = Math.min(par, 3);
        totalMs = (tests * (startupMs + migMs * ioFactor + testBodyMs)) / effPar;
        isoScore = 100;
        isoText = 'Полная, но экстремально дорого';
      } else if (strat === 2) {
        // TRUNCATE cannot run in parallel safely on shared tables -> effectively sequential
        const truncateMs = 45 * ioFactor;
        totalMs = startupMs + migMs * ioFactor + tests * (truncateMs + testBodyMs);
        isoScore = 88;
        isoText = 'Только последовательно (без t.Parallel)';
      } else if (strat === 3) {
        // Template DB: 1 startup + 1 migration + fast clone in parallel
        const cloneMs = 42 * ioFactor;
        totalMs = startupMs + migMs * ioFactor + (tests * (cloneMs + testBodyMs)) / par;
        isoScore = 100;
        isoText = 'Полная + t.Parallel + конкурентные TX';
      } else {
        // Tx Rollback: 1 startup + 1 migration + ~4ms per test
        const txMs = 4;
        totalMs = startupMs + migMs * ioFactor + (tests * (txMs + testBodyMs)) / par;
        isoScore = needTx ? 35 : 92;
        isoText = needTx ? 'Не совместима с конкурентными TX и COMMIT!' : 'Отлично для простых CRUD без своих TX';
      }

      const totalSec = totalMs / 1000;
      const perTestMs = Math.round(totalMs / tests);

      totalVal.textContent = `${totalSec.toFixed(1)} с`;
      totalHint.textContent =
        totalSec <= 8
          ? 'Молниеносный цикл для локальной разработки и CI'
          : totalSec <= 20
          ? 'Комфортный бюджет для PR-гейта'
          : 'Слишком медленно: команда перестанет запускать локально';

      perTestVal.textContent = `${perTestMs} мс`;
      perTestHint.textContent = strat === 2 ? 'Вынужденный последовательный прогон' : `Включая амортизацию старта в ${par} ${pluralRu(par, ['потоке', 'потоках', 'потоках'])}`;

      isoVal.textContent = `${isoScore}%`;
      isoHint.textContent = isoText;

      const speedScore = clamp(Math.round(100 - totalSec * 2.2), 6, 98);
      const parEfficiency = strat === 2 ? 20 : strat === 1 ? 45 : 95;

      const rows = [
        { label: 'Скорость сьюта', val: speedScore, note: `${totalSec.toFixed(1)} с` },
        { label: 'Изоляция и совместимость', val: isoScore, note: `${isoScore}/100` },
        { label: 'Эффективность t.Parallel', val: parEfficiency, note: `${parEfficiency}/100` }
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

      if (strat === 1) {
        verdictEl.innerHTML = `<strong>Антипаттерн «контейнер на тест»:</strong> ${tests} ${pluralRu(tests, ['тест тратит', 'теста тратят', 'тестов тратят'])} <strong>${totalSec.toFixed(1)} с</strong> в основном на перезапуск Docker и повторные миграции. Перенесите контейнер в <code>TestMain</code> и клонируйте шаблонную БД.`;
      } else if (strat === 4 && needTx) {
        verdictEl.innerHTML = `<strong>Конфликт стратегии с требованиями:</strong> откат транзакции даёт заманчивые ${totalSec.toFixed(1)} с, но не позволяет честно тестировать конкурентные транзакции, уровни изоляции и поведение после <code>COMMIT</code>. Для таких сервисов берите Template DB.`;
      } else if (strat === 3) {
        verdictEl.innerHTML = `<strong>Золотой стандарт для Go-сервиса:</strong> ${tests} ${pluralRu(tests, ['реальный Postgres-тест', 'реальных Postgres-теста', 'реальных Postgres-тестов'])} за <strong>${totalSec.toFixed(1)} с</strong> со 100% изоляцией и поддержкой <code>t.Parallel()</code>${tmpfs ? ' (fsync=off + tmpfs дают максимальный разгон)' : ' — включите fsync=off/tmpfs, чтобы ускорить ещё примерно вдвое'}.`;
      } else if (strat === 2) {
        verdictEl.innerHTML = `<strong>Узкое горлышко TRUNCATE:</strong> общая база не даёт включить <code>t.Parallel()</code>, поэтому ${tests} ${pluralRu(tests, ['тест идёт', 'теста идут', 'тестов идут'])} в один поток (${totalSec.toFixed(1)} с). Переход на Template DB сразу откроет параллелизм.`;
      } else {
        verdictEl.innerHTML = `<strong>Быстрый вариант для простых CRUD:</strong> Tx Rollback прогоняет ${tests} ${pluralRu(tests, ['тест', 'теста', 'тестов'])} за ${totalSec.toFixed(1)} с. Следите, чтобы в этот пакет не попали тесты с многопоточными транзакциями.`;
      }
    }

    function clearPreset() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [testsInput, parInput, migInput, stratInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPreset();
        updateDbSim();
      });
    });
    [tmpfsToggle, needTxToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPreset();
        updateDbSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = dbPresets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        testsInput.value = p.tests;
        parInput.value = p.par;
        migInput.value = p.mig;
        stratInput.value = p.strat;
        tmpfsToggle.checked = p.tmpfs;
        needTxToggle.checked = p.needTx;
        updateDbSim();
      });
    });
    updateDbSim();

    /* 4. Accordion */
    rootEl.querySelectorAll('#dbTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Почему в Go-сервисе замена реального PostgreSQL на <code>go-sqlmock</code> опаснее, чем кажется?',
        options: [
          'go-sqlmock не работает в Linux-контейнерах CI.',
          'Он проверяет совпадение текста запроса с ожиданием мока, но пропускает синтаксические ошибки SQL, NULL-баги, нарушения UNIQUE и ломается при любом рефакторинге запроса.',
          'Он работает медленнее, чем запуск Docker-контейнера.',
          'Он не позволяет возвращать ошибки из мока.'
        ],
        answer: 1,
        explanation: 'Мок SQL-драйвера даёт почти нулевую защиту от реальных ошибок БД и одновременно цементирует форму SQL-запроса.'
      },
      {
        q: '2. При старте контейнера <code>postgres:16-alpine</code> в Testcontainers зачем в стратегии ожидания указывать <code>WithOccurrence(2)</code> для фразы <code>database system is ready to accept connections</code>?',
        options: [
          'Образ Postgres при инициализации запускает временный сервер, пишет лог, перезапускается и начинает принимать внешние подключения только после второго сообщения.',
          'Чтобы автоматически поднять реплику рядом с мастером.',
          'Потому что драйвер pgx всегда открывает минимум два соединения.',
          'Без этого не сработает флаг fsync=off.'
        ],
        answer: 0,
        explanation: 'Ожидание первого вхождения приводит к плавающим ошибкам connection refused, когда тест стучится в БД в момент её штатного рестарта после initdb.'
      },
      {
        q: '3. Команда хочет ускорить тесты с 120 реальными кейсами, среди которых есть конкурентные транзакции и проверки <code>SERIALIZABLE</code>. Какая стратегия изоляции подойдёт лучше всего?',
        options: [
          'Один общий контейнер с TRUNCATE и включённым t.Parallel().',
          'Запуск отдельного Docker-контейнера в каждой тестовой функции.',
          'Откат одной общей транзакции (Tx Rollback) для всех тестов.',
          'Один контейнер в TestMain, один прогон миграций в базу-шаблон и быстрый CREATE DATABASE ... TEMPLATE на каждый параллельный тест.'
        ],
        answer: 3,
        explanation: 'Template DB сочетает 100% изоляцию, поддержку параллельных транзакций и высокую скорость (десятки миллисекунд на клонирование).'
      },
      {
        q: '4. В тесте на списке из 25 заказов вы хотите автоматически ловить регрессию N+1 SQL-запросов. Как это сделать надёжнее всего?',
        options: [
          'Замерить время выполнения метода и падать, если оно больше 50 мс.',
          'Подключить к тестовому pgxpool кастомный pgx.QueryTracer, сбросить счётчик после сидинга и проверить, что метод уложился в константное число запросов (например, &lt;= 2).',
          'Проверить регулярным выражением, что в коде репозитория нет ключевого слова for.',
          'Уменьшить max_connections в Postgres до 1.'
        ],
        answer: 1,
        explanation: 'Подсчёт реальных SQL-запросов детерминирован и не зависит от скорости CPU в CI, в отличие от проверок по времени.'
      },
      {
        q: '5. Почему проверка <code>EXPLAIN</code> на таблице с тремя тестовыми строками почти всегда показывает <code>Seq Scan</code>, даже если индекс создан правильно?',
        options: [
          'В контейнере Testcontainers индексы отключены по умолчанию.',
          'Флаг fsync=off запрещает планировщику использовать B-Tree индексы.',
          'При крошечном объёме таблицы прочитать одну страницу целиком дешевле, чем ходить в индекс; для проверки плана нужно засеять несколько тысяч строк и выполнить ANALYZE.',
          'Индексы работают только при уровне изоляции SERIALIZABLE.'
        ],
        answer: 2,
        explanation: 'Стоимостный планировщик Postgres выбирает план по статистике таблицы. Без реалистичного объёма и ANALYZE тест плана бессмыслен.'
      },
      {
        q: '6. Вы добавили миграцию <code>ALTER TABLE payments ADD COLUMN provider TEXT NOT NULL</code>. Почему прогон миграций на пустой базе в тесте пропустит продакшен-аварию?',
        options: [
          'Потому что на пустой таблице NOT NULL без DEFAULT выполняется успешно, а на продакшене с существующими строками упадёт с ошибкой.',
          'Потому что goose пропускает команды ALTER TABLE в тестовом режиме.',
          'Потому что PostgreSQL не проверяет NOT NULL на типе TEXT.',
          'Потому что в тестовой базе нельзя создавать колонки без индекса.'
        ],
        answer: 0,
        explanation: 'Тест миграций должен вставлять реалистичные строки на версии N-1 и только потом накатывать миграцию N.'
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
