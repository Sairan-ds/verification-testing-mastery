window.QA_LESSONS['16-backward-compatibility-and-migrations'] = {
  lead: 'Во время rolling deploy в Kubernetes 5–15 минут одновременно работают старые поды версии N и новые поды версии N+1 поверх одной базы, одного Redis и одних топиков Kafka. Разбираем, как автоматически тестировать совместимость N-1 в CI, проверять Expand-Contract миграции на непустых данных и не отрезать возможность отката.',
  html: `
    <section class="lesson-section">
      <h2 id="rolling-deploy-window">Пять минут, которые роняют прод: окно сосуществования N и N+1</h2>
      <p>Большинство тестов миграций в CI устроены до обидного наивно: поднимается чистый PostgreSQL, накатываются все миграции от первой до последней, и поверх них запускаются тесты <em>новой</em> версии кода (N+1). Всё зелёное, релиз едет в Kubernetes. Сначала стартует Job миграции, который переименовывает колонку <code>phone</code> в <code>phone_e164</code>. В следующую секунду все старые поды версии N, которые ещё принимают трафик во время rolling update, начинают массово сыпать <code>500: column "phone" does not exist</code>.</p>
      <p>Проблема глубже, чем просто переименование колонки. В распределённой системе при каждом релизе без простоя (zero-downtime) нарушается предположение «в мире существует ровно одна версия моего кода». Как минимум на время выкатки — а для мобильных клиентов на месяцы — сосуществуют две несовпадающие версии:</p>
      <ul>
        <li><strong>Код версии N работает с новой схемой БД (N+1)</strong> — с момента завершения миграции до остановки последнего старого пода, а также при аварийном откате релиза (rollback).</li>
        <li><strong>Код версии N+1 читает данные, записанные версией N</strong> — старые записи в PostgreSQL, закэшированные структуры в Redis и сообщения, уже лежащие в партиции Kafka.</li>
        <li><strong>Код версии N читает данные, записанные версией N+1</strong> — если новый под записал обновлённый JSON в Redis под тем же ключом или отправил событие нового формата в очередь, пока старый под ещё жив.</li>
      </ul>

      <div class="widget-card" id="rollingWindowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия окна деплоя N / N+1 и CI-гейта совместимости</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть вектор поломки и способ автопроверки</div>
          </div>
          <span class="badge badge-cobalt">Zero-Downtime · N-1 Gate</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Взаимодействие подов версии N и N+1 с общей БД PostgreSQL, Redis, Kafka и автотестом N-1 в CI">
              <defs>
                <marker id="qa16Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ЖИВОЙ КЛАСТЕР В МОМЕНТ ROLLING UPDATE</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ОБЩЕЕ СОСТОЯНИЕ И CI-ПРОВЕРКА N-1</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa16Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa16Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa16Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa16Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa16Arrow)" />
              </g>

              <g class="svg-node active" data-node="pod-n" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Поды версии N</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">Старый SQL и кэш</text>
              </g>

              <g class="svg-node" data-node="pod-n1" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Поды версии N+1</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">Dual-write + fallback</text>
              </g>

              <g class="svg-node" data-node="pg" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. PostgreSQL со схемой N+1 (lock_timeout)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">Expand DDL · без блокировок · непустые строки</text>
              </g>

              <g class="svg-node" data-node="redis" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Redis-кэш</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">Префикс v2:order:id</text>
              </g>

              <g class="svg-node" data-node="kafka" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Kafka / Очереди</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">Forward + Backward</text>
              </g>

              <g class="svg-node" data-node="ci-gate" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. CI-гейт N-1 (старый бинарник × новая схема)</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">Up + Smoke N + Smoke N+1 + Rollback test</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="rollingInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="expand-contract-steps">Паттерн Expand-Contract и опасные DDL в PostgreSQL</h2>
      <p>Несовместимое изменение схемы БД (переименование колонки, разделение таблицы, смена типа с <code>int</code> на <code>uuid</code>) никогда не делается за один релиз. Его разбивают на <strong>Expand-Contract (Parallel Change)</strong> — последовательность из четырёх шагов, на каждом из которых код N и N+1 полностью совместимы, а откат безопасен.</p>

      <div class="widget-card" id="expandContractWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре фазы Expand-Contract на примере смены колонки <code>phone</code> → <code>phone_e164</code></div>
            <div class="widget-subtitle">Переключайте фазы, чтобы увидеть состояние схемы БД, поведение кода и возможность отката</div>
          </div>
          <span class="badge badge-violet">Expand → Dual-Write → Switch → Contract</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="p1">1. Expand (расширение)</button>
            <button type="button" class="tab-btn" data-tab="p2">2. Dual-Write и Backfill</button>
            <button type="button" class="tab-btn" data-tab="p3">3. Switch Reads (переключение)</button>
            <button type="button" class="tab-btn" data-tab="p4">4. Contract (очистка)</button>
          </div>

          <div class="tab-panel active" data-panel="p1">
            <p><strong>Миграция:</strong> <code>ALTER TABLE users ADD COLUMN phone_e164 TEXT;</code> (строго nullable, без тяжёлых блокировок). Код версии N продолжает читать и писать <code>phone</code>, даже не зная о новой колонке.</p>
            <p><strong>Откат:</strong> тривиальный, старый код полностью работоспособен (при условии, что в коде нет <code>SELECT *</code> с позиционным сканированием).</p>
          </div>

          <div class="tab-panel" data-panel="p2">
            <p><strong>Код N+1:</strong> при каждой записи обновляет обе колонки (<code>phone</code> и <code>phone_e164</code>), а читает по-прежнему из <code>phone</code>. После выкатки запускается фоновый батч-backfill по 1 000 строк с паузами, заполняющий <code>phone_e164</code> для исторических записей.</p>
            <p><strong>Проверка:</strong> автотест и SQL-метрика подтверждают, что число строк с <code>phone IS NOT NULL AND phone_e164 IS NULL</code> упало до нуля.</p>
          </div>

          <div class="tab-panel" data-panel="p3">
            <p><strong>Код N+2:</strong> начинает читать из <code>phone_e164</code> (с fallback на <code>phone</code> на переходный период), продолжая писать в обе колонки. Затем добавляется ограничение <code>CHECK (phone_e164 IS NOT NULL) NOT VALID</code> и отдельно валидируется <code>VALIDATE CONSTRAINT</code> без блокировки чтения/записи.</p>
            <p><strong>Откат:</strong> всё ещё безопасен на версию N+1, потому что старая колонка <code>phone</code> остаётся актуальной.</p>
          </div>

          <div class="tab-panel" data-panel="p4">
            <p><strong>Код N+3 и миграция:</strong> когда в проде и в окне отката не осталось подов, читающих <code>phone</code>, сначала выкатывают код, переставший обращаться к <code>phone</code>, и только <em>следующим</em> релизом выполняют <code>ALTER TABLE users DROP COLUMN phone;</code>.</p>
            <p><strong>Главное правило:</strong> удаление колонки всегда идёт отдельным релизом ПОСЛЕ того, как код перестал на неё ссылаться.</p>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Операция DDL в PostgreSQL</th>
              <th>Блокировка и риск</th>
              <th>Безопасная альтернатива</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>ADD COLUMN ... DEFAULT const</code> (PG 11+)</td>
              <td class="mono">Мгновенно (только метаданные)</td>
              <td>Безопасно для констант; опасно, если <code>DEFAULT</code> — volatile-функция вроде <code>random()</code>.</td>
            </tr>
            <tr>
              <td><code>CREATE INDEX idx ON big_table(col)</code></td>
              <td class="mono">Блокирует все записи (SHARE)</td>
              <td><code>CREATE INDEX CONCURRENTLY</code> вне транзакции миграции.</td>
            </tr>
            <tr>
              <td><code>ALTER TABLE ... ADD CONSTRAINT ... CHECK</code></td>
              <td class="mono">ACCESS EXCLUSIVE на весь скан</td>
              <td><code>ADD CONSTRAINT ... NOT VALID</code>, затем отдельным шагом <code>VALIDATE CONSTRAINT</code>.</td>
            </tr>
            <tr>
              <td><code>ALTER COLUMN ... TYPE ...</code></td>
              <td class="mono">Полная перезапись таблицы</td>
              <td>Новая колонка через Expand-Contract + батч-backfill.</td>
            </tr>
            <tr>
              <td><code>DROP COLUMN</code> / <code>RENAME COLUMN</code></td>
              <td class="mono">Ломает поды версии N и откат</td>
              <td>Удалять только в релизе N+3 после полного вывода колонки из кода.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="automated-n1-testing">Автотест N-1 в CI: старый код против новой миграции</h2>
      <p>Ошибки совместимости миграций отлично ловятся автоматически — без ручного гадания на ревью. Идея простая: в CI мы собираем тестовый бинарник (или smoke-набор) из ветки <code>origin/main</code> (версия N), накатываем миграции из текущего PR (версия N+1) на <strong>непустую</strong> базу, а затем запускаем старый тест-сьют N против новой схемы. Если миграция удалила нужную колонку, добавила <code>NOT NULL</code> без дефолта или сломала <code>INSERT</code> старого кода, CI упадёт за 20 секунд.</p>

      <h3>Скрипт проверки N-1 и отката в CI</h3>
<pre><code># 1. Поднимаем PostgreSQL и накатываем миграции версии N (origin/main)
git worktree add /tmp/prev-release origin/main
goose -dir /tmp/prev-release/migrations postgres "$TEST_DB_DSN" up

# 2. Заполняем базу реалистичными данными через фикстуры версии N
(cd /tmp/prev-release &amp;&amp; go test -tags=compat ./tests/compat -run TestSeedAndSmoke)

# 3. Накатываем НОВЫЕ миграции из PR с жёстким lock_timeout
PGOPTIONS="-c lock_timeout=2000ms -c statement_timeout=15000ms" \\
  goose -dir ./migrations postgres "$TEST_DB_DSN" up

# 4. Главный гейт: старый код версии N обязан пройти на НОВОЙ схеме N+1
(cd /tmp/prev-release &amp;&amp; go test -tags=compat ./tests/compat -run TestSmokeReadWrite)

# 5. Новый код версии N+1 обязан прочитать старые данные и записать новые
go test -tags=compat ./tests/compat -run TestSmokeReadWrite

# 6. Проверяем безопасность down-миграции (откат на непустых данных)
goose -dir ./migrations postgres "$TEST_DB_DSN" down-to "$PREV_VERSION"
(cd /tmp/prev-release &amp;&amp; go test -tags=compat ./tests/compat -run TestSmokeReadWrite)</code></pre>

      <h3>Автопроверка запрещённых DDL и lock_timeout</h3>
      <p>Вдобавок к прогону N-1 полезно запускать статический линтер миграций (<code>squawk</code> или собственный тест на Go), который прямо в PR проверяет SQL-файлы миграций на отсутствие <code>CREATE INDEX</code> без <code>CONCURRENTLY</code>, добавление <code>NOT NULL</code> без <code>DEFAULT</code>/<code>NOT VALID</code> и наличие <code>SET lock_timeout</code> перед каждым <code>ALTER TABLE</code>:</p>
<pre><code>-- Пример безопасной миграции: не ставит длинную очередь блокировок
SET lock_timeout = '2s';

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS external_ref TEXT;

ALTER TABLE orders
  ADD CONSTRAINT orders_total_non_negative
  CHECK (total_minor_units &gt;= 0) NOT VALID;

-- Валидация берёт SHARE UPDATE EXCLUSIVE: SELECT/INSERT/UPDATE не блокируются
ALTER TABLE orders
  VALIDATE CONSTRAINT orders_total_non_negative;</code></pre>
      <p>Зачем нужен <code>SET lock_timeout = '2s'</code>? В PostgreSQL <code>ALTER TABLE</code> запрашивает <code>ACCESS EXCLUSIVE</code>. Даже если сама операция длится 1 миллисекунду, но перед ней идёт долгий аналитический <code>SELECT</code> на 40 секунд, <code>ALTER TABLE</code> встаёт в очередь и <strong>блокирует все новые запросы к таблице за собой</strong>. С <code>lock_timeout = '2s'</code> миграция аккуратно отменится через две секунды и повторится позже, не положив прод.</p>
    </section>

    <section class="lesson-section">
      <h2 id="cache-queues-mobile">Вне базы: кэш Redis, события Kafka и старые мобильные приложения</h2>
      <p>Даже идеальная миграция PostgreSQL не спасёт релиз, если несовместимость выстрелит в кэше, брокере сообщений или мобильном приложении.</p>
      <ul>
        <li><strong>Кэш Redis.</strong> Новый под версии N+1 меняет тип поля <code>status</code> с <code>int</code> на <code>string</code> и сохраняет JSON под тем же ключом <code>order:42</code>. Старый под N читает этот ключ и падает с ошибкой анмаршалинга. Правило простое: при любом изменении формата кэша меняйте префикс версии ключа (<code>v1:order:42</code> → <code>v2:order:42</code>). Оба поколения подов работают изолированно, а старые ключи умирают по TTL.</li>
        <li><strong>Очереди Kafka.</strong> Во время деплоя в партиции ещё лежат сотни тысяч событий формата N, а новые продюсеры уже пишут N+1. Проверяйте в тестах обе матрицы: <em>новый консьюмер читает золотые фикстуры (golden fixtures) прошлых версий из git</em>, а старый консьюмер игнорирует неизвестные новые поля (для JSON без <code>DisallowUnknownFields</code>, для Protobuf — стандартное сохранение unknown fields).</li>
        <li><strong>Мобильные приложения (iOS / Android).</strong> В отличие от веб-фронтенда, который обновляется за минуту, 15–40% мобильных пользователей месяцами сидят на версиях N-2 и N-3. В CI держите папку золотых ответов/запросов для всех поддерживаемых минорных версий приложения и прогоняйте их против текущего роутера до тех пор, пока аналитика не покажет менее 0.5% трафика на старой версии (или не включён мягкий force-update).</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="compat-risk-lab">Лаборатория: симулятор окна деплоя N / N+1 и риска блокировки</h2>
      <p>Смоделируйте выкатку миграции на живой таблице: длительность rolling update, размер таблицы, трафик на запись и долю пользователей на старых мобильных версиях. Посмотрите, как Expand-Contract, <code>lock_timeout</code> и версионирование кэша меняют число задетых запросов и возможность безопасного отката.</p>

      <div class="widget-card" id="compatRiskWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор риска zero-downtime релиза и отката</div>
            <div class="widget-subtitle">Влияние DDL-блокировок, окна N/N+1 и клиентского хвоста на число ошибок в продакшене</div>
          </div>
          <span class="badge badge-accent">Migration Risk Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="c16Presets">
            <button type="button" class="preset-btn active" data-preset="naive-ddl">Наивный RENAME/DROP за 1 PR</button>
            <button type="button" class="preset-btn" data-preset="safe-expand">Эталон: Expand-Contract + N-1 CI</button>
            <button type="button" class="preset-btn" data-preset="heavy-table-lock">Тяжёлая таблица (65 млн строк)</button>
            <button type="button" class="preset-btn" data-preset="mobile-skew">Мобильный хвост (45% старых)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Длительность rolling deploy N / N+1 (мин)</span>
                <span class="calc-field-val" id="c16WindowVal">8 мин</span>
              </span>
              <input type="range" id="c16WindowInput" min="2" max="30" step="2" value="8" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Размер мигрируемой таблицы (млн строк)</span>
                <span class="calc-field-val" id="c16RowsVal">5 млн</span>
              </span>
              <input type="range" id="c16RowsInput" min="1" max="100" step="1" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Трафик на таблицу (RPS)</span>
                <span class="calc-field-val" id="c16RpsVal">400 RPS</span>
              </span>
              <input type="range" id="c16RpsInput" min="50" max="2000" step="50" value="400" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля старых мобильных клиентов (N-2..N-4)</span>
                <span class="calc-field-val" id="c16MobileVal">10%</span>
              </span>
              <input type="range" id="c16MobileInput" min="0" max="60" step="5" value="10" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="c16ExpandToggle" />
              <span>Expand-Contract + <code>CONCURRENTLY</code> / <code>NOT VALID</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="c16GateToggle" />
              <span>CI-тест N-1 + <code>lock_timeout = 2s</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="c16CacheToggle" />
              <span>Версионирование ключей Redis и событий Kafka</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Затронуто запросов при сбое</div>
              <div class="metric-value" id="c16ImpactVal">96 тыс.</div>
              <div class="metric-hint" id="c16ImpactHint">Во время окна деплоя и блокировки</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время блокировки таблицы</div>
              <div class="metric-value" id="c16LockVal">~18 с</div>
              <div class="metric-hint" id="c16LockHint">Риск очереди ACCESS EXCLUSIVE</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Безопасность отката (Rollback)</div>
              <div class="metric-value" id="c16RollbackVal">Невозможен</div>
              <div class="metric-hint" id="c16RollbackHint">Без потери данных или 500</div>
            </div>
          </div>

          <div class="bar-rows" id="c16Bars"></div>
          <div class="calc-verdict" id="c16Verdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="migration-traps">Четыре классические мины миграций и откатов</h2>
      <p>Почти все инциденты при выкатке БД происходят по четырём предсказуемым сценариям. Раскройте каждый пункт, чтобы добавить его в свой предрелизный чек-лист.</p>

      <div class="accordion-list" id="c16TrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Мина 1. <code>SELECT *</code> в Go-коде при добавлении «безопасной» колонки</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Добавление новой nullable-колонки считается абсолютно безопасным — пока в старой версии кода N не обнаружится запрос <code>SELECT * FROM orders</code> с позиционным <code>rows.Scan(&amp;id, &amp;status, &amp;total)</code>. Как только появляется четвёртая колонка, <code>Scan</code> в старых подах начинает возвращать <code>sql: expected 3 destination arguments in Scan, not 4</code>. Никогда не используйте <code>SELECT *</code> в продакшен-запросах, а тест N-1 мгновенно поймает такой legacy-запрос.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Мина 2. Миграция <code>down</code> написана «для галочки» и ни разу не запускалась</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Разработчики часто оставляют файл <code>down.sql</code> непроверенным или пишут туда <code>DROP COLUMN</code>, который при откате безвозвратно стирает данные, записанные за 10 минут работы релиза. Во-первых, откат кода (<code>kubectl rollout undo</code>) должен работать <em>без</em> отката схемы БД (благодаря Expand-Contract). Во-вторых, если <code>down</code> всё же предусмотрен, его обязаны гонять в CI на непустой БД.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Мина 3. Блокировка таблицы из-за отсутствия <code>lock_timeout</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Даже быстрый <code>ALTER TABLE ADD COLUMN</code> ждёт завершения всех текущих длинных запросов (например, отчёта или autovacuum wraparound) и ставит в очередь все последующие <code>SELECT</code> и <code>UPDATE</code>. За 30 секунд сервис исчерпывает пул соединений. Обязательно задавайте <code>SET lock_timeout = '2s'</code> и делайте ретрай самой миграции с паузой, если замок не удалось получить.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Мина 4. Неверсионированный кэш Redis или <code>gob</code>-сериализация</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Изменили тип поля в кэшируемой Go-структуре и оставили старый ключ <code>user_profile:{id}</code>. В момент выкатки половина подов (N+1) пишет новый формат, а вторая половина (N) падает при чтении — и наоборот. Добавление версии в префикс ключа (<code>v2:user_profile:{id}</code>) стоит три символа и полностью исключает этот класс аварий.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое обеспечивает выкатку без простоя и безопасный откат в любой момент релиза.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: «Ревизия последних 5 миграций»</div>
        <p>Откройте папку <code>migrations/</code> в вашем основном сервисе и просмотрите последние пять SQL-файлов. Проверьте каждый по четырём пунктам: 1) задан ли <code>lock_timeout</code>; 2) есть ли <code>CREATE INDEX</code> без <code>CONCURRENTLY</code> или <code>ADD CONSTRAINT</code> без <code>NOT VALID</code>; 3) сломает ли миграция старый бинарник версии N во время rolling deploy; 4) как поведёт себя Redis-кэш, если сегодня откатить сервис на один релиз назад. Запишите в заметки один конкретный барьер (например, N-1 smoke-тест или линтер <code>squawk</code>), который можно добавить в CI на этой неделе.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Pramod Sadalage &amp; Martin Fowler — «Evolutionary Database Design» (Thoughtworks)</strong> — фундаментальные принципы непрерывной эволюции схем БД без простоя.</li>
        <li><strong>Martin Fowler — «Parallel Change» (Expand and Contract)</strong> — разбор четырёхфазного паттерна обратно совместимых изменений в базах и API.</li>
        <li><strong>PostgreSQL Official Documentation — Explicit Locking &amp; ALTER TABLE</strong> — точная матрица блокировок DDL, <code>NOT VALID</code>, <code>CONCURRENTLY</code> и <code>lock_timeout</code>.</li>
        <li><strong>Squawk — Linter for PostgreSQL Migrations</strong> — открытый инструмент статической проверки SQL-миграций на блокировки и несовместимые правки в CI.</li>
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

    /* 1. Interactive Rolling Deploy Window SVG Diagram */
    const windowNodes = {
      'pod-n': {
        title: '1. Старые поды версии N (во время деплоя и при откате)',
        badge: 'Обязаны пережить новую схему',
        desc: 'Во время rolling update в Kubernetes старые поды продолжают обслуживать трафик ещё 5–15 минут после запуска миграции. А если новый релиз окажется багованным, откат вернёт 100% трафика обратно на версию N.',
        leftLabel: 'Что их ломает',
        leftVal: 'Удаление/переименование колонки, новый NOT NULL без дефолта, SELECT * и неверсионированный формат в Redis.',
        rightLabel: 'Как защитить',
        rightVal: 'Прогонять smoke-тесты старого кода (origin/main) против новой схемы БД в каждом PR с миграцией.'
      },
      'pod-n1': {
        title: '2. Новые поды версии N+1 (Expand / Dual-Write)',
        badge: 'Обязаны понимать старые данные',
        desc: 'Новый код стартует на базе, где миллионы исторических строк ещё не прошли backfill, в Redis лежат старые ключи, а в Kafka висят старые события.',
        leftLabel: 'Главная обязанность',
        leftVal: 'Писать в оба поля на этапе перехода (dual-write), спокойно обрабатывать NULL в новых колонках и не ломаться на старых событиях.',
        rightLabel: 'Что проверять в CI',
        rightVal: 'Тест N+1 обязан работать поверх предварительно наполненной БД от версии N, а не на пустых таблицах.'
      },
      pg: {
        title: '3. PostgreSQL со схемой N+1 (lock_timeout и CONCURRENTLY)',
        badge: 'Самый опасный общий ресурс',
        desc: 'Миграция запускается один раз для всех подов сразу. Главные враги — длинные блокировки ACCESS EXCLUSIVE/SHARE на горячей таблице и необратимые изменения схемы в один шаг.',
        leftLabel: 'Обязательная гигиена',
        leftVal: 'SET lock_timeout = 2s, CREATE INDEX CONCURRENTLY, ADD CONSTRAINT ... NOT VALID + VALIDATE CONSTRAINT.',
        rightLabel: 'Чего не делать',
        rightVal: 'Не менять тип колонки через ALTER COLUMN TYPE и не удалять колонку в том же релизе, где перестали её читать.'
      },
      redis: {
        title: '4. Общий кэш Redis (версионирование префиксов)',
        badge: 'v1:key → v2:key',
        desc: 'Если N и N+1 пишут разные JSON/Protobuf структуры в один и тот же ключ, поды двух поколений начинают взаимно ломать друг другу чтение кэша.',
        leftLabel: 'Простое решение',
        leftVal: 'Менять версию в ключе (v2:order:{id}) при изменении формата. Старые ключи истекают по TTL без ручного сброса.',
        rightLabel: 'Проверка в тесте',
        rightVal: 'Сериализация структуры N+1 не должна ломать десериализацию N — либо ключи должны быть гарантированно разделены.'
      },
      kafka: {
        title: '5. Топики Kafka и брокеры сообщений',
        badge: 'Golden Fixtures прошлых версий',
        desc: 'При рестарте или разборе лага новый консьюмер читает сообщения, опубликованные версией N, а старый консьюмер успевает получить первые сообщения от N+1.',
        leftLabel: 'Как тестировать',
        rightLabel: 'Двойная проверка',
        leftVal: 'Хранить в репозитории золотые JSON/Protobuf фикстуры событий прошлых релизов и прогонять их через текущий Processor.',
        rightVal: 'Отключить строгий запрет неизвестных полей у консьюмеров, чтобы добавление нового опционального поля не роняло парсинг.'
      },
      'ci-gate': {
        title: '6. Автоматический CI-гейт N-1',
        badge: '20–40 сек в PR с миграцией',
        desc: 'Запускается только в PR, затрагивающих migrations/, proto/ или контракты кэша: накатывает схему N, сидит данные, применяет миграцию N+1 с lock_timeout и прогоняет тесты обеих версий.',
        leftLabel: 'Что отсекает до мержа',
        leftVal: 'Сломанные rolling updates, невыполнимые NOT NULL на непустой таблице, SELECT * и нерабочие down-миграции.',
        rightLabel: 'Почему окупается',
        rightVal: 'Один пойманный блокирующий ALTER TABLE на 50-миллионной таблице спасает от многочасового простоя всего прода.'
      }
    };

    const inspectorEl = rootEl.querySelector('#rollingInspector');
    const svgNodes = rootEl.querySelectorAll('#rollingWindowWidget .svg-node');

    function selectWindowNode(key) {
      const d = windowNodes[key] || windowNodes['pod-n'];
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
      n.addEventListener('click', () => selectWindowNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectWindowNode(n.dataset.node);
        }
      });
    });
    selectWindowNode('pod-n');

    /* 2. Expand-Contract Phase Tabs */
    const tabBtns = rootEl.querySelectorAll('#expandContractWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#expandContractWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. Interactive Migration & Rollback Risk Calculator */
    const presets = {
      'naive-ddl': { windowMin: 8, rows: 5, rps: 400, mobile: 10, expand: false, gate: false, cache: false },
      'safe-expand': { windowMin: 10, rows: 25, rps: 600, mobile: 25, expand: true, gate: true, cache: true },
      'heavy-table-lock': { windowMin: 14, rows: 65, rps: 1200, mobile: 5, expand: false, gate: false, cache: true },
      'mobile-skew': { windowMin: 12, rows: 15, rps: 500, mobile: 45, expand: true, gate: false, cache: false }
    };

    const windowInput = rootEl.querySelector('#c16WindowInput');
    const rowsInput = rootEl.querySelector('#c16RowsInput');
    const rpsInput = rootEl.querySelector('#c16RpsInput');
    const mobileInput = rootEl.querySelector('#c16MobileInput');
    const expandToggle = rootEl.querySelector('#c16ExpandToggle');
    const gateToggle = rootEl.querySelector('#c16GateToggle');
    const cacheToggle = rootEl.querySelector('#c16CacheToggle');

    const windowVal = rootEl.querySelector('#c16WindowVal');
    const rowsVal = rootEl.querySelector('#c16RowsVal');
    const rpsVal = rootEl.querySelector('#c16RpsVal');
    const mobileVal = rootEl.querySelector('#c16MobileVal');

    const impactVal = rootEl.querySelector('#c16ImpactVal');
    const impactHint = rootEl.querySelector('#c16ImpactHint');
    const lockVal = rootEl.querySelector('#c16LockVal');
    const lockHint = rootEl.querySelector('#c16LockHint');
    const rollbackVal = rootEl.querySelector('#c16RollbackVal');
    const rollbackHint = rootEl.querySelector('#c16RollbackHint');
    const barsEl = rootEl.querySelector('#c16Bars');
    const verdictEl = rootEl.querySelector('#c16Verdict');
    const presetBtns = rootEl.querySelectorAll('#c16Presets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function formatReqCount(n) {
      if (n <= 0) return '0';
      if (n >= 1000000) return `${(n / 1000000).toFixed(1)} млн`;
      if (n >= 1000) return `${Math.round(n / 1000)} тыс.`;
      return `${n}`;
    }

    function updateCalc() {
      const windowMin = Number(windowInput.value);
      const rowsM = Number(rowsInput.value);
      const rps = Number(rpsInput.value);
      const mobilePct = Number(mobileInput.value);
      const hasExpand = expandToggle.checked;
      const hasGate = gateToggle.checked;
      const hasCacheVer = cacheToggle.checked;

      windowVal.textContent = `${windowMin} мин`;
      rowsVal.textContent = `${rowsM} млн строк`;
      rpsVal.textContent = `${rps} RPS`;
      mobileVal.textContent = `${mobilePct}%`;

      // Lock duration estimate (seconds)
      const rawLockSec = Math.max(2, Math.round(rowsM * 2.6 + (rps / 200)));
      const lockSec = hasExpand ? (hasGate ? 0.1 : 0.8) : hasGate ? Math.min(2, rawLockSec) : rawLockSec;

      // Fraction of traffic failing during rolling deploy window
      let windowErrorRate = 0;
      if (!hasExpand) windowErrorRate += 0.45;
      if (!hasCacheVer) windowErrorRate += 0.18;
      if (!hasGate && mobilePct >= 20) windowErrorRate += (mobilePct / 100) * 0.35;
      if (hasExpand && hasGate && hasCacheVer) windowErrorRate = 0;

      const deployWindowReq = windowMin * 60 * rps;
      const lockReq = lockSec >= 1 ? Math.round(lockSec * rps) : 0;
      const affectedReq = Math.round(deployWindowReq * windowErrorRate + lockReq);

      // Scores (0..100)
      const ddlSafety = clamp(Math.round((hasExpand ? 65 : 12) + (hasGate ? 32 : 0) - (!hasExpand ? rowsM * 0.4 : 0)), 5, 98);
      const rollingSafety = clamp(Math.round((hasExpand ? 50 : 10) + (hasCacheVer ? 28 : 0) + (hasGate ? 20 : 0)), 6, 98);
      const mobileSafety = clamp(Math.round(94 - (!hasExpand ? mobilePct * 0.9 : 0) - (!hasGate ? mobilePct * 0.55 : 0)), 10, 98);
      const rollbackScore = clamp(Math.round((hasExpand ? 62 : 10) + (hasCacheVer ? 20 : 0) + (hasGate ? 16 : 0)), 8, 98);

      impactVal.textContent = formatReqCount(affectedReq);
      impactHint.textContent =
        affectedReq === 0
          ? 'Нулевое окно ошибок при выкатке'
          : affectedReq <= 10000
          ? 'Локальный всплеск ошибок при переключении'
          : `Окно ${windowMin} мин × ${rps} RPS: массовые 500`;

      lockVal.textContent = lockSec < 1 ? '< 1 с' : `~${Math.round(lockSec)} с`;
      lockHint.textContent =
        lockSec < 1
          ? 'Без блокировки чтения/записи'
          : lockSec <= 2
          ? 'Ограничено через lock_timeout'
          : `Очередь запросов на ${rowsM} млн строк`;

      if (rollbackScore >= 85) {
        rollbackVal.textContent = 'Безопасен';
        rollbackHint.textContent = 'rollout undo за 30 с без отката БД';
      } else if (rollbackScore >= 55) {
        rollbackVal.textContent = 'С оговорками';
        rollbackHint.textContent = 'Возможны ошибки кэша или клиентов';
      } else {
        rollbackVal.textContent = 'Заблокирован';
        rollbackHint.textContent = 'Старый код N не запустится на схеме N+1';
      }

      const rows = [
        { label: 'Безопасность DDL/локов', val: ddlSafety, note: `${ddlSafety}/100` },
        { label: 'Окно N / N+1 (БД+кэш)', val: rollingSafety, note: `${rollingSafety}/100` },
        { label: 'Защита старых клиентов', val: mobileSafety, note: `${mobileSafety}/100` },
        { label: 'Готовность к откату', val: rollbackScore, note: `${rollbackScore}/100` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 70 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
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
      if (!hasExpand) {
        verdict = `<strong>Прямой путь к простою:</strong> несовместимый DDL на таблице в ${rowsM} млн строк при ${rps} RPS заденет ~${formatReqCount(affectedReq)} запросов и отрежет возможность быстрого отката. Разбейте правку на Expand-Contract и используйте <code>CONCURRENTLY</code> / <code>NOT VALID</code>.`;
      } else if (hasExpand && hasGate && hasCacheVer) {
        verdict = `<strong>Эталонный zero-downtime контур:</strong> миграция проходит без блокировок, старые поды N и ${mobilePct}% старых мобильных клиентов работают без сбоев в течение всего ${windowMin}-минутного окна, а откат выполняется одним <code>kubectl rollout undo</code>.`;
      } else {
        const missing = !hasGate ? 'CI-тест N-1 с lock_timeout = 2s' : 'версионирование ключей Redis и событий Kafka';
        verdict = `<strong>Остался слепой зазор:</strong> Expand-Contract уже защищает базу, но без практики «${missing}» во время ${windowMin}-минутного окна всё ещё возможен всплеск ошибок (~${formatReqCount(affectedReq)} запросов).`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [windowInput, rowsInput, rpsInput, mobileInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [expandToggle, gateToggle, cacheToggle].forEach((el) => {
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
        windowInput.value = p.windowMin;
        rowsInput.value = p.rows;
        rpsInput.value = p.rps;
        mobileInput.value = p.mobile;
        expandToggle.checked = p.expand;
        gateToggle.checked = p.gate;
        cacheToggle.checked = p.cache;
        updateCalc();
      });
    });
    updateCalc();

    /* 4. Accordion */
    rootEl.querySelectorAll('#c16TrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 questions, answers covering 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы переименовываете колонку <code>phone</code> в <code>phone_e164</code> в рабочей таблице <code>users</code> с zero-downtime выкаткой. В какой момент можно выполнить <code>DROP COLUMN phone</code>?',
        options: [
          'Только отдельным релизом ПОСЛЕ того, как код перестал читать и писать <code>phone</code>, а старые поды версии N и окно безопасного отката уже позади.',
          'В том же PR и той же миграции, где код переключился на <code>phone_e164</code>.',
          'До выкатки кода, использующего <code>phone_e164</code>.',
          'Прямо во время работы скрипта backfill.'
        ],
        answer: 0,
        explanation: 'Удаление колонки — финальная фаза Contract. Если удалить её в одном релизе с кодом, старые поды во время rolling update упадут с ошибкой SQL, а откат станет невозможен.'
      },
      {
        q: '2. Зачем в миграции PostgreSQL добавлять ограничение <code>CHECK (total &gt;= 0)</code> в два шага: сначала <code>NOT VALID</code>, а затем <code>VALIDATE CONSTRAINT</code>?',
        options: [
          'Потому что PostgreSQL запрещает создавать <code>CHECK</code> без слова <code>NOT VALID</code>.',
          'Чтобы пропустить проверку для всех будущих вставок <code>INSERT</code>.',
          'Чтобы избежать длинной блокировки <code>ACCESS EXCLUSIVE</code> на время полного скана таблицы: <code>NOT VALID</code> берёт мгновенный замок для новых строк, а <code>VALIDATE</code> проверяет старые без блокировки чтений и записей.',
          'Чтобы автоматически удалить строки с отрицательной суммой.'
        ],
        answer: 2,
        explanation: 'Обычный ADD CONSTRAINT блокирует всю таблицу на время сканирования миллионов строк. Связка NOT VALID + VALIDATE CONSTRAINT проверяет все данные без простоя трафика.'
      },
      {
        q: '3. Как автоматический тест N-1 в CI ловит несовместимую миграцию базы данных до выкатки?',
        options: [
          'Запускает только unit-тесты с <code>go-sqlmock</code> на новой ветке.',
          'Накатывает миграции версии N, наполняет БД фикстурами, применяет новую миграцию из PR и прогоняет smoke-тесты <em>старого</em> бинарника версии N против обновлённой схемы.',
          'Проверяет, что имя файла миграции начинается с текущей даты.',
          'Удаляет все старые миграции и сравнивает число таблиц.'
        ],
        answer: 1,
        explanation: 'Главный вопрос zero-downtime: переживёт ли текущий продакшен-бинарник N новую схему N+1. Прямой прогон старого бинарника на непустой БД с новой миграцией даёт точный ответ.'
      },
      {
        q: '4. В новой версии сервиса N+1 вы меняете структуру JSON, которую сервис кэширует в Redis по ключу <code>order:{id}</code> (поле <code>amount</code> стало объектом вместо числа). Как избежать ошибок десериализации во время rolling deploy?',
        options: [
          'Выполнить <code>FLUSHALL</code> на продакшен-Redis в начале деплоя.',
          'Отключить кэш на два дня до релиза.',
          'Полагаться на то, что старые и новые поды не обратятся к одному заказу.',
          'Изменить префикс версии ключа (<code>v2:order:{id}</code>), чтобы поды N и N+1 читали и писали в непересекающиеся пространства ключей.'
        ],
        answer: 3,
        explanation: 'FLUSHALL резко перегрузит базу и не спасёт, пока N и N+1 работают одновременно. Версионирование ключа изолирует форматы за 3 символа кода.'
      },
      {
        q: '5. Даже быстрый <code>ALTER TABLE orders ADD COLUMN ref TEXT;</code> иногда кладёт продакшен на 30 секунд. Почему это происходит и какой параметр защищает от такой аварии?',
        options: [
          'Потому что <code>ADD COLUMN</code> всегда перезаписывает все строки на диске.',
          'Потому что в PostgreSQL нельзя добавлять текстовые колонки в рабочие таблицы.',
          'Потому что <code>ALTER TABLE</code> ждёт завершения долгого текущего запроса для получения <code>ACCESS EXCLUSIVE</code> и блокирует в очереди все новые запросы за собой; спасает <code>SET lock_timeout = \'2s\'</code>.',
          'Потому что миграцию нужно запускать только в воскресенье ночью.'
        ],
        answer: 2,
        explanation: 'Очередь блокировок в PostgreSQL (lock queue amplification) — классическая причина внезапного простоя. С коротким lock_timeout миграция просто отступит через 2 секунды, не парализуя трафик.'
      },
      {
        q: '6. Вы добавили новую nullable-колонку в таблицу <code>payments</code>. После выкатки миграции старые поды версии N внезапно начали падать при чтении таблицы. Какой антипаттерн в Go-коде почти наверняка стал причиной?',
        options: [
          'Использование <code>SELECT * FROM payments</code> с позиционным <code>rows.Scan(...)</code>, который сломался из-за изменившегося числа колонок.',
          'Использование явного перечисления колонок <code>SELECT id, status FROM payments</code>.',
          'Использование пула соединений <code>pgxpool</code>.',
          'Наличие индекса по первичному ключу <code>id</code>.'
        ],
        answer: 0,
        explanation: 'SELECT * с позиционным Scan превращает даже безобидное добавление nullable-колонки в breaking change для всех старых подов. Всегда перечисляйте нужные колонки явно.'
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
