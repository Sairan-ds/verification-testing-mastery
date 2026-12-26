window.QA_LESSONS['34-fast-ci-pipeline-architecture'] = {
  lead: 'Сильный тестовый набор, который крутится 35 минут, перестаёт защищать продакшен: инженеры откладывают прогон, коммитят пачками по 2 000 строк и ищут обходные пути. Проектируем многоступенчатый CI-конвейер с бюджетом 5–8 минут на PR, кэшированием Go/Docker/Playwright, шардированием и Merge Queue.',
  html: `
    <section class="lesson-section">
      <h2 id="ci-speed-physics">Почему 30-минутный CI ломает дисциплину качества</h2>
      <p>У скорости обратной связи есть жёсткий психологический порог. Когда PR-пайплайн отвечает за <strong>5–8 минут</strong>, разработчик держит контекст задачи в голове: упавший тест сразу открывают, чинят за пару минут и перезапускают. Когда тот же конвейер тянется <strong>25–40 минут</strong>, человек успевает переключиться на другую ветку, открыть три новых диалога с ИИ-агентом и забыть половину деталей.</p>
      <p>Дальше запускается цепная реакция. Вместо маленьких атомарных PR на 150 строк команда начинает копить «мега-ветки» на 1 500 строк, чтобы платить за долгое ожидание один раз. Вероятность конфликтов и флейков растёт, очередь на мерж встаёт, а под горящий дедлайн кто-нибудь нажимает «временно пропустить проверки». Хорошие тесты проигрывают не из-за плохих ассертов, а из-за плохой инженерии конвейера.</p>
      <p>Задача инженера «под ключ» — удерживать главный PR-гейт в пределах <strong>5–10 минут по p90</strong>, даже когда в репозитории уже сотни интеграционных тестов на PostgreSQL, контрактные проверки и сквозной Playwright.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Правило трёх бюджетов времени</div>
        <p><strong>Локальный прогон перед push:</strong> до 60 секунд (линтеры, компиляция, unit-тесты затронутых пакетов). <strong>PR-гейт в CI:</strong> 5–8 минут (статика, контракты, <code>go test -race</code> с Testcontainers, Vitest + MSW, шардированный Playwright Smoke). <strong>Ночной контур (Nightly):</strong> 30–90 минут (долгий fuzzing, мутационное тестирование, нагрузочный soak-тест в k6 и полный аудит зависимостей).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="multi-stage-pipeline">Архитектура быстрого конвейера: fail-fast и три контура</h2>
      <p>Главный принцип быстрого CI — <strong>ранний отказ (fail-fast) плюс широкий параллелизм</strong>. Если опечатка сломала компиляцию Go или схему OpenAPI, нет смысла поднимать четыре браузерных шарда Playwright и два контейнера PostgreSQL. Дешёвые статические проверки отсекают брак за 30–60 секунд, а затем все тяжёлые джобы стартуют одновременно на параллельных раннерах.</p>

      <div class="widget-card" id="ciPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Многоступенчатый конвейер качества (PR → Merge Queue → Nightly)</div>
            <div class="widget-subtitle">Кликните по любому этапу (или нажмите Enter), чтобы разобрать бюджет времени, кэш и критерий блокировки</div>
          </div>
          <span class="badge badge-cobalt">Fail-Fast · Parallel</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 250" role="img" aria-label="Шесть этапов быстрого CI-конвейера от локального pre-push до ночных прогонов">
              <defs>
                <marker id="qa34Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="522" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">PR-ГЕЙТ (ЦЕЛЕВОЙ БЮДЖЕТ: 5–8 МИН)</text>

              <rect x="550" y="14" width="216" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="564" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">POST-PR И НОЧНОЙ КОНТУР</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="84" x2="198" y2="84" marker-end="url(#qa34Arrow)" />
                <line class="svg-arrow" x1="354" y1="84" x2="376" y2="84" marker-end="url(#qa34Arrow)" />
                <line class="svg-arrow" x1="276" y1="116" x2="276" y2="146" marker-end="url(#qa34Arrow)" />
                <line class="svg-arrow" x1="522" y1="84" x2="564" y2="84" marker-end="url(#qa34Arrow)" />
                <line class="svg-arrow" x1="522" y1="178" x2="564" y2="84" marker-end="url(#qa34Arrow)" />
                <line class="svg-arrow" x1="658" y1="116" x2="658" y2="146" marker-end="url(#qa34Arrow)" />
              </g>

              <g class="svg-node active" data-node="local" tabindex="0">
                <rect x="28" y="52" width="148" height="64" rx="10" />
                <text class="node-label" x="102" y="80" text-anchor="middle">1. Local Pre-Push</text>
                <text class="node-sub" x="102" y="99" text-anchor="middle">линты + unit · &lt;45 с</text>
              </g>

              <g class="svg-node" data-node="fastgate" tabindex="0">
                <rect x="200" y="52" width="154" height="64" rx="10" />
                <text class="node-label" x="277" y="80" text-anchor="middle">2. Fail-Fast Gate</text>
                <text class="node-sub" x="277" y="99" text-anchor="middle">build · oasdiff · buf · 1 м</text>
              </g>

              <g class="svg-node" data-node="integration" tabindex="0">
                <rect x="378" y="52" width="144" height="64" rx="10" />
                <text class="node-label" x="450" y="80" text-anchor="middle">3. Go + Vitest</text>
                <text class="node-sub" x="450" y="99" text-anchor="middle">-race · PG · MSW · 3 м</text>
              </g>

              <g class="svg-node" data-node="e2e" tabindex="0">
                <rect x="200" y="148" width="322" height="64" rx="10" />
                <text class="node-label" x="361" y="176" text-anchor="middle">4. Sharded Playwright Smoke (3–4 шарда)</text>
                <text class="node-sub" x="361" y="195" text-anchor="middle">10–15 путей · trace on retry · ~3.5 мин</text>
              </g>

              <g class="svg-node" data-node="mergequeue" tabindex="0">
                <rect x="566" y="52" width="184" height="64" rx="10" />
                <text class="node-label" x="658" y="80" text-anchor="middle">5. Merge Queue</text>
                <text class="node-sub" x="658" y="99" text-anchor="middle">проверка main + PR батч</text>
              </g>

              <g class="svg-node" data-node="nightly" tabindex="0">
                <rect x="566" y="148" width="184" height="64" rx="10" />
                <text class="node-label" x="658" y="176" text-anchor="middle">6. Nightly Heavy</text>
                <text class="node-sub" x="658" y="195" text-anchor="middle">fuzz · mutation · k6 soak</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="ciPipelineInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="caching-and-affected">Кэширование Go, Docker, Playwright и выборочный запуск</h2>
      <p>В неналаженном CI до 60% времени уходит не на сами тесты, а на повторную скачку одних и тех же зависимостей: <code>go mod download</code>, пересборка стандартной библиотеки с флагом <code>-race</code>, скачивание Chromium на 300 МБ и холодный pull образа <code>postgres:16-alpine</code>.</p>
      <p>Три простых правила срезают это время в 3–4 раза:</p>
      <ul>
        <li><strong>Кэшируйте оба каталога Go:</strong> и <code>GOMODCACHE</code> (модули), и <code>GOCACHE</code> (скомпилированные объектные файлы, включая инструментацию <code>-race</code>). Без <code>GOCACHE</code> каждый прогон компилирует <code>net/http</code> и драйверы БД с нуля.</li>
        <li><strong>Отменяйте устаревшие прогоны:</strong> опция <code>concurrency.cancel-in-progress: true</code> на ветках PR экономит десятки процентов минут раннеров, когда вы докидываете правки по ревью или ИИ-агент делает три пуша подряд.</li>
        <li><strong>Запускайте только затронутые области:</strong> если PR меняет только файлы в <code>web/</code>, незачем поднимать Go Testcontainers; если правили только Go-воркер без изменения OpenAPI-спеки, Playwright можно не гонять (но Merge Queue или изменение контракта снова включают полный набор).</li>
      </ul>

      <pre><code># .github/workflows/pr-gate.yml
name: PR Verification Gate
on:
  pull_request:
  merge_group:

concurrency:
  group: pr-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  changes:
    runs-on: ubuntu-latest
    outputs:
      go: \${{ steps.filter.outputs.go }}
      web: \${{ steps.filter.outputs.web }}
      contracts: \${{ steps.filter.outputs.contracts }}
    steps:
      - uses: actions/checkout@v4
      - uses: dorny/paths-filter@v3
        id: filter
        with:
          filters: |
            go: ['backend/**', 'migrations/**', 'api/openapi.yaml']
            web: ['web/**', 'api/openapi.yaml']
            contracts: ['api/**', 'proto/**']

  fast-checks:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version-file: backend/go.mod
          cache: true
          cache-dependency-path: backend/go.sum
      - run: golangci-lint run ./...
        working-directory: backend
      - run: oasdiff breaking origin/main:api/openapi.yaml api/openapi.yaml

  go-integration:
    needs: [changes, fast-checks]
    if: needs.changes.outputs.go == 'true' || github.event_name == 'merge_group'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version-file: backend/go.mod
          cache: true
          cache-dependency-path: backend/go.sum
      - name: Run unit + Testcontainers integration with -race
        working-directory: backend
        run: go test -race -count=1 -timeout=6m -p=4 ./...</code></pre>

      <p>Обратите внимание на флаг <code>-p=4</code> в <code>go test</code>. По умолчанию Go запускает столько пакетов параллельно, сколько логических ядер у раннера. Если каждый пакет поднимает свой контейнер PostgreSQL на слабом 2-ядерном раннере, контейнеры начинают душить друг друга по CPU и I/O, и время прогона растёт. Явное ограничение <code>-p</code> вместе с переиспользованием одного контейнера на пакет держит пиковую нагрузку ровной.</p>
    </section>

    <section class="lesson-section">
      <h2 id="sharding-and-merge-queue">Шардирование Playwright и Merge Queue без битого main</h2>
      <p>Даже 16 хорошо написанных E2E-тестов по 15 секунд на тест в одном потоке займут 4 минуты, плюс сборка приложения и старт сервера — итого 6–7 минут. Встроенное шардирование Playwright (<code>--shard=1/4</code>) раздаёт файлы с тестами четырём раннерам, сокращая время самого прогона до ~60–90 секунд. Итоговый отчёт и трассы собираются из blob-артефактов за 10 секунд, а сохранять видео и trace имеет смысл только при падении или ретрае (<code>trace: 'on-first-retry'</code>).</p>

      <pre><code>  playwright-smoke:
    needs: [changes, fast-checks]
    if: needs.changes.outputs.web == 'true' || github.event_name == 'merge_group'
    runs-on: ubuntu-latest
    timeout-minutes: 8
    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - uses: actions/cache@v4
        id: pw-cache
        with:
          path: ~/.cache/ms-playwright
          key: pw-\${{ runner.os }}-\${{ hashFiles('package-lock.json') }}
      - if: steps.pw-cache.outputs.cache-hit != 'true'
        run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=\${{ matrix.shardIndex }}/\${{ matrix.shardTotal }} --reporter=blob
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: pw-trace-shard-\${{ matrix.shardIndex }}
          path: test-results/
          retention-days: 5</code></pre>

      <p>Вторая системная проблема при быстром потоке PR — <strong>семантический конфликт двух зелёных веток</strong>. Ветка A переименовала enum-статус в Go-пакете и обновила все вызовы, которые видела. Ветка B одновременно добавила новый хендлер со старым именем enum. Обе ветки прошли CI зелёными, git не увидел текстового конфликта, но сразу после мержа второй ветки <code>main</code> перестал компилироваться.</p>
      <p>Проблема решается через <strong>Merge Queue</strong> (GitHub Merge Queue или GitLab Merge Trains). Очередь автоматически создаёт временный коммит «актуальный <code>main</code> + PR из очереди», прогоняет на нём полный PR-гейт (или батч из 3–5 PR сразу) и вливает в <code>main</code> только проверенный результат. Главная ветка остаётся собираемой всегда, а разработчикам не приходится вручную перебазировать ветки по пять раз в день.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Контур запуска</th>
              <th>Когда запускается</th>
              <th>Что внутри</th>
              <th>Бюджет времени</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Pre-push / локально</strong></td>
              <td>Перед отправкой ветки</td>
              <td><code>golangci-lint</code>, <code>tsc --noEmit</code>, быстрые unit-тесты затронутого пакета</td>
              <td class="mono">20–60 с</td>
            </tr>
            <tr>
              <td><strong>PR-гейт</strong></td>
              <td>На каждый коммит в PR</td>
              <td>Контракты (<code>oasdiff</code>/<code>buf</code>), <code>go test -race</code> + Postgres, Vitest + MSW, 10–15 Playwright Smoke на шардах</td>
              <td class="mono">5–8 мин</td>
            </tr>
            <tr>
              <td><strong>Merge Queue</strong></td>
              <td>Перед слиянием в <code>main</code></td>
              <td>Полный PR-гейт поверх актуального <code>main</code> без path-пропусков</td>
              <td class="mono">6–9 мин</td>
            </tr>
            <tr>
              <td><strong>Nightly / Scheduled</strong></td>
              <td>Раз в сутки ночью</td>
              <td><code>go test -fuzz</code> (15 мин), <code>gremlins</code>/<code>Stryker</code> mutation, k6 soak, <code>govulncheck</code>, полный кросс-браузерный E2E</td>
              <td class="mono">30–60 мин</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ci-budget-calculator">Лаборатория: калькулятор бюджета CI-пайплайна</h2>
      <p>Проверьте, где именно сгорают минуты вашего конвейера. Выберите профиль команды или покрутите число интеграционных пакетов, E2E-тестов, шардов и включённых кэшей — модель посчитает реальное время ожидания PR (wall-clock), расход раннер-минут и узкое место критического пути.</p>

      <div class="widget-card" id="ciCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор времени PR-гейта и критического пути</div>
            <div class="widget-subtitle">Wall-clock время ожидания разработчика против суммарных runner-минут</div>
          </div>
          <span class="badge badge-accent">CI Speed Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="ciPresets">
            <button type="button" class="preset-btn active" data-preset="monolith-slow">Запущенный монолит (30+ мин)</button>
            <button type="button" class="preset-btn" data-preset="startup-fast">Боевой стартап (5 мин)</button>
            <button type="button" class="preset-btn" data-preset="balanced-5min">Сбалансированный контур</button>
            <button type="button" class="preset-btn" data-preset="enterprise-mq">Крупный репо + Merge Queue</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Пакетов Go с интеграционными тестами (Testcontainers)</span>
                <span class="calc-field-val" id="goPkgVal">20</span>
              </span>
              <input type="range" id="goPkgInput" min="2" max="30" step="2" value="20" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество E2E-тестов Playwright в PR</span>
                <span class="calc-field-val" id="pwCountVal">80</span>
              </span>
              <input type="range" id="pwCountInput" min="0" max="120" step="5" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Шардов Playwright (параллельных джоб E2E)</span>
                <span class="calc-field-val" id="shardVal">1</span>
              </span>
              <input type="range" id="shardInput" min="1" max="8" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Параллельность пакетов Go (<code>-p</code> / воркеры)</span>
                <span class="calc-field-val" id="goParVal">2</span>
              </span>
              <input type="range" id="goParInput" min="1" max="8" step="1" value="2" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="cacheToggle" />
              <span>Тёплый кэш <code>GOCACHE</code>, <code>npm</code>, Playwright и Docker-слоёв</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="affectedToggle" />
              <span>Фильтр затронутых путей (paths-filter для PR)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="mqToggle" />
              <span>Включены <code>cancel-in-progress</code> и Merge Queue</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время ожидания PR (Wall-Clock)</div>
              <div class="metric-value" id="wallTimeVal">28.4 мин</div>
              <div class="metric-hint" id="wallTimeHint">Критическое узкое место</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Расход раннеров на 1 PR</div>
              <div class="metric-value" id="runnerMinVal">34.0 мин</div>
              <div class="metric-hint" id="runnerMinHint">Суммарное машинное время</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Риск сломанного main</div>
              <div class="metric-value" id="mainRiskVal">Высокий</div>
              <div class="metric-hint" id="mainRiskHint">Без Merge Queue</div>
            </div>
          </div>

          <div class="bar-rows" id="ciStageBars"></div>
          <div class="calc-verdict" id="ciVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ci-pitfalls">Пять тихих убийц скорости CI (и как их вылечить)</h2>
      <p>Даже в аккуратном пайплайне время постепенно расползается с 6 минут до 20 за полгода. Раскройте каждый пункт, чтобы вовремя заметить деградацию.</p>

      <div class="accordion-list" id="ciPitfallsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. Холодный Docker pull и создание нового Postgres на каждый тест</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Запуск отдельного контейнера PostgreSQL внутри каждой функции <code>TestXxx</code> добавляет по 2–4 секунды на тест. На 100 тестах это 5 минут чистого простоя. Поднимайте один контейнер в <code>TestMain</code> на пакет (или используйте общий сервис в CI-джобе) и изолируйте тесты через транзакционный откат, отдельную схему или <code>CREATE DATABASE ... TEMPLATE</code> — накладные расходы падают до 15–40 мс на тест.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. Запись видео и полных трасс Playwright на каждый успешный тест</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Флаги <code>video: 'on'</code> и <code>trace: 'on'</code> кодируют видео прямо на 2-ядерном CI-раннере и замедляют прогон на 25–40%, попутно создавая искусственные таймауты. Ставьте <code>trace: 'on-first-retry'</code> и <code>screenshot: 'only-on-failure'</code>: на зелёном прогоне трассы почти ничего не стоят, а при падении вы получаете полный разбор шагов и сети.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. Тяжёлые проверки (fuzzing, mutation, k6) просочились в PR-гейт</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>После инцидента команда часто добавляет 10-минутный фаззинг или полный прогон Stryker в каждый PR. Через месяц это тормозит всех. В PR оставляйте только точечный diff-режим на 1–2 минуты (например, <code>gremlins</code> по изменённым файлам), а длинный фаззинг, soak-нагрузку и полные мутации выносите в ночной контур с алертом в рабочий чат.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. Отсутствие cancel-in-progress при частых пушах от агента</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Кодинг-агент часто делает 4–5 коммитов за десять минут: поправил импорт, починил линт, обновил тест. Без <code>cancel-in-progress: true</code> все пять пайплайнов забивают пул раннеров одновременно, и свежий коммит стоит в очереди за устаревшим. Автоотмена освобождает раннеры за секунды.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>5. Все тесты склеены в одну последовательную джобу ради «простоты»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Когда сборка фронта, Go-тесты, проверка контрактов и Playwright идут шагами друг за другом в одном job, вы платите сумму их времён вместо максимума. Разнесение на 4–6 независимых джоб после 40-секундного <code>fast-checks</code> сокращает ожидание PR в 2.5–3 раза без переписывания самих тестов.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите архитектурное решение, которое реально ускоряет обратную связь без потери защиты продакшена.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: профиль критического пути вашего CI</div>
        <p>Откройте последние 5 прогонов PR-пайплайна в вашем репозитории и разложите их на 4 цифры: <strong>Setup и скачка зависимостей</strong>, <strong>Статика и компиляция</strong>, <strong>Integration/Unit тесты</strong>, <strong>E2E</strong>. Запишите в заметки долю чистого «простоя» (установка, кэш, ожидание очереди) и назовите одно изменение, которое срежет wall-clock время минимум на 30% без удаления тестов.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Dave Farley — «Continuous Delivery Pipelines: How to Build Better Software Faster» (2021)</strong> — системный разбор стадий доставки, принципа fail-fast и дисциплины коротких циклов обратной связи.</li>
        <li><strong>GitHub Actions &amp; GitLab CI Optimization Patterns (Official Docs)</strong> — официальные руководства по кэшированию слоёв, Merge Queues / Merge Trains, concurrency-группам и матричному шардированию.</li>
        <li><strong>Playwright Documentation — Sharding &amp; Blob Reports in CI</strong> — эталонная схема параллельного запуска E2E-тестов со склейкой отчётов и трасс.</li>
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

    /* 1. Interactive CI Pipeline Diagram */
    const stageData = {
      local: {
        title: '1. Локальный Pre-Push (до 45 секунд)',
        badge: 'Самый быстрый цикл',
        desc: 'Короткий скрипт (Makefile / Taskfile / pre-push hook) прогоняет линтеры, проверку типов и быстрые unit-тесты только по изменённым пакетам. Цель — не тратить 5 минут CI на забытый импорт или сломанный формат.',
        leftLabel: 'Что запускать',
        leftVal: 'golangci-lint --new-from-rev=origin/main, tsc --noEmit, go test ./internal/changed/... без тяжёлых контейнеров.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не вешайте 5-минутные E2E на git pre-commit hook: разработчики начнут массово писать --no-verify.'
      },
      fastgate: {
        title: '2. Fail-Fast Gate (30–60 секунд)',
        badge: 'Отсекает явный брак первым',
        desc: 'Первая джоба в CI проверяет компиляцию, статический анализ, секреты (gitleaks) и обратную совместимость контрактов (oasdiff / buf breaking). Если здесь красный свет, тяжёлые джобы даже не стартуют.',
        leftLabel: 'Что блокирует мерж',
        leftVal: 'Сломанная сборка, breaking change в OpenAPI/Protobuf, уязвимый паттерн gosec, утечка токена в коммите.',
        rightLabel: 'Оптимизация',
        rightVal: 'Тёплый кэш GOCACHE и npm cache удерживает стадию в пределах 40–60 секунд даже на большом монорепо.'
      },
      integration: {
        title: '3. Параллельные Go Integration + Vitest/MSW (2–3.5 минуты)',
        badge: 'Главный щит качества',
        desc: 'Сразу после Fail-Fast параллельно стартуют бэкенд-тесты (go test -race с реальным PostgreSQL/Redpanda через Testcontainers) и фронтенд-тесты (Vitest + Testing Library + MSW).',
        leftLabel: 'Как держать под 3.5 мин',
        leftVal: 'Один контейнер БД на TestMain, изоляция через схемы/транзакции, управляемый -p и отключение дублирующих моков.',
        rightLabel: 'Скрытый выигрыш',
        rightVal: 'Прогон с -race в каждом PR отлавливает data races до того, как они попадут в прод и станут неуловимыми.'
      },
      e2e: {
        title: '4. Шардированный Playwright Smoke (2.5–4 минуты)',
        badge: '3–4 шарда параллельно',
        desc: 'Реальный браузер проходит 10–15 главных пользовательских путей (авторизация, оплата, ключевая форма). Распределение на 3–4 шарда держит общее время прогона ниже 4 минут.',
        leftLabel: 'Гигиена артефактов',
        leftVal: 'Сохраняем trace и скриншоты только при падении или первом ретрае (on-first-retry), чтобы не тормозить CPU.',
        rightLabel: 'Ограничение объёма',
        rightVal: 'Как только шард превышает 4 минуты, новые граничные кейсы спускаются в Vitest+MSW или Go-интеграцию.'
      },
      mergequeue: {
        title: '5. Merge Queue / Merge Train (6–9 минут)',
        badge: 'Защита ветки main',
        desc: 'Перед фактическим влитием PR очередь собирает временный коммит поверх свежего main и прогоняет полный набор проверок без path-пропусков. Это исключает семантические конфликты двух «зелёных» веток.',
        leftLabel: 'Когда обязательна',
        leftVal: 'Когда в один репозиторий мержат от 5–10 PR в день и ручной rebase перед мержем начал отнимать часы.',
        rightLabel: 'Экономия раннеров',
        rightVal: 'Батчинг по 3–5 PR в очереди проверяет группу коммитов за один прогон и бинарно ищет виновника только при падении.'
      },
      nightly: {
        title: '6. Ночной контур (Nightly Heavy Suite, 30–60 минут)',
        badge: 'Глубокий поиск без торможения PR',
        desc: 'Всё, что полезно для надёжности, но слишком долго для каждого коммита: длительный go test -fuzz, мутационное тестирование ядра, нагрузочный soak-тест в k6, кросс-браузерный E2E (Firefox/WebKit) и проверка зависимостей.',
        leftLabel: 'Дисциплина алертов',
        leftVal: 'Ночной прогон бесполезен, если его падения никто не читает: нужен автоматический пост в канал команды с владельцем.',
        rightLabel: 'Приёмка результата',
        rightVal: 'Каждый найденный фаззером crasher сразу кладётся в corpus-папку репозитория и становится быстрым PR-тестом.'
      }
    };

    const inspectorEl = rootEl.querySelector('#ciPipelineInspector');
    const svgNodes = rootEl.querySelectorAll('#ciPipelineWidget .svg-node');

    function selectStage(key) {
      const d = stageData[key] || stageData.local;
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
      n.addEventListener('click', () => selectStage(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectStage(n.dataset.node);
        }
      });
    });
    selectStage('local');

    /* 2. Interactive CI Budget Calculator */
    const presets = {
      'monolith-slow': { goPkg: 20, pwCount: 80, shards: 1, goPar: 2, cache: false, affected: false, mq: false },
      'startup-fast': { goPkg: 8, pwCount: 10, shards: 2, goPar: 4, cache: true, affected: true, mq: false },
      'balanced-5min': { goPkg: 16, pwCount: 15, shards: 3, goPar: 4, cache: true, affected: true, mq: true },
      'enterprise-mq': { goPkg: 28, pwCount: 30, shards: 6, goPar: 6, cache: true, affected: true, mq: true }
    };

    const goPkgInput = rootEl.querySelector('#goPkgInput');
    const pwCountInput = rootEl.querySelector('#pwCountInput');
    const shardInput = rootEl.querySelector('#shardInput');
    const goParInput = rootEl.querySelector('#goParInput');
    const cacheToggle = rootEl.querySelector('#cacheToggle');
    const affectedToggle = rootEl.querySelector('#affectedToggle');
    const mqToggle = rootEl.querySelector('#mqToggle');

    const goPkgVal = rootEl.querySelector('#goPkgVal');
    const pwCountVal = rootEl.querySelector('#pwCountVal');
    const shardVal = rootEl.querySelector('#shardVal');
    const goParVal = rootEl.querySelector('#goParVal');

    const wallTimeVal = rootEl.querySelector('#wallTimeVal');
    const wallTimeHint = rootEl.querySelector('#wallTimeHint');
    const runnerMinVal = rootEl.querySelector('#runnerMinVal');
    const runnerMinHint = rootEl.querySelector('#runnerMinHint');
    const mainRiskVal = rootEl.querySelector('#mainRiskVal');
    const mainRiskHint = rootEl.querySelector('#mainRiskHint');
    const barsEl = rootEl.querySelector('#ciStageBars');
    const verdictEl = rootEl.querySelector('#ciVerdict');
    const presetBtns = rootEl.querySelectorAll('#ciPresets .preset-btn');

    function updateCiCalc() {
      const goPkg = Number(goPkgInput.value);
      const pwCount = Number(pwCountInput.value);
      const shards = Number(shardInput.value);
      const goPar = Number(goParInput.value);
      const warmCache = cacheToggle.checked;
      const affectedOnly = affectedToggle.checked;
      const hasMq = mqToggle.checked;

      goPkgVal.textContent = `${goPkg} ${pluralRu(goPkg, ['пакет', 'пакета', 'пакетов'])}`;
      pwCountVal.textContent = `${pwCount} ${pluralRu(pwCount, ['тест', 'теста', 'тестов'])}`;
      shardVal.textContent = `${shards} ${pluralRu(shards, ['шард', 'шарда', 'шардов'])}`;
      goParVal.textContent = `-p=${goPar}`;

      const setupMin = warmCache ? 0.55 : 2.6;
      const fastGateMin = setupMin + (warmCache ? 0.45 : 1.1);

      const effectiveGoPkg = affectedOnly ? Math.max(2, Math.round(goPkg * 0.45)) : goPkg;
      const goSetup = warmCache ? 0.6 : 2.4;
      const goExecMin = (effectiveGoPkg * 0.42) / Math.max(1, goPar * 0.82);
      const goTotalMin = goSetup + goExecMin;

      const pwSetup = warmCache ? 0.8 : 3.2;
      const effectivePw = affectedOnly && pwCount > 0 ? Math.max(4, Math.round(pwCount * 0.6)) : pwCount;
      const pwExecMin = effectivePw > 0 ? (effectivePw * 0.25) / shards : 0;
      const pwTotalMin = effectivePw > 0 ? pwSetup + pwExecMin : 0;

      const parallelStageMin = Math.max(goTotalMin, pwTotalMin);
      const wallMin = fastGateMin + parallelStageMin;
      const runnerMins = fastGateMin + goTotalMin + pwTotalMin * (effectivePw > 0 ? shards : 0);

      const bottleneck =
        pwTotalMin > goTotalMin && pwTotalMin > fastGateMin
          ? 'Узкое место: Playwright E2E'
          : goTotalMin >= fastGateMin
          ? 'Узкое место: Go Integration'
          : 'Узкое место: сборка и кэш';

      wallTimeVal.textContent = `${wallMin.toFixed(1)} мин`;
      wallTimeHint.textContent = bottleneck;

      runnerMinVal.textContent = `${runnerMins.toFixed(1)} мин`;
      runnerMinHint.textContent = hasMq
        ? 'С учётом автоотмены дублей'
        : 'Без автоотмены частых пушей';

      mainRiskVal.textContent = hasMq ? 'Низкий' : wallMin > 12 ? 'Высокий' : 'Средний';
      mainRiskHint.textContent = hasMq
        ? 'Merge Queue проверяет main + PR'
        : 'Семантический конфликт двух PR реален';

      const maxScale = Math.max(12, wallMin, goTotalMin, pwTotalMin);
      const stages = [
        { label: 'Fail-Fast + Setup', val: fastGateMin, note: `${fastGateMin.toFixed(1)} мин` },
        { label: 'Go -race + PG', val: goTotalMin, note: `${goTotalMin.toFixed(1)} мин` },
        { label: 'Playwright E2E', val: pwTotalMin, note: effectivePw > 0 ? `${pwTotalMin.toFixed(1)} мин (${shards} ш.)` : 'пропущен' },
        { label: 'Итого PR Wall', val: wallMin, note: `${wallMin.toFixed(1)} мин` }
      ];

      barsEl.innerHTML = stages
        .map((s) => {
          const pct = Math.min(100, Math.round((s.val / maxScale) * 100));
          const cls = s.val <= 7 ? 'bar-fill-ok' : s.val <= 12 ? 'bar-fill-warn' : 'bar-fill-bad';
          return `
            <div class="bar-row">
              <strong>${s.label}</strong>
              <div class="bar-track"><div class="bar-fill ${cls}" style="width: ${pct}%"></div></div>
              <span class="mono" style="text-align: right; color: var(--text-secondary);">${s.note}</span>
            </div>
          `;
        })
        .join('');

      let verdict = '';
      if (wallMin <= 8 && hasMq) {
        verdict = `<strong>Отличный бюджет (${wallMin.toFixed(1)} мин):</strong> разработчик получает ответ, не теряя контекст задачи, а Merge Queue страхует <code>main</code> от конфликтов двух зелёных PR.`;
      } else if (wallMin <= 8) {
        verdict = `<strong>Быстрый PR-гейт (${wallMin.toFixed(1)} мин):</strong> скорость комфортная для ежедневной работы. Как только поток вырастет выше 8–10 PR в день, добавьте Merge Queue и автоотмену дублей.`;
      } else if (pwCount >= 40 && shards <= 2) {
        verdict = `<strong>Перегруз в E2E (${wallMin.toFixed(1)} мин):</strong> ${pwCount} ${pluralRu(pwCount, ['тест', 'теста', 'тестов'])} на ${shards} ${pluralRu(shards, ['шарде', 'шардах', 'шардах'])} растягивают пайплайн. Оставьте 10–20 критических путей в PR, поднимите шарды до 3–4 и спустите детали в Vitest/Go.`;
      } else if (!warmCache) {
        verdict = `<strong>Холодные кэши съедают время (${wallMin.toFixed(1)} мин):</strong> включение кэша <code>GOCACHE</code>, <code>npm</code> и браузеров Playwright сразу срежет 4–6 минут на каждом прогоне без единой правки в тестах.`;
      } else {
        verdict = `<strong>Конвейер тяжеловатый (${wallMin.toFixed(1)} мин):</strong> поднимите параллельность <code>-p</code>, включите фильтр затронутых путей и вынесите долгие сценарии в ночной прогон.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [goPkgInput, pwCountInput, shardInput, goParInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateCiCalc();
      });
    });
    [cacheToggle, affectedToggle, mqToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateCiCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        goPkgInput.value = p.goPkg;
        pwCountInput.value = p.pwCount;
        shardInput.value = p.shards;
        goParInput.value = p.goPar;
        cacheToggle.checked = p.cache;
        affectedToggle.checked = p.affected;
        mqToggle.checked = p.mq;
        updateCiCalc();
      });
    });
    updateCiCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#ciPitfallsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Quiz (6 questions, answers distributed across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Команда добавила <code>go test -race ./...</code> в GitHub Actions, но кэширует только <code>GOMODCACHE</code>. Каждый запуск пересобирает стандартную библиотеку и зависимости с race-инструментацией по 3.5 минуты. Что исправит ситуацию быстрее всего?',
        options: [
          'Отключить флаг <code>-race</code> в PR и запускать его только раз в месяц.',
          'Переписать все интеграционные тесты на моки, чтобы уменьшить число импортов.',
          'Кэшировать вместе с <code>GOMODCACHE</code> ещё и <code>GOCACHE</code> (или включить <code>cache: true</code> в <code>actions/setup-go</code>).',
          'Перевести все тесты в один гигантский пакет <code>main</code>.'
        ],
        answer: 2,
        explanation: 'Флаг -race компилирует отдельную версию скомпилированных пакетов именно в GOCACHE. Кэширование GOCACHE срезает время повторной сборки с минут до секунд.'
      },
      {
        q: '2. Два PR прошли все проверки зелёными без текстовых конфликтов: первый переименовал константу, второй добавил новое использование старого имени. После мержа второго ветка <code>main</code> перестала собираться. Какой механизм закрывает этот класс проблем системно?',
        options: [
          'Merge Queue (или GitLab Merge Trains), которая проверяет временный коммит «актуальный main + PR» перед фактическим слиянием.',
          'Запрет на параллельную работу более одного разработчика в репозитории.',
          'Повторный ручной запуск Playwright на локальной машине после мержа.',
          'Добавление ещё 100 unit-тестов в первый PR.'
        ],
        answer: 0,
        explanation: 'Merge Queue гарантирует, что в main попадает только проверенная комбинация свежего main и изменений PR, исключая семантические конфликты зелёных веток.'
      },
      {
        q: '3. В PR-пайплайне 14 Playwright-тестов занимают 7 минут на одном раннере, причём в конфиге стоит <code>video: "on"</code> и <code>trace: "on"</code>. Как сжать эту джобу до ~2.5 минут без удаления тестов?',
        options: [
          'Увеличить глобальный таймаут каждого теста с 30 до 120 секунд.',
          'Убрать проверки <code>expect</code> и оставить только переходы по страницам.',
          'Запускать Playwright только по пятницам перед релизом.',
          'Переключить трассы на <code>on-first-retry</code>, убрать запись видео для зелёных прогонов и разбить прогон на 3–4 шарда (<code>--shard</code>).'
        ],
        answer: 3,
        explanation: 'Постоянная запись видео нагружает CPU раннера и провоцирует ложные таймауты. Режим on-first-retry плюс 3–4 шарда сокращают время ожидания в 2.5–3 раза.'
      },
      {
        q: '4. После бага в парсере CSV вы написали 15-минутный <code>go test -fuzz</code>. Куда правильно встроить этот прогон в CI?',
        options: [
          'В <code>git pre-commit</code> хук каждого разработчика.',
          'Длинный фаззинг (15–30 минут) — в Nightly-контур с алертом, а найденные crash-входы и короткий регрессионный прогон корпуса — в быстрый PR-гейт.',
          'В блокирующий шаг каждого PR на 15 минут, чтобы точно ничего не пропустить.',
          'Запускать фаззинг только вручную раз в полгода.'
        ],
        answer: 1,
        explanation: 'Корпус найденных багов Go прогоняет как обычные unit-тесты за миллисекунды в каждом PR, а длительная генерация новых входов принадлежит ночному контуру.'
      },
      {
        q: '5. Ветка PR меняет только файлы в <code>web/src/</code>, а <code>paths-filter</code> пропустил бэкенд-джобу <code>go-integration</code>. Когда этот пропуск становится опасным и как подстраховаться?',
        options: [
          'Если изменился общий контракт (<code>api/openapi.yaml</code> или <code>proto/</code>), фильтр обязан запускать оба стека, а Merge Queue должна гонять полный контур.',
          'Пропуск безопасен всегда, даже если изменились миграции PostgreSQL.',
          'Опасно запускать фронтенд-тесты отдельно — нужно всегда ждать все джобы по 40 минут.',
          'Нужно вообще отключить <code>paths-filter</code> и отказаться от кэширования.'
        ],
        answer: 0,
        explanation: 'Изменение общих схем и контрактов затрагивает обе стороны, поэтому их включают в оба фильтра, а Merge Queue служит финальной страховкой перед main.'
      },
      {
        q: '6. Кодинг-агент пушит по 4 коммита за 10 минут во время доработки PR, и раннеры постоянно стоят в очереди. Какая настройка YAML решает это одной секцией?',
        options: [
          'Увеличить <code>timeout-minutes</code> до 180.',
          'Убрать джобу <code>fast-checks</code>.',
          'Задать <code>concurrency</code> по ветке с <code>cancel-in-progress: true</code> для события <code>pull_request</code> (но не для <code>main</code>).',
          'Перевести все тесты в один последовательный шаг.'
        ],
        answer: 2,
        explanation: 'Автоотмена устаревших запусков на ветках PR мгновенно освобождает раннеры под свежий коммит, при этом на ветке main отменять деплойные прогоны нельзя.'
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
