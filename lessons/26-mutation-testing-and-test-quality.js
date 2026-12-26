window.QA_LESSONS['26-mutation-testing-and-test-quality'] = {
  lead: 'Покрытие строк показывает только то, что процессор добежал до строчки кода во время теста, но ничего не говорит о силе ассертов. Разбираем мутационное тестирование на Go gremlins и TypeScript Stryker: как автоматически проверить сами тесты, отсеять шум эквивалентных мутантов и запускать анализ за 30 секунд на PR-диффе.',
  html: `
    <section class="lesson-section">
      <h2 id="coverage-vs-mutation">Почему 95% покрытия строк не доказывает качество тестов</h2>
      <p>Удалите все строчки <code>assert.Equal</code> из тестового файла и оставьте один вызов функции <code>CalculatePrice(order)</code>. Отчёт <code>go test -cover</code> покажет те же <strong>95% line coverage</strong>, потому что интерпретатор и процессор честно прошли по всем веткам. Для метрики покрытия важен сам факт выполнения строки, а не то, заметит ли тест ошибку в результате.</p>
      <p><strong>Мутационное тестирование</strong> решает эту проблему радикально: инструмент берет исходный код, вносит в него десятки мелких намеренных багов (мутантов) — меняет <code>&gt;=</code> на <code>&gt;</code>, <code>+</code> на <code>-</code>, <code>&amp;&amp;</code> на <code>||</code>, инвертирует условие <code>if</code> — и прогоняет ваши тесты против каждой копии. Если тест упал, мутант <strong>убит (killed)</strong>. Если все тесты остались зелёными, мутант <strong>выжил (lived)</strong> — вы только что нашли реальную дыру в тестовой защите.</p>
      <p>Главный показатель — <strong>Mutation Score</strong>: доля убитых мутантов от всех проверяемых (без учёта эквивалентных). На коде с тестами от ИИ разрыв бывает шокирующим: 92% line coverage при 34% Mutation Score.</p>

      <div class="widget-card" id="mutationEngineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Как работает движок мутационного тестирования (gremlins / Stryker)</div>
            <div class="widget-subtitle">Кликните по шагу (или нажмите Enter), чтобы понять механику AST-мутаций и классификацию исходов</div>
          </div>
          <span class="badge badge-cobalt">Test the Tests</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть этапов мутационного тестирования от исходного AST до разбора выживших мутантов">
              <defs>
                <marker id="qa26Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПОДГОТОВКА И ГЕНЕРАЦИЯ МУТАНТОВ</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПРОГОН И ОЦЕНКА СИЛЫ ТЕСТОВ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa26Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa26Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa26Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa26Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa26Arrow)" />
              </g>

              <g class="svg-node active" data-node="baseline" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Базовый прогон</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">coverprofile + зелень</text>
              </g>

              <g class="svg-node" data-node="ast" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Поиск точек в AST</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">только diff / ядро</text>
              </g>

              <g class="svg-node" data-node="mutate" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Инъекция 1 мутации (границы, логика, арифметика)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">&gt;= → &gt; · &amp;&amp; → || · + → - · skip branch</text>
              </g>

              <g class="svg-node" data-node="exec" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Прогон тестов</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">fail-fast + timeout</text>
              </g>

              <g class="svg-node" data-node="classify" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Классификация</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">Killed / Lived / NotCov</text>
              </g>

              <g class="svg-node" data-node="fix" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Разбор выживших (Lived) и усиление ассертов</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">новый тест или удаление мёртвого кода</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="mutationEngineInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="mutant-catalog">Каталог мутаторов: какие баги моделирует инструмент</h2>
      <p>Хороший мутационный инструмент не ломает синтаксис вслепую — он применяет компактный набор операторов, отражающих частые ошибки разработчиков и языковых моделей.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Мутатор</th>
              <th>Замена в коде</th>
              <th>Какую ошибку прода моделирует</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Conditionals Boundary</strong></td>
              <td class="mono">&gt;= → &gt; , &lt;= → &lt;</td>
              <td>Классический off-by-one на границе лимита, тарифа, квоты или срока действия купона.</td>
            </tr>
            <tr>
              <td><strong>Conditionals Negation</strong></td>
              <td class="mono">== → != , &gt; → &lt;=</td>
              <td>Перепутанное условие проверки прав доступа, флага активности или статуса заказа.</td>
            </tr>
            <tr>
              <td><strong>Logical Operators</strong></td>
              <td class="mono">&amp;&amp; → || , !x → x</td>
              <td>Пропуск одного из двух обязательных условий безопасности (например, роль И владелец).</td>
            </tr>
            <tr>
              <td><strong>Arithmetic Base</strong></td>
              <td class="mono">+ → - , * → / , ++ → --</td>
              <td>Неверный знак комиссии, скидки, возврата или смещения курсора.</td>
            </tr>
            <tr>
              <td><strong>Statement / Return</strong></td>
              <td class="mono">убрать вызов или вернуть 0 / nil</td>
              <td>Тест проверяет только отсутствие ошибки, но не проверяет, что запись в БД или расчёт реально случились.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="gremlins-and-stryker">Практика: <code>gremlins</code> в Go и <code>Stryker</code> в TypeScript</h2>
      <p>Главная ошибка команд при первом знакомстве с мутациями — запустить инструмент на весь репозиторий из 200 тысяч строк кода, подождать 4 часа и навсегда выключить его. В 2026 году мутации запускают строго <strong>в двух режимах</strong>: на изменённых строках PR (<code>--diff</code> / <code>--incremental</code>) либо на узких критических пакетах (биллинг, скидки, права доступа, маршрутизация).</p>

      <h3>Пример в Go: <code>gremlins</code> находит дыру при 100% покрытии</h3>
      <pre><code>// billing/tier.go
func FreeDelivery(subtotalCents int64, isVIP bool) bool {
    if isVIP {
        return true
    }
    return subtotalCents &gt;= 3000_00 // бесплатная доставка от 3000 руб
}

// Тест с 100% line coverage, но выжившим мутантом:
// проверяет только 1000_00 (false) и 5000_00 (true), забывая границу 3000_00!
// gremlins заменит &gt;= на &gt; и выдаст:
// LIVED CONDITIONALS_BOUNDARY at billing/tier.go:5:25</code></pre>

      <p>Минимальная конфигурация <code>.gremlins.yml</code> для быстрого запуска на PR-диффе (в Go работает за 15–45 секунд на пакетах доменной логики):</p>
      <pre><code># .gremlins.yml
unleash:
  test-cpu: 4
  timeout-coefficient: 3
  threshold-efficacy: 75        # минимум 75% убитых среди покрытых мутантов
  diff: origin/main             # мутировать только изменённые строки PR!
mutants:
  arithmetic-base:
    enabled: true
  conditionals-boundary:
    enabled: true
  conditionals-negation:
    enabled: true
  invert-logical:
    enabled: true
  invert-negatives:
    enabled: true</code></pre>

      <p>Команда в локальной проверке или CI: <code>gremlins unleash ./internal/billing/...</code>. Если по диффу PR на критическом пакете <code>efficacy</code> падает ниже 75%, пайплайн показывает точный файл, строку и оператор, который ваши тесты не заметили.</p>

      <h3>Пример в TypeScript / Vitest: инкрементальный <code>Stryker</code></h3>
      <pre><code>// stryker.config.mjs
export default {
  testRunner: 'vitest',
  mutate: [
    'src/domain/**/*.ts',
    'src/checkout/pricing.ts',
    '!src/**/*.spec.ts',
  ],
  incremental: true,              // пересчитывает только изменённый код и тесты
  incrementalFile: 'reports/stryker-incremental.json',
  coverageAnalysis: 'perTest',    // гоняет только тесты, задевшие мутированную строку
  thresholds: { high: 80, low: 65, break: 60 },
};</code></pre>
      <p>Опция <code>coverageAnalysis: 'perTest'</code> в Stryker критична: вместо прогона всего сьюта на каждого мутанта запускаются только те 2–3 теста, которые реально проходили через изменённую строку. Это ускоряет анализ в 10–30 раз.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ach-mutation-ai-loop">Мутационная обратная связь для ИИ-агента (подход Meta ACH)</h2>
      <p>В 2025 году инженеры Meta опубликовали разбор системы <strong>ACH (Automated Compliance Hardening)</strong>: вместо того чтобы просто просить LLM «напиши тесты к диффу», пайплайн сначала строит набор мутантов на изменённом коде, прогоняет существующие тесты и передаёт языковой модели <em>конкретные выжившие мутанты</em>. Каждый выживший мутант превращается в точное техническое задание: «изменение <code>&gt;=</code> на <code>&gt;</code> в строке 42 не уронило тесты — допиши тест, который ловит именно этот баг».</p>
      <p>Этот же цикл легко воспроизвести локально на Go за две минуты без сложной инфраструктуры. Сначала прогоняете <code>gremlins</code> по диффу текущей ветки и смотрите краткий отчёт:</p>

      <pre><code>$ gremlins unleash --diff origin/main ./internal/billing/...
KILLED CONDITIONALS_NEGATION at internal/billing/tier.go:4:8
LIVED  CONDITIONALS_BOUNDARY at internal/billing/tier.go:7:25
LIVED  ARITHMETIC_BASE       at internal/billing/fee.go:19:18
NOT COVERED INVERT_LOGICAL   at internal/billing/fee.go:24:12

Test efficacy: 50.00% (1 killed, 2 lived)
Mutator coverage: 75.00% (3 covered, 1 not covered)</code></pre>

      <p>Вместо расплывчатой просьбы «усиль тесты» вы отдаёте агенту ровно две строки <code>LIVED</code> и одну <code>NOT COVERED</code>. После правки повторный запуск <code>gremlins</code> объективно подтверждает, убиты ли мутанты. При таком цикле агент физически не может отчитаться тавтологией: пустой ассерт снова оставит мутанта в статусе <code>LIVED</code>, и проверка не пройдёт.</p>
      <div class="callout callout-note">
        <div class="callout-title">Две метрики в отчёте gremlins: efficacy против mutator coverage</div>
        <p><strong>Test efficacy</strong> показывает, какую долю <em>покрытых</em> мутантов убили ваши ассерты (<code>killed / (killed + lived)</code>). <strong>Mutator coverage</strong> показывает, до скольких мутантов тесты вообще добежали (<code>(killed + lived) / total</code>). Если efficacy равен 90%, но mutator coverage лишь 40%, значит половина новой бизнес-логики вообще не запускалась тестами.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="mutation-budget-calc">Калькулятор бюджета и эффективности мутационного прогона</h2>
      <p>Посчитайте, сколько времени займёт мутационный анализ и какой реальный сигнал он даст в разных режимах: от бесполезного запуска на весь монолит до прицельного diff-гейта на платёжном ядре.</p>

      <div class="widget-card" id="mutationBudgetCalc">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор Mutation Score, шума и времени CI</div>
            <div class="widget-subtitle">Как область анализа, параллелизм и фильтрация per-test делают мутации практичными</div>
          </div>
          <span class="badge badge-accent">Mutation ROI Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="mutPresets">
            <button type="button" class="preset-btn active" data-preset="whole-repo">Весь репозиторий (антипаттерн)</button>
            <button type="button" class="preset-btn" data-preset="ai-pr-diff">PR-дифф с ИИ-тестами</button>
            <button type="button" class="preset-btn" data-preset="billing-pr">Ядро биллинга в PR (--diff)</button>
            <button type="button" class="preset-btn" data-preset="nightly-core">Ночной прогон критических пакетов</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество генерируемых мутантов</span>
                <span class="calc-field-val" id="mutCountVal">400 мутантов</span>
              </span>
              <input type="range" id="mutCountInput" min="20" max="500" step="20" value="400" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Среднее время одного тестового прогона</span>
                <span class="calc-field-val" id="testMsVal">2500 мс</span>
              </span>
              <input type="range" id="testMsInput" min="100" max="4000" step="100" value="2500" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Параллельных CPU-воркеров</span>
                <span class="calc-field-val" id="workersVal">4 воркера</span>
              </span>
              <input type="range" id="workersInput" min="1" max="16" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля реально убитых мутантов (сила тестов)</span>
                <span class="calc-field-val" id="killPctVal">60%</span>
              </span>
              <input type="range" id="killPctInput" min="20" max="95" step="5" value="60" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="perTestToggle" />
              <span>Запуск только затронутых тестов (<code>perTest</code> / пакетный diff)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="equivFilterToggle" />
              <span>Отключены шумные мутаторы (логирование, константы строк)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время прогона в CI</div>
              <div class="metric-value" id="mutTimeVal">4.2 мин</div>
              <div class="metric-hint" id="mutTimeHint">Слишком тяжело для каждого коммита</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Выживших мутантов на разбор</div>
              <div class="metric-value" id="livedVal">160</div>
              <div class="metric-hint" id="livedHint">Из них ~24 эквивалентных (шум)</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Чистый Mutation Score</div>
              <div class="metric-value" id="cleanScoreVal">64%</div>
              <div class="metric-hint" id="cleanScoreHint">Без учёта эквивалентных мутантов</div>
            </div>
          </div>

          <div class="bar-rows" id="mutBars"></div>
          <div class="calc-verdict" id="mutVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="equivalent-mutants">Эквивалентные мутанты и выбор области запуска</h2>
      <p>Не каждый выживший мутант указывает на слабый тест. Иногда мутация меняет код синтаксически, но сохраняет <em>идентичное</em> наблюдаемое поведение — это <strong>эквивалентный мутант</strong>. Автоматически отличить его от реального дефекта в общем случае алгоритмически невозможно, поэтому финальное решение всегда остаётся за инженером на коротком разборе отчёта:</p>

      <pre><code>// Оригинал: цикл прерывается на i == len(items)
for i := 0; i &lt; len(items); i++ {
    if i == limit {
        break
    }
}
// Эквивалентный мутант (i &gt;= limit): при шаге +1 от 0 поведение при limit &gt;= 0
// совпадает с i == limit. Убить такой мутант невозможно — это шум, а не баг тестов.</code></pre>

      <p>Поэтому погоня за <strong>100% Mutation Score</strong> так же вредна, как погоня за 100% line coverage. В исследованиях Meta (FSE 2021 и ACH 2025) показано, что реалистичная цель на критической бизнес-логике — <strong>75–85%</strong>, а всё остальное часто приходится на эквивалентные мутанты, защитные проверки и логирование.</p>

      <div class="widget-card" id="mutationScopeTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Где мутационное тестирование окупается, а где мешает</div>
            <div class="widget-subtitle">Переключите зоны кодовой базы, чтобы выбрать режим запуска</div>
          </div>
          <span class="badge badge-violet">Scope Selection</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="core">Платёжное и тарифное ядро</button>
            <button type="button" class="tab-btn" data-tab="aidiff">PR-дифф после ИИ-агента</button>
            <button type="button" class="tab-btn" data-tab="glue">CRUD, роутинг и логгеры</button>
          </div>

          <div class="tab-panel active" data-panel="core">
            <p><strong>Режим:</strong> обязательный запуск <code>gremlins</code> / <code>Stryker</code> на PR-диффе + полный прогон пакета в ночной сборке, порог 75–85%.</p>
            <p><strong>Почему окупается:</strong> чистые функции без I/O выполняются за миллисекунды, а один выживший мутант <code>&gt;= → &gt;</code> в расчёте комиссии или лимита стоит компании прямых потерь.</p>
          </div>

          <div class="tab-panel" data-panel="aidiff">
            <p><strong>Режим:</strong> локальный запуск <code>gremlins unleash --diff origin/main</code> перед открытием PR или в CI для изменённых файлов бизнес-логики.</p>
            <p><strong>Почему окупается:</strong> мгновенно разоблачает сгенерированные агентом тавтологии и пустые ассерты, давая агенту конкретный список строк для усиления тестов (именно так устроен подход ACH в Meta).</p>
          </div>

          <div class="tab-panel" data-panel="glue">
            <p><strong>Режим:</strong> НЕ запускать мутации.</p>
            <p><strong>Почему не окупается:</strong> много строк логирования, обвязки конфигов, генерации кода и сетевого I/O. Прогон будет долгим, а 70% выживших мутантов окажутся шумом в строках логов или таймаутах ретраев.</p>
          </div>
        </div>
      </div>

      <h3 id="mutation-traps-heading">Четыре ловушки внедрения мутаций в команде</h3>
      <div class="accordion-list" id="mutationTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. Жёсткий порог 95% ломает сборку на эквивалентных мутантах</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если поставить CI-гейт на 95%, инженеры начнут писать бессмысленные тесты на тексты логов или уродовать код ради обхода эквивалентных мутантов. Держите порог 70–80% только на бизнес-пакетах и оставляйте возможность разбора выживших вручную.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. Запуск мутаций на медленных Testcontainers-тестах</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если тестовый пакет поднимает Docker-контейнер за 3 секунды, то 200 мутантов растянутся на 10 минут даже на 4 ядрах. Мутируйте в первую очередь быстрое функциональное ядро (Functional Core), где весь пакет бежит за 50–300 мс.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. Мутации на сгенерированном коде (Protobuf / OpenAPI / mockgen)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Забытые исключения для <code>*.pb.go</code>, <code>*_mock.go</code> и файлов миграций порождают тысячи бессмысленных мутантов. Всегда явно задавайте белый список каталогов вроде <code>internal/domain/**</code> и <code>internal/billing/**</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. Игнорирование выжившего мутанта, который указал на мёртвый код</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Иногда мутант выживает не потому, что забыли тест, а потому что ветка <code>if</code> в принципе недостижима или дублирует проверку слоем выше. Лучшее исправление такого мутанта — удалить лишний код, а не писать искусственный тест.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как вы примените мутационное тестирование без лишнего шума и замедления CI.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: прогон <code>gremlins</code> или <code>Stryker</code> на одном бизнес-пакете</div>
        <p>Выберите один пакет с чистой бизнес-логикой (расчёт цен, скидок, прав или валидаций) и запустите на нём <code>gremlins unleash</code> (Go) или <code>npx stryker run</code> (TS). Запишите в заметки три цифры: текущий Line Coverage, полученный Mutation Score и два самых интересных выживших мутанта — один, который потребовал нового теста, и один эквивалентный (если попался).</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Meta Engineering — «Mutation Testing at Scale» (FSE 2021) &amp; «Mutation-Guided LLM Test Generation (ACH)» (2025)</strong> — промышленный опыт дифф-мутаций и использования выживших мутантов для усиления ИИ-тестов.</li>
        <li><strong>Go gremlins Documentation (go-gremlins/gremlins)</strong> — настройка мутаторов, <code>--diff</code> режима и порогов efficacy в Go.</li>
        <li><strong>Stryker Mutator Documentation</strong> — инкрементальный режим и <code>coverageAnalysis: 'perTest'</code> для TypeScript/Vitest.</li>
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

    /* 1. Interactive Mutation Engine SVG */
    const mutNodes = {
      baseline: {
        title: '1. Базовый прогон и карта покрытия',
        badge: 'Зелёный старт',
        desc: 'Перед внесением мутаций движок прогоняет оригинальные тесты. Если базовый сьют уже красный, анализ останавливается. Параллельно собирается карта покрытия, чтобы не тратить время на непокрытые строки.',
        leftLabel: 'Что отсекается сразу',
        leftVal: 'Строки без покрытия сразу помечаются как NOT COVERED — на них даже не тратятся отдельные запуски.',
        rightLabel: 'Важный нюанс',
        rightVal: 'Флейки-тесты ломают мутационный анализ: случайное падение засчитается как «убитый мутант».'
      },
      ast: {
        title: '2. Поиск точек мутации в AST (с фильтром по diff)',
        badge: 'Область анализа',
        desc: 'Инструмент парсит абстрактное синтаксическое дерево только выбранных пакетов или изменённых строк PR (--diff origin/main) и находит операторы сравнения, логики и арифметики.',
        leftLabel: 'Почему diff-режим критичен',
        leftVal: 'Вместо 5 000 мутантов по всему сервису в PR проверяется 20–80 мутантов — это укладывается в полминуты.',
        rightLabel: 'Что исключать',
        rightVal: 'Сгенерированные файлы (*.pb.go), миграции, тесты и инфраструктурную обвязку.'
      },
      mutate: {
        title: '3. Инъекция ровно одной мутации',
        badge: 'Изолированный дефект',
        desc: 'На каждом шаге меняется ровно один узел дерева (например, >= на > или && на ||). В Stryker используется техника «mutant schemata» — все мутанты компилируются за один раз с переключателем.',
        leftLabel: 'Зачем по одной за раз',
        leftVal: 'Чтобы точно знать, какая конкретно строчка и операция не защищена ассертом.',
        rightLabel: 'Выигрыш по скорости',
        rightVal: 'Mutant schemata и perTest сокращают время работы на TypeScript в 10–30 раз.'
      },
      exec: {
        title: '4. Параллельный прогон с fail-fast и таймаутом',
        badge: 'Убийство мутанта',
        desc: 'Тесты запускаются параллельно на нескольких CPU-ядрах. Как только первый же тест падает (fail-fast), прогон для этого мутанта обрывается — он убит. При бесконечном цикле срабатывает таймаут.',
        leftLabel: 'Если мутант вызвал зависание',
        leftVal: 'Статус TIMED OUT обычно засчитывается как обнаруженный (часто бывает при мутации счётчика цикла).',
        rightLabel: 'Почему важна скорость тестов',
        rightVal: 'Пакет на 150 мс прогоняет 100 мутантов за 4 секунды; пакет на 5 секунд — за 2 минуты.'
      },
      classify: {
        title: '5. Классификация и расчёт Mutation Score',
        badge: 'Efficacy / Score',
        desc: 'Движок раскладывает каждый мутант по корзинам: KILLED (поймали), LIVED (тесты не заметили), TIMED OUT (зависло), NOT COVERED (строка вообще не исполнялась), NOT VIABLE (не скомпилировалось).',
        leftLabel: 'Ключевая метрика',
        leftVal: 'Efficacy = KILLED / (KILLED + LIVED). Показывает реальную силу ассертов на покрытых строках.',
        rightLabel: 'Ловушка метрики',
        rightVal: 'Не путайте высокий score на 20% покрытии с хорошей защитой — смотрите на обе цифры.'
      },
      fix: {
        title: '6. Разбор выживших (Lived): тест, удаление кода или шум',
        badge: 'Действие инженера',
        desc: 'Каждый выживший мутант разбирается за 30 секунд. У него ровно три исхода: дописать недостающий граничный ассерт, удалить мёртвую ветку кода или признать эквивалентным мутантом.',
        leftLabel: 'Синергия с ИИ-агентом',
        leftVal: 'Отдайте агенту вывод LIVED-мутантов — он с высокой точностью допишет именно недостающие граничные кейсы.',
        rightLabel: 'Разумный порог',
        rightVal: '75–85% на критическом бизнес-ядре; попытка выжать 100% порождает борьбу с шумом.'
      }
    };

    const inspectorEl = rootEl.querySelector('#mutationEngineInspector');
    const svgNodes = rootEl.querySelectorAll('#mutationEngineWidget .svg-node');

    function selectMutNode(key) {
      const d = mutNodes[key] || mutNodes.baseline;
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
      n.addEventListener('click', () => selectMutNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMutNode(n.dataset.node);
        }
      });
    });
    selectMutNode('baseline');

    /* 2. Interactive Mutation Budget Calculator */
    const presets = {
      'whole-repo': { count: 400, ms: 2500, workers: 4, kill: 60, perTest: false, filter: false },
      'ai-pr-diff': { count: 60, ms: 400, workers: 4, kill: 35, perTest: true, filter: true },
      'billing-pr': { count: 60, ms: 300, workers: 8, kill: 80, perTest: true, filter: true },
      'nightly-core': { count: 260, ms: 600, workers: 8, kill: 80, perTest: true, filter: true }
    };

    const mutCountInput = rootEl.querySelector('#mutCountInput');
    const testMsInput = rootEl.querySelector('#testMsInput');
    const workersInput = rootEl.querySelector('#workersInput');
    const killPctInput = rootEl.querySelector('#killPctInput');
    const perTestToggle = rootEl.querySelector('#perTestToggle');
    const equivFilterToggle = rootEl.querySelector('#equivFilterToggle');

    const mutCountVal = rootEl.querySelector('#mutCountVal');
    const testMsVal = rootEl.querySelector('#testMsVal');
    const workersVal = rootEl.querySelector('#workersVal');
    const killPctVal = rootEl.querySelector('#killPctVal');

    const mutTimeVal = rootEl.querySelector('#mutTimeVal');
    const mutTimeHint = rootEl.querySelector('#mutTimeHint');
    const livedVal = rootEl.querySelector('#livedVal');
    const livedHint = rootEl.querySelector('#livedHint');
    const cleanScoreVal = rootEl.querySelector('#cleanScoreVal');
    const cleanScoreHint = rootEl.querySelector('#cleanScoreHint');
    const barsEl = rootEl.querySelector('#mutBars');
    const verdictEl = rootEl.querySelector('#mutVerdict');
    const presetBtns = rootEl.querySelectorAll('#mutPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateMutCalc() {
      const count = Number(mutCountInput.value);
      const testMs = Number(testMsInput.value);
      const workers = Number(workersInput.value);
      const killPct = Number(killPctInput.value);
      const perTest = perTestToggle.checked;
      const filterNoise = equivFilterToggle.checked;

      mutCountVal.textContent = `${count} ${pluralRu(count, ['мутант', 'мутанта', 'мутантов'])}`;
      testMsVal.textContent = `${testMs} мс`;
      workersVal.textContent = `${workers} ${pluralRu(workers, ['воркер', 'воркера', 'воркеров'])}`;
      killPctVal.textContent = `${killPct}%`;

      // Per-test + fail-fast reduces average execution time per mutant substantially
      const speedFactor = perTest ? 0.28 : 0.72;
      const noiseFactor = filterNoise ? 0.85 : 1.0;
      const effectiveMutants = Math.max(10, Math.round(count * noiseFactor));
      const totalSec = Math.max(1, (effectiveMutants * (testMs / 1000) * speedFactor) / workers + 2.5);

      const eqShare = filterNoise ? 0.06 : 0.15;
      const eqCount = Math.round(effectiveMutants * eqShare);
      const testableMutants = Math.max(1, effectiveMutants - eqCount);
      const killedCount = Math.min(testableMutants, Math.round(effectiveMutants * (killPct / 100)));
      const realLived = Math.max(0, testableMutants - killedCount);
      const totalLivedShown = realLived + eqCount;
      const cleanScore = clamp(Math.round((killedCount / testableMutants) * 100), 5, 99);

      const timeStr = totalSec < 60 ? `${Math.round(totalSec)} сек` : `${(totalSec / 60).toFixed(1)} мин`;
      mutTimeVal.textContent = timeStr;
      mutTimeHint.textContent =
        totalSec <= 45
          ? 'Укладывается прямо в PR-гейт'
          : totalSec <= 180
          ? 'Комфортно для локального прогона или merge queue'
          : 'Только для ночного пайплайна (слишком долго для PR)';

      livedVal.textContent = `${totalLivedShown}`;
      livedHint.textContent = `Реальных дыр: ${realLived} · шум эквивалентных: ~${eqCount}`;

      cleanScoreVal.textContent = `${cleanScore}%`;
      cleanScoreHint.textContent =
        cleanScore >= 75
          ? 'Сильные ассерты: тесты ловят реальные дефекты'
          : cleanScore >= 50
          ? 'Средний уровень: много пропущенных границ'
          : 'Критически слабые тесты (вероятно, ИИ-тавтологии)';

      const speedScore = clamp(Math.round(100 - Math.max(0, totalSec - 20) * 0.42), 8, 98);
      const signalPurity = clamp(Math.round((realLived / Math.max(1, totalLivedShown)) * 100 + (filterNoise ? 18 : 0)), 25, 96);

      const rows = [
        { label: 'Чистый Mutation Score', val: cleanScore, note: `${cleanScore}%` },
        { label: 'Скорость в CI', val: speedScore, note: timeStr },
        { label: 'Чистота сигнала (без шума)', val: signalPurity, note: `${100 - Math.round(eqShare * 100)}%` }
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
      if (totalSec > 180) {
        verdict = `<strong>Слишком тяжёлый прогон (${timeStr}):</strong> ${effectiveMutants} ${pluralRu(effectiveMutants, ['мутант', 'мутанта', 'мутантов'])} при ${testMs} мс на запуск заблокируют разработку. Сузьте область через <code>--diff</code> на PR, включите <code>perTest</code> и вынесите полный прогон ядра в ночь.`;
      } else if (cleanScore < 50) {
        verdict = `<strong>Обнаружена имитация тестов (${cleanScore}%):</strong> из ${effectiveMutants} ${pluralRu(effectiveMutants, ['мутанта', 'мутантов', 'мутантов'])} ${pluralRu(realLived, ['выжил', 'выжили', 'выжило'])} ${realLived} ${pluralRu(realLived, ['реальный баг', 'реальных бага', 'реальных багов'])}. Это классическая картина сгенерированных ИИ-тестов с ослабленными ассертами — допишите граничные проверки.`;
      } else if (totalSec <= 45 && cleanScore >= 75) {
        verdict = `<strong>Образцовый PR-гейт (${timeStr}, ${cleanScore}%):</strong> быстрая проверка на ${effectiveMutants} ${pluralRu(effectiveMutants, ['мутанте', 'мутантах', 'мутантах'])} с низким шумом (~${eqCount} ${pluralRu(eqCount, ['эквивалентный', 'эквивалентных', 'эквивалентных'])}) и высокой силой тестов.`;
      } else {
        verdict = `<strong>Рабочий контур (${timeStr}, ${cleanScore}%):</strong> осталось ${realLived} ${pluralRu(realLived, ['реальная дыра', 'реальные дыры', 'реальных дыр'])} для точечного усиления ассертов${!perTest ? '; включение perTest/diff заметно ускорит цикл' : ''}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [mutCountInput, testMsInput, workersInput, killPctInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateMutCalc();
      });
    });
    [perTestToggle, equivFilterToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateMutCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        mutCountInput.value = p.count;
        testMsInput.value = p.ms;
        workersInput.value = p.workers;
        killPctInput.value = p.kill;
        perTestToggle.checked = p.perTest;
        equivFilterToggle.checked = p.filter;
        updateMutCalc();
      });
    });
    updateMutCalc();

    /* 3. Scope Tabs */
    const tabBtns = rootEl.querySelectorAll('#mutationScopeTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#mutationScopeTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#mutationTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 scenario questions, answers balanced across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Пакет <code>pricing</code> имеет 96% line coverage, но <code>gremlins</code> показал Mutation Score 38%. О чём говорит этот разрыв?',
        options: [
          'О том, что в Go сломан инструмент сбора покрытия.',
          'О том, что код выполняется во время тестов, но ассерты слишком слабые, тавтологические или не проверяют граничные условия.',
          'О том, что нужно добавить больше комментариев в код.',
          'О том, что все 62% выживших мутантов точно эквивалентные.'
        ],
        answer: 1,
        explanation: 'Высокое покрытие при низком Mutation Score — главный признак «театральных» тестов, которые запускают код, но не проверяют его результат на границах.'
      },
      {
        q: '2. В коде стоит условие <code>if amount &gt;= minOrder</code>. Мутатор <code>CONDITIONALS_BOUNDARY</code> заменил <code>&gt;=</code> на <code>&gt;</code>, и мутант выжил. Какого тест-кейса не хватает?',
        options: [
          'Кейса с точным граничным значением <code>amount == minOrder</code>.',
          'Кейса с пустым контекстом <code>context.Background()</code>.',
          'Кейса с огромным числом <code>amount = 1_000_000</code>.',
          'Снапшот-теста JSON-структуры заказа.'
        ],
        answer: 0,
        explanation: 'Операторы >= и > расходятся ровно в одной точке — при равенстве. Без теста на границе minOrder эта ошибка не ловится.'
      },
      {
        q: '3. Почему в промышленных командах (включая Meta) мутационное тестирование в PR запускают в режиме <code>--diff</code> на бизнес-пакетах, а не на всём репозитории?',
        options: [
          'Потому что <code>gremlins</code> технически не умеет читать больше одного файла.',
          'Потому что мутаторы не работают со строками старше недели.',
          'Потому что прогон всех тысяч мутантов по всему репо занимает часы и тонет в шуме обвязки, а diff-режим даёт быстрый и прицельный сигнал за десятки секунд.',
          'Потому что старый код не может содержать багов.'
        ],
        answer: 2,
        explanation: 'Ограничение области на изменённые строки и критические домены удерживает время прогона в пределах 20–60 секунд и фокусирует внимание на новых рисках.'
      },
      {
        q: '4. Что такое эквивалентный мутант?',
        options: [
          'Мутант, который убивается сразу всеми тестами в пакете.',
          'Синтаксическая ошибка, из-за которой код не компилируется.',
          'Копия теста в другом файле.',
          'Изменение кода, которое не меняет его наблюдаемого поведения ни на каких допустимых входах, поэтому его невозможно убить честным тестом.'
        ],
        answer: 3,
        explanation: 'Эквивалентные мутанты создают неизбежный базовый шум (~5–15%), из-за чего разумная цель Mutation Score — 75–85%, а не 100%.'
      },
      {
        q: '5. Какой параметр <code>Stryker</code> в TypeScript/Vitest сильнее всего ускоряет прогон мутаций без потери точности?',
        options: [
          '<code>coverageAnalysis: "perTest"</code> вместе с <code>incremental: true</code>.',
          'Отключение всех тестов, кроме первого файла.',
          'Увеличение таймаута до 10 минут на каждого мутанта.',
          'Запуск мутаций на каталоге <code>node_modules</code>.'
        ],
        answer: 0,
        explanation: 'Режим perTest запускает для каждого мутанта только те тесты, которые реально задевали эту строку, а incremental кэширует неизменённые участки.'
      },
      {
        q: '6. Вы разбираете выживший мутант: удаление ветки <code>if user.Age &lt; 0 { return ErrInvalid }</code> не уронило ни одного теста. Выяснилось, что <code>Age</code> имеет беззнаковый тип или всегда валидируется конструктором выше. Какое лучшее действие?',
        options: [
          'Оставить мёртвую ветку и отключить <code>gremlins</code> в CI.',
          'Повысить порог покрытия до 100%.',
          'Убрать недостижимую дублирующую проверку (или зафиксировать инвариант типом), вместо того чтобы писать искусственный тест на невозможный вход.',
          'Добавить <code>time.Sleep</code> в тест, чтобы мутант упал по таймауту.'
        ],
        answer: 2,
        explanation: 'Выживший мутант часто подсвечивает мёртвый код. Удаление недостижимой ветки делает систему чище и надёжнее искусственных тестов.'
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
