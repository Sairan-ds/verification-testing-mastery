window.QA_LESSONS['36-quality-metrics-without-gaming'] = {
  lead: 'Как только руководство ставит KPI «90% line coverage», кодинг-агенты за полдня набивают 93% пустыми тестами с моками, а число инцидентов в продакшене остаётся прежним. Разбираем закон Гудхарта и четыре честные метрики (CFR, Escape Rate, Flake Rate, CI p90), которые невозможно обмануть без реального улучшения качества.',
  html: `
    <section class="lesson-section">
      <h2 id="goodhart-law-ai">Закон Гудхарта в эпоху ИИ: как KPI на coverage убивает качество</h2>
      <p>Экономист Чарльз Гудхарт сформулировал правило ещё в 1975 году: <em>«Когда мера становится целью, она перестаёт быть хорошей мерой»</em>. В разработке с ИИ-агентами этот закон срабатывает с пугающей скоростью. Раньше накрутить 90% покрытия строками руками требовало двух дней скучной работы, поэтому инженеры хотя бы неохотно проверяли реальные ветки. Сегодня достаточно одной фразы в промпте: <code>добей coverage пакета billing до 90%</code> — и через 40 секунд в PR появляются 25 тестов, которые дёргают функции с моками, проверяют <code>err == nil</code> и вообще не проверяют итоговое состояние базы.</p>
      <p>Хуже того: жёсткий порог coverage наказывает за полезную работу. Удалили мёртвый код с тремя старыми тестами — процент упал. Переписали 10 хрупких unit-тестов на 2 честных интеграционных теста с реальным PostgreSQL — инструмент покрытия иногда даже не засчитывает строки внутри SQL и триггеров. Команда начинает оптимизировать цифру в бейджике вместо надёжности продакшена.</p>
      <p>Инженеру «под ключ» и тимлиду нужны метрики, которые смотрят на <strong>исход для пользователя и скорость обратной связи</strong>, а не на объём выполненного тестового кода.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Правильная роль Line Coverage</div>
        <p>Coverage полезен только как <strong>диагностический фонарик при ревью diff</strong> («почему эта ветка возврата денег в PR вообще ни разу не выполнилась?»), а не как жёсткий KPI команды. Google в своей внутренней практике считает 60% покрытия приемлемым, 75% достойным, 90% образцовым — и при этом прямо запрещает требовать фиксированный процент на весь репозиторий.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="honest-signal-loop">Контур честных метрик качества: от коммита до продакшена</h2>
      <p>Хорошие метрики работают в связке. Нельзя смотреть только на скорость релизов без процента откатов, и нельзя требовать ноль откатов ценой релизов раз в квартал. Кликните по каждому этапу контура, чтобы увидеть, какой честный сигнал снимается на нём и как его невозможно подделать.</p>

      <div class="widget-card" id="metricsLoopWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Шесть точек измерения честного качества доставки</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть формулу, ориентир и защиту от накрутки</div>
          </div>
          <span class="badge badge-cobalt">DORA + Quality Signals</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 248" role="img" aria-label="Шесть точек съёма честных метрик качества от коммита и CI до продакшена и восстановления">
              <defs>
                <marker id="qa36Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="220" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ВНУТРИ КОНВЕЙЕРА (СКОРОСТЬ И СИГНАЛ)</text>

              <rect x="396" y="14" width="370" height="220" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПРОДАКШЕН (РЕАЛЬНОЕ КАЧЕСТВО)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa36Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="146" marker-end="url(#qa36Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="84" marker-end="url(#qa36Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa36Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="146" marker-end="url(#qa36Arrow)" />
              </g>

              <g class="svg-node active" data-node="diffcov" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Diff Signal</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">фонарик, не KPI</text>
              </g>

              <g class="svg-node" data-node="cip90" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. CI Feedback p90</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">цель: &lt; 8–10 мин</text>
              </g>

              <g class="svg-node" data-node="flake" tabindex="0">
                <rect x="28" y="148" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Flake Rate и карантин тестов</text>
                <text class="node-sub" x="196" y="195" text-anchor="middle">цель: &lt; 1% нестабильных прогонов PR</text>
              </g>

              <g class="svg-node" data-node="cfr" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Change Failure Rate</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">DORA · цель: &lt; 5–10%</text>
              </g>

              <g class="svg-node" data-node="escape" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Bug Escape Rate</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">баги прода / все баги</text>
              </g>

              <g class="svg-node" data-node="mttr" tabindex="0">
                <rect x="414" y="148" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. MTTR и время отката (Failed Deployment Recovery)</text>
                <text class="node-sub" x="583" y="195" text-anchor="middle">цель: &lt; 15–60 мин до возврата SLO</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="metricsLoopInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="four-core-metrics">Четыре метрики, которые нельзя подделать агентом</h2>
      <p>В исследованиях DORA (<em>Accelerate</em>, Forsgren / Humble / Kim) доказана прямая связь: сильные команды не выбирают между «быстро» и «надёжно» — скорость маленьких релизов и низкий процент сбоев растут вместе. Чтобы видеть реальную картину в команде без отдельного QA-отдела, достаточно четырёх метрик:</p>
      <ol>
        <li><strong>Change Failure Rate (CFR):</strong> доля выкаток в продакшен, которые вызвали деградацию SLO, срочный откат, отключение фича-флага или внеплановый хотфикс. Формула: <code>failed_deploys / total_deploys × 100%</code>.</li>
        <li><strong>Bug Escape Rate (BER):</strong> доля реальных продуктовых дефектов, найденных уже после релиза (пользователями, поддержкой или мониторингом), от всех найденных дефектов. Формула: <code>prod_bugs / (pre_prod_bugs + prod_bugs) × 100%</code>. Показывает, ловит ли ваш контур верификации баги до прода или работает вхолостую.</li>
        <li><strong>CI Flake Rate:</strong> процент прогонов PR, где один и тот же коммит сначала упал, а после повторного запуска (rerun без изменений кода) позеленел. Если Flake Rate выше 5%, команда начинает жать Rerun автоматически и пропускает настоящие падения.</li>
        <li><strong>CI Feedback Time (p90):</strong> 90-й перцентиль времени от push до вердикта PR-гейта. Именно p90, а не среднее: среднее скрывает тяжёлые «хвосты», из-за которых каждый пятый PR висит по 25 минут.</li>
      </ol>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Метрика</th>
              <th>Элитный уровень</th>
              <th>Рабочая норма</th>
              <th>Красный флаг</th>
              <th>Что чинить первым</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Change Failure Rate (CFR)</strong></td>
              <td class="mono">0–5%</td>
              <td class="mono">5–12%</td>
              <td class="mono">&gt; 15%</td>
              <td>Реальные integration-тесты БД/контрактов, канарейка, чек-лист DoD.</td>
            </tr>
            <tr>
              <td><strong>Bug Escape Rate (P1/P2)</strong></td>
              <td class="mono">&lt; 5%</td>
              <td class="mono">5–15%</td>
              <td class="mono">&gt; 20%</td>
              <td>Независимый аудит ИИ-кода, 5-минутный exploratory, регрессионная петля.</td>
            </tr>
            <tr>
              <td><strong>CI Flake Rate</strong></td>
              <td class="mono">&lt; 1%</td>
              <td class="mono">1–3%</td>
              <td class="mono">&gt; 5%</td>
              <td>Автокарантин флейков, изоляция данных, запрет <code>time.Sleep</code>.</td>
            </tr>
            <tr>
              <td><strong>CI Feedback Time (p90)</strong></td>
              <td class="mono">&lt; 7 мин</td>
              <td class="mono">7–12 мин</td>
              <td class="mono">&gt; 18 мин</td>
              <td>Кэш Go/Docker/Playwright, шардирование E2E, вынос тяжёлого в Nightly.</td>
            </tr>
            <tr>
              <td><strong>MTTR (восстановление)</strong></td>
              <td class="mono">&lt; 15 мин</td>
              <td class="mono">&lt; 1 час</td>
              <td class="mono">&gt; 4 часа</td>
              <td>Фича-флаги, обратимые миграции Expand-Contract, алерты по SLO.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="metrics-simulator">Лаборатория: симулятор здоровья доставки и DORA-сигналов</h2>
      <p>Выберите готовый профиль команды или настройте пять показателей вручную. Симулятор покажет итоговый DORA-уровень, «эффективную скорость доставки» (сколько релизов реально доезжают без переделок), индекс доверия к CI и главный рычаг улучшения.</p>

      <div class="widget-card" id="metricsCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор «Скорость × Надёжность × Доверие к CI»</div>
            <div class="widget-subtitle">Как CFR, Escape Rate, флейки и принудительный KPI на coverage влияют на реальный выпуск продукта</div>
          </div>
          <span class="badge badge-accent">DORA &amp; Quality Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="metricsPresets">
            <button type="button" class="preset-btn active" data-preset="coverage-theater">Театр 92% coverage</button>
            <button type="button" class="preset-btn" data-preset="move-fast-break">«Релизим быстро, чиним в проде»</button>
            <button type="button" class="preset-btn" data-preset="steady-high">Крепкая Senior-команда</button>
            <button type="button" class="preset-btn" data-preset="elite-solo">Элитный контур без QA</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Деплоев в продакшен в неделю</span>
                <span class="calc-field-val" id="deployWeekVal">6</span>
              </span>
              <input type="range" id="deployWeekInput" min="1" max="30" step="1" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Change Failure Rate (доля провальных релизов)</span>
                <span class="calc-field-val" id="cfrVal">22%</span>
              </span>
              <input type="range" id="cfrInput" min="0" max="40" step="2" value="22" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Bug Escape Rate (баги, дошедшие до прода)</span>
                <span class="calc-field-val" id="escapeVal">28%</span>
              </span>
              <input type="range" id="escapeInput" min="0" max="50" step="2" value="28" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>CI Flake Rate (% прогонов с ложным падением)</span>
                <span class="calc-field-val" id="flakeVal">14%</span>
              </span>
              <input type="range" id="flakeInput" min="0" max="35" step="1" value="14" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Время ответа PR-гейта CI (p90, минуты)</span>
                <span class="calc-field-val" id="ciP90Val">24 мин</span>
              </span>
              <input type="range" id="ciP90Input" min="2" max="45" step="1" value="24" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="covKpiToggle" checked />
              <span>Жёсткий блокирующий KPI «line coverage &gt;= 90%» на весь репо</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="quarantineToggle" />
              <span>Автокарантин флейков + регрессионный тест на каждый прод-баг</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Профиль DORA</div>
              <div class="metric-value" id="doraTierVal">Low</div>
              <div class="metric-hint" id="doraTierHint">Высокий риск инцидентов</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Чистые релизы в неделю</div>
              <div class="metric-value" id="cleanDeploysVal">4.7</div>
              <div class="metric-hint" id="cleanDeploysHint">Без откатов и хотфиксов</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Индекс доверия к CI</div>
              <div class="metric-value" id="trustIndexVal">34/100</div>
              <div class="metric-hint" id="trustIndexHint">Команда жмёт Rerun вслепую</div>
            </div>
          </div>

          <div class="bar-rows" id="metricsBars"></div>
          <div class="calc-verdict" id="metricsVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="gaming-scenarios">Как команды и агенты «взламывают» неудачные KPI</h2>
      <p>Любая метрика без парного противовеса порождает предсказуемый перекос. Переключите вкладки, чтобы увидеть четыре классических сценария гейминга и противовес, который возвращает систему в равновесие.</p>

      <div class="widget-card" id="gamingTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре ловушки метрик качества и их противовесы</div>
            <div class="widget-subtitle">Что ввели → как это обошли → чем заменить</div>
          </div>
          <span class="badge badge-violet">Anti-Gaming Guide</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="cov">KPI: 90% Coverage</button>
            <button type="button" class="tab-btn" data-tab="bugs">KPI: Число багов</button>
            <button type="button" class="tab-btn" data-tab="zerocfr">KPI: 0% откатов</button>
            <button type="button" class="tab-btn" data-tab="velocity">KPI: Скорость PR</button>
          </div>

          <div class="tab-panel active" data-panel="cov">
            <p><strong>Как обходят:</strong> просят ИИ-агента покрыть геттеры, конструкторы и моки без реальных ассертов, либо вешают директивы <code>// ignore coverage</code> на сложный код обработки ошибок.</p>
            <p><strong>Побочный эффект:</strong> CI замедляется от сотни бесполезных тестов, рефакторинг становится болезненным, а Bug Escape Rate вообще не снижается.</p>
            <p><strong>Противовес:</strong> убрать глобальный порог coverage, оставить подсветку непокрытых строк в PR-диффе для человека и мерить Escape Rate + выборочный Mutation Score на критическом ядре.</p>
          </div>

          <div class="tab-panel" data-panel="bugs">
            <p><strong>Как обходят:</strong> если оценивать работу по количеству найденных или закрытых багов, один дефект дробят на пять мелких тикетов, либо не заводят реальные прод-баги, а чинят их «тихими хотфиксами» в обход трекера, чтобы не портить отчёт.</p>
            <p><strong>Побочный эффект:</strong> искажённая статистика скрывает хронически больной сервис, и регрессионные тесты не пишутся.</p>
            <p><strong>Противовес:</strong> считать Escape Rate только по серьёзным дефектам (P1/P2 с влиянием на пользователя) и никогда не привязывать премии к числу тикетов.</p>
          </div>

          <div class="tab-panel" data-panel="zerocfr">
            <p><strong>Как обходят:</strong> если за каждый откат в проде инженера ругают на общем разборе, команда перестаёт выкатывать маленькие изменения каждый день и копит «большие релизы» раз в месяц с тремя днями ручных проверок.</p>
            <p><strong>Побочный эффект:</strong> когда такой мега-релиз всё же падает, MTTR растягивается на часы, а откат невозможен из-за десятка связанных миграций.</p>
            <p><strong>Противовес:</strong> всегда мерить CFR <strong>в паре</strong> с Deployment Frequency и MTTR. Десять маленьких релизов с одним быстрым откатом за 5 минут намного здоровее одного гигантского релиза в месяц.</p>
          </div>

          <div class="tab-panel" data-panel="velocity">
            <p><strong>Как обходят:</strong> при давлении на «число закрытых сторипоинтов в спринте» разработчики отключают медленные тесты, пропускают 5-минутный exploratory и перекладывают разбор последствий на дежурного.</p>
            <p><strong>Побочный эффект:</strong> через два спринта 60% времени команды уходит на тушение пожаров и хотфиксы.</p>
            <p><strong>Противовес:</strong> учитывать в отчёте долю времени на незапланированные багфиксы и откаты (Rework Rate) рядом со скоростью доставки.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dashboard-and-review">Как собрать честный дашборд за один день без лишней бюрократии</h2>
      <p>Не нужно покупать дорогие корпоративные платформы аналитики, чтобы видеть эти четыре сигнала. Все исходные данные уже лежат в GitHub/GitLab API, трекере задач и системе деплоя. Достаточно одного простого SQL-запроса или Grafana-панели, которая обновляется раз в сутки:</p>

      <pre><code>-- Сводка за скользящие 28 дней по событиям деплоя, CI и инцидентов
WITH ci_runs AS (
  SELECT
    pr_number,
    commit_sha,
    percentile_cont(0.90) WITHIN GROUP (ORDER BY duration_sec / 60.0) AS ci_p90_min,
    BOOL_OR(status = 'failed') AND BOOL_OR(status = 'success') AS had_flake
  FROM ci_pipeline_runs
  WHERE created_at &gt;= NOW() - INTERVAL '28 days'
  GROUP BY pr_number, commit_sha
),
deploys AS (
  SELECT
    COUNT(*) AS total_deploys,
    COUNT(*) FILTER (WHERE caused_incident OR rolled_back) AS failed_deploys,
    AVG(recovery_minutes) FILTER (WHERE caused_incident OR rolled_back) AS mttr_min
  FROM production_deployments
  WHERE deployed_at &gt;= NOW() - INTERVAL '28 days'
)
SELECT
  d.total_deploys,
  ROUND(100.0 * d.failed_deploys / NULLIF(d.total_deploys, 0), 1) AS cfr_pct,
  ROUND(d.mttr_min, 1) AS avg_mttr_min,
  ROUND(100.0 * COUNT(*) FILTER (WHERE c.had_flake) / NULLIF(COUNT(*), 0), 1) AS flake_rate_pct,
  ROUND(AVG(c.ci_p90_min)::numeric, 1) AS ci_p90_min
FROM deploys d
CROSS JOIN ci_runs c
GROUP BY d.total_deploys, d.failed_deploys, d.mttr_min;</code></pre>

      <p>Чтобы Bug Escape Rate не приходилось собирать вручную по чатам, заведите в трекере задач (Jira / Linear / GitHub Issues) две простые метки на багах: <code>found:pre-prod</code> (поймано до выкатки) и <code>found:prod</code> (пришло от клиентов, поддержки или алертов), плюс обязательное поле <code>escape-cause</code> с коротким списком причин: <code>spec-gap</code>, <code>mocked-db</code>, <code>race-condition</code>, <code>contract-break</code>, <code>ui-state</code>. Через месяц вы точно увидите, какой слой верификации пропускает больше всего дефектов, и вложите усилия именно туда, а не в случайное дописывание unit-тестов.</p>
      <p>Главное правило культуры вокруг такого дашборда: <strong>метрики принадлежат команде, а не используются для рейтинга отдельных разработчиков</strong>. Раз в неделю на 10-минутной инженерной синхронизации команда смотрит на четыре графика и отвечает ровно на один вопрос: «какой один системный источник шума или просочившихся багов мы закроем в этом спринте?» — например, починим самый флейкающий Playwright-тест, ускорим кэш Go или добавим контрактную проверку на сервис биллинга.</p>
      <p>Для оповещений о деградации самого конвейера полезно повесить два автоматических алерта в рабочий канал: рост <code>ci_p90_min &gt; 12</code> в течение трёх дней подряд и всплеск <code>flake_rate_pct &gt; 3%</code>. Так конвейер не успевает тихо деградировать до 30 минут, и доверие к красному статусу остаётся высоким круглый год.</p>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Оцените, какие решения действительно улучшают сигнал качества, а какие создают театр метрик.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: снимите честный срез за последние 30 дней</div>
        <p>Откройте историю релизов и багов вашего сервиса за последний месяц. Посчитайте вручную четыре числа: сколько было деплоев в прод, сколько из них потребовали отката или хотфикса (<strong>CFR</strong>), сколько P1/P2 багов нашли уже после релиза (<strong>Escape</strong>) и сколько минут в p90 занимает PR-пайплайн. Запишите цифры в заметки и выделите ровно одно самое слабое звено.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Nicole Forsgren, Jez Humble, Gene Kim — «Accelerate: The Science of Lean Software and DevOps» (IT Revolution, 2018)</strong> — научная база DORA-метрик и доказательство того, что скорость и стабильность усиливают друг друга.</li>
        <li><strong>Google Testing Blog — «Code Coverage Best Practices» (Marko Ivanković et al.)</strong> — реальная политика Google: почему глобальные цели coverage вредят, а diff-coverage помогает ревью.</li>
        <li><strong>DORA State of DevOps Reports (2023–2025)</strong> — актуальные ориентиры по Change Failure Rate, Failed Deployment Recovery Time и влиянию ИИ-инструментов на размер батча.</li>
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

    /* 1. Interactive Metrics Loop Diagram */
    const metricNodes = {
      diffcov: {
        title: '1. Diff Coverage (подсветка в PR, не KPI)',
        badge: 'Инструмент ревьюера',
        desc: 'Подсветка непокрытых строк прямо в диффе PR помогает за 10 секунд заметить, что критическая ветка обработки ошибки или проверки прав ни разу не выполнялась тестами.',
        leftLabel: 'Как применять',
        leftVal: 'Показывать аннотацией в PR без жёсткого блока на 90%; спрашивать о непокрытых ветках с высоким риском.',
        rightLabel: 'Чего не делать',
        rightVal: 'Не превращать в обязательный KPI — иначе ИИ-агенты моментально забьют репо бессмысленными тестами на моках.'
      },
      cip90: {
        title: '2. CI Feedback Time (p90)',
        badge: 'Цель: < 8–10 мин',
        desc: '90-й перцентиль времени от push до завершения всех обязательных проверок PR. Среднее время часто обманывает, скрывая затяжные хвосты и очереди раннеров.',
        leftLabel: 'Почему это метрика качества',
        leftVal: 'Медленный CI вынуждает копить гигантские PR, которые труднее ревьюить и опаснее выкатывать.',
        rightLabel: 'Триггер действия',
        rightVal: 'Если p90 вырос выше 12 минут, команда выделяет задачу на профилирование кэшей и шардов до добавления новых тестов.'
      },
      flake: {
        title: '3. CI Flake Rate и карантин',
        badge: 'Цель: < 1% на прогон',
        desc: 'Доля коммитов, у которых один и тот же SHA сначала упал в CI, а на повторном запуске позеленел. Это главный индикатор доверия инженеров к красному сигналу.',
        leftLabel: 'Как измерять автоматически',
        leftVal: 'Фиксировать пары (failed → passed) на одном commit_sha в базе событий CI и вести топ-5 самых шумных тестов.',
        rightLabel: 'Политика лечения',
        rightVal: 'Флейкающий тест уходит в карантин за 1 день со сроком починки или удаления за 7 дней — иначе сигнал CI обесценивается.'
      },
      cfr: {
        title: '4. Change Failure Rate (CFR)',
        badge: 'DORA · Цель: < 5–10%',
        desc: 'Процент продакшен-выкаток, приведших к деградации сервиса, срочному откату, выключению фича-флага или внеплановому хотфиксу.',
        leftLabel: 'Почему нельзя накрутить агентом',
        leftVal: 'Агент может нарисовать 99% coverage, но не способен спрятать реальные 500-е ошибки и откаты в продакшене.',
        rightLabel: 'Парный противовес',
        rightVal: 'Всегда читается вместе с частотой деплоев (Deployment Frequency), чтобы команда не «чинила» CFR заморозкой релизов.'
      },
      escape: {
        title: '5. Bug Escape Rate (P1/P2)',
        badge: 'Цель: < 5–10%',
        desc: 'Доля серьёзных дефектов, которые нашли клиенты, поддержка или прод-алерты, а не тесты и ревью до релиза. Показывает реальную проницаемость вашего контура.',
        leftLabel: 'Как замыкать петлю',
        leftVal: 'Каждый просочившийся баг получает тег причины (пробел в спеке, мок БД, гонка, контракт) и регрессионный тест.',
        rightLabel: 'Важная оговорка',
        rightVal: 'Не используйте для наказания автора — иначе прод-баги начнут прятать под видом «небольших доработок».'
      },
      mttr: {
        title: '6. MTTR (Failed Deployment Recovery Time)',
        badge: 'Цель: < 15–60 мин',
        desc: 'Среднее время от появления деградации после релиза до возврата сервиса в норму (откат бинарника, переключение фича-флага или фикс).',
        leftLabel: 'Что ускоряет MTTR',
        leftVal: 'Фича-флаги, обратимые миграции Expand-Contract, автоматический откат канарейки и понятные алерты по SLO.',
        rightLabel: 'Почему важно без QA',
        rightVal: 'Даже лучший контур пропустит 1–3% редких багов — быстрое восстановление превращает аварию в мелкую царапину.'
      }
    };

    const inspectorEl = rootEl.querySelector('#metricsLoopInspector');
    const svgNodes = rootEl.querySelectorAll('#metricsLoopWidget .svg-node');

    function selectMetricNode(key) {
      const d = metricNodes[key] || metricNodes.diffcov;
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
      n.addEventListener('click', () => selectMetricNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMetricNode(n.dataset.node);
        }
      });
    });
    selectMetricNode('diffcov');

    /* 2. Interactive DORA & Quality Signal Simulator */
    const presets = {
      'coverage-theater': { deployWeek: 6, cfr: 22, escape: 28, flake: 14, ciP90: 24, covKpi: true, quarantine: false },
      'move-fast-break': { deployWeek: 20, cfr: 28, escape: 34, flake: 9, ciP90: 8, covKpi: false, quarantine: false },
      'steady-high': { deployWeek: 10, cfr: 8, escape: 10, flake: 2, ciP90: 9, covKpi: false, quarantine: true },
      'elite-solo': { deployWeek: 18, cfr: 4, escape: 4, flake: 1, ciP90: 6, covKpi: false, quarantine: true }
    };

    const deployWeekInput = rootEl.querySelector('#deployWeekInput');
    const cfrInput = rootEl.querySelector('#cfrInput');
    const escapeInput = rootEl.querySelector('#escapeInput');
    const flakeInput = rootEl.querySelector('#flakeInput');
    const ciP90Input = rootEl.querySelector('#ciP90Input');
    const covKpiToggle = rootEl.querySelector('#covKpiToggle');
    const quarantineToggle = rootEl.querySelector('#quarantineToggle');

    const deployWeekVal = rootEl.querySelector('#deployWeekVal');
    const cfrVal = rootEl.querySelector('#cfrVal');
    const escapeVal = rootEl.querySelector('#escapeVal');
    const flakeVal = rootEl.querySelector('#flakeVal');
    const ciP90Val = rootEl.querySelector('#ciP90Val');

    const doraTierVal = rootEl.querySelector('#doraTierVal');
    const doraTierHint = rootEl.querySelector('#doraTierHint');
    const cleanDeploysVal = rootEl.querySelector('#cleanDeploysVal');
    const cleanDeploysHint = rootEl.querySelector('#cleanDeploysHint');
    const trustIndexVal = rootEl.querySelector('#trustIndexVal');
    const trustIndexHint = rootEl.querySelector('#trustIndexHint');
    const barsEl = rootEl.querySelector('#metricsBars');
    const verdictEl = rootEl.querySelector('#metricsVerdict');
    const presetBtns = rootEl.querySelectorAll('#metricsPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateMetricsCalc() {
      const deploys = Number(deployWeekInput.value);
      const cfr = Number(cfrInput.value);
      const escape = Number(escapeInput.value);
      const flake = Number(flakeInput.value);
      const ciP90 = Number(ciP90Input.value);
      const hasCovKpi = covKpiToggle.checked;
      const hasQuarantine = quarantineToggle.checked;

      deployWeekVal.textContent = `${deploys} ${pluralRu(deploys, ['деплой', 'деплоя', 'деплоев'])}`;
      cfrVal.textContent = `${cfr}%`;
      escapeVal.textContent = `${escape}%`;
      flakeVal.textContent = `${flake}%`;
      ciP90Val.textContent = `${ciP90} мин`;

      const cleanDeploys = deploys * (1 - cfr / 100);
      const failedCount = deploys - cleanDeploys;

      const stabilityScore = clamp(Math.round(100 - cfr * 2.2 - escape * 1.1 + (hasQuarantine ? 6 : 0)), 8, 99);
      const ciTrust = clamp(Math.round(100 - flake * 3.4 - Math.max(0, ciP90 - 8) * 1.3 - (hasCovKpi ? 12 : 0) + (hasQuarantine ? 8 : 0)), 6, 99);
      const speedScore = clamp(Math.round(45 + Math.min(45, deploys * 2.4) - Math.max(0, ciP90 - 8) * 1.4), 10, 99);
      const overall = Math.round(stabilityScore * 0.45 + ciTrust * 0.3 + speedScore * 0.25);

      let tier = 'Low';
      let tierHint = 'Высокий риск пожаров и переделок';
      if (deploys >= 12 && cfr <= 6 && escape <= 8 && flake <= 2 && ciP90 <= 10) {
        tier = 'Elite';
        tierHint = 'Быстрые и чистые релизы без QA-узкого горла';
      } else if (deploys >= 6 && cfr <= 12 && escape <= 16 && ciP90 <= 14) {
        tier = 'High';
        tierHint = 'Устойчивый инженерный ритм';
      } else if (cfr <= 20 && escape <= 24) {
        tier = 'Medium';
        tierHint = 'Есть заметные утечки качества или тормоза';
      }

      doraTierVal.textContent = tier;
      doraTierHint.textContent = tierHint;

      cleanDeploysVal.textContent = `${cleanDeploys.toFixed(1)}/нед`;
      cleanDeploysHint.textContent = `~${failedCount.toFixed(1)} с откатом или хотфиксом`;

      trustIndexVal.textContent = `${ciTrust}/100`;
      trustIndexHint.textContent =
        ciTrust >= 75
          ? 'Красному сигналу верят сразу'
          : ciTrust >= 48
          ? 'Частые сомнения и ручные перезапуски'
          : 'Доверие к CI подорвано';

      const rows = [
        { label: 'Надёжность прода (CFR/BER)', val: stabilityScore, note: `${stabilityScore}/100` },
        { label: 'Доверие к сигналу CI', val: ciTrust, note: `${ciTrust}/100` },
        { label: 'Темп обратной связи', val: speedScore, note: `CI ${ciP90} мин` },
        { label: 'Общее здоровье контура', val: overall, note: tier }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 72 ? 'bar-fill-ok' : r.val >= 46 ? 'bar-fill-warn' : 'bar-fill-bad';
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
      if (hasCovKpi && (cfr >= 14 || escape >= 18)) {
        verdict = `<strong>Классический закон Гудхарта:</strong> жёсткий KPI на 90% coverage создаёт видимость порядка, но при CFR ${cfr}% и Escape Rate ${escape}% продакшен всё равно горит. Снимите глобальный KPI покрытия и переключите фокус на CFR, флейки и реальные интеграционные тесты.`;
      } else if (flake >= 8) {
        verdict = `<strong>Шумный CI разрушает дисциплину:</strong> при Flake Rate ${flake}% инженеры привыкают игнорировать красные сборки. Первым делом включите карантин нестабильных тестов и изолируйте тестовые данные.`;
      } else if (tier === 'Elite' || tier === 'High') {
        verdict = `<strong>Здоровая система доставки (${tier}):</strong> ${cleanDeploys.toFixed(1)} чистых выкаток в неделю при CFR ${cfr}% и доверии к CI ${ciTrust}/100. Команда может уверенно держать высокий темп без ручного QA-барьера.`;
      } else {
        verdict = `<strong>Есть конкретный рычаг роста:</strong> ${cfr > 14 ? 'высокий CFR — усильте интеграционные тесты БД/контрактов и канарейку' : ciP90 > 14 ? 'длинный CI — оптимизируйте кэши и шардирование' : 'высокий Escape Rate — внедрите независимый аудит ИИ-кода и 5-минутный exploratory'}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [deployWeekInput, cfrInput, escapeInput, flakeInput, ciP90Input].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateMetricsCalc();
      });
    });
    [covKpiToggle, quarantineToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateMetricsCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        deployWeekInput.value = p.deployWeek;
        cfrInput.value = p.cfr;
        escapeInput.value = p.escape;
        flakeInput.value = p.flake;
        ciP90Input.value = p.ciP90;
        covKpiToggle.checked = p.covKpi;
        quarantineToggle.checked = p.quarantine;
        updateMetricsCalc();
      });
    });
    updateMetricsCalc();

    /* 3. Tabs (Anti-Gaming Guide) */
    const tabBtns = rootEl.querySelectorAll('#gamingTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#gamingTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Quiz (6 questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Компания ввела жёсткий квартальный KPI «покрытие каждого сервиса не ниже 90%». Через две недели покрытие выросло с 68% до 92%, но Change Failure Rate не изменился. Почему это произошло?',
        options: [
          'Потому что Go не умеет правильно считать покрытие файлов.',
          'Потому что 92% слишком мало — нужно поднять порог до 99%.',
          'Потому что метрику нужно считать только по фронтенду.',
          'Сработал закон Гудхарта: инженеры и ИИ-агенты быстро закрыли цифру дешёвыми тестами на моках и слабыми ассертами, не трогая реальные риски БД, гонок и контрактов.'
        ],
        answer: 3,
        explanation: 'Когда coverage становится целью, его накручивают пустыми тестами с минимальной защитой от регрессий. Качество прода измеряют через CFR и Escape Rate.'
      },
      {
        q: '2. За последние 4 недели команда сделала 20 выкаток в продакшен. Одна выкатка потребовала срочного отката, ещё одна — отключения фича-флага из-за роста 500-х ошибок. Чему равен Change Failure Rate (CFR)?',
        options: [
          '5%, потому что отключение фича-флага не считается сбоем.',
          '10% (2 неудачные выкатки из 20), так как обе потребовали экстренного смягчения деградации в проде.',
          '20%, потому что нужно учитывать все PR за месяц.',
          '0%, потому что сервис восстановили за 10 минут.'
        ],
        answer: 1,
        explanation: 'CFR включает любую выкатку, вызвавшую инцидент, откат, хотфикс или экстренное выключение флага. Быстрое восстановление отражается в хорошем MTTR, но не обнуляет сам факт сбоя.'
      },
      {
        q: '3. Почему в дашборде качества обязательно смотреть на CI Feedback Time по 90-му перцентилю (p90), а не по среднему арифметическому?',
        options: [
          'Среднее сглаживает длинные хвосты очередей и тяжёлых шардов, скрывая, что каждый пятый-десятый PR ждёт ответа в 2–3 раза дольше нормы.',
          'Потому что SQL не умеет вычислять функцию <code>AVG()</code>.',
          'Потому что p90 всегда меньше среднего и красивее выглядит в отчёте.',
          'Потому что среднее не учитывает тесты на Go.'
        ],
        answer: 0,
        explanation: 'Именно длинные хвосты (p90/p95) формируют реальное раздражение команды и провоцируют обход CI-проверок.'
      },
      {
        q: '4. Руководитель привязал бонус инженеров к правилу «0% провальных релизов в квартал». Какой вредный побочный эффект возникнет почти неизбежно?',
        options: [
          'Инженеры начнут деплоить в 10 раз чаще.',
          'Flake Rate упадёт до нуля сам по себе.',
          'Команда начнёт копить огромные редкие релизы и прятать мелкие сбои под видом плановых доработок, резко ухудшая Lead Time и MTTR.',
          'Отпадёт необходимость в мониторинге продакшена.'
        ],
        answer: 2,
        explanation: 'Наказание за CFR без учёта частоты релизов и MTTR убивает частые маленькие выкатки и подталкивает людей скрывать инциденты.'
      },
      {
        q: '5. Как автоматически и честно измерить Flake Rate в GitHub Actions / GitLab CI без ручных табличек?',
        options: [
          'Спрашивать в чате раз в месяц, кто видел флейки.',
          'Искать коммиты (<code>commit_sha</code>), на которых одна и та же джоба сначала упала, а при повторном прогоне без изменения кода прошла зелёной.',
          'Считать любые падения CI флейками.',
          'Измерять размер лога Playwright в килобайтах.'
        ],
        answer: 1,
        explanation: 'Смена статуса failed → passed на неизменном commit_sha — точный, объективный и легко автоматизируемый сигнал нестабильного теста.'
      },
      {
        q: '6. Какой правильный способ использовать данные о Line Coverage в современной команде с кодинг-агентами?',
        options: [
          'Как подсказку на PR-диффе (какие новые рискованные ветки вообще не выполнялись тестами), без глобального блокирующего KPI и рейтингов разработчиков.',
          'Как главную метрику на годовом перформанс-ревью каждого инженера.',
          'Как замену нагрузочному и контрактному тестированию.',
          'Как повод полностью удалить все интеграционные тесты.'
        ],
        answer: 0,
        explanation: 'Подсветка непокрытых строк в diff помогает ревьюеру и автору заметить забытую ветку ошибки, не провоцируя бессмысленную накрутку.'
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
