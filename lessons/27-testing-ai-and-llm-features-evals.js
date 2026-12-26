window.QA_LESSONS['27-testing-ai-and-llm-features-evals'] = {
  lead: 'Когда в продукте появляется LLM-ассистент или корпоративный RAG-поиск, проверка «попробовал три вопроса в чате — вроде отвечает нормально» заканчивается тихой деградацией и утечкой чужих документов. Собираем трёхуровневый Eval-контур: детерминированные гейты схем и ACL, золотой датасет на 50–200 кейсов и калиброванного LLM-судью.',
  html: `
    <section class="lesson-section">
      <h2 id="why-assert-equal-fails">Почему обычный <code>assert.Equal</code> бесполезен на AI-фичах</h2>
      <p>У детерминированной Go-функции на один вход есть один правильный выход. У LLM-ассистента, который отвечает клиенту по базе знаний или вызывает инструменты, на один и тот же запрос существует десяток корректных формулировок — и сотня тонких способов ошибиться: выдумать пункт тарифа, забыть вызвать инструмент проверки остатка, проигнорировать ограничение прав или сломать JSON-схему.</p>
      <p>Из-за этого команды часто впадают в одну из двух крайностей: либо вообще не пишут автопроверок и гоняют «vibe check» на трёх примерах после правки промпта, либо пытаются сравнивать текст ответа по подстрокам и получают хрупкий набор, падающий на каждом обновлении модели. Рабочий стандарт 2025–2026 годов — <strong>многоуровневые Evals</strong>, где жёсткие контракты проверяются детерминированным кодом, поиск (retrieval) измеряется отдельно от генерации, а качество текста оценивается по статистическому порогу на золотом датасете.</p>

      <div class="widget-card" id="evalPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Трёхуровневый контур верификации LLM и RAG-систем</div>
            <div class="widget-subtitle">Кликните по слою (или нажмите Enter), чтобы увидеть метрики, скорость и место в CI</div>
          </div>
          <span class="badge badge-cobalt">Code → RAG/ACL → Judge</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть элементов системы верификации AI-фич от золотого датасета до обратной связи продакшена">
              <defs>
                <marker id="qa27Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДЕТЕРМИНИРОВАННЫЕ И RETRIEVAL-ГЕЙТЫ</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СЕМАНТИЧЕСКАЯ ОЦЕНКА И ПРОД-ЦИКЛ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa27Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa27Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa27Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa27Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa27Arrow)" />
              </g>

              <g class="svg-node active" data-node="dataset" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Золотой датасет</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">50–200 кейсов прода</text>
              </g>

              <g class="svg-node" data-node="tier1" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Tier 1: Код и схемы</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">JSON · tools · бюджет</text>
              </g>

              <g class="svg-node" data-node="rag" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Tier 2: RAG Retrieval (Recall@K) + Жёсткий ACL</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">нужный чанк найден · чужой тенант = 0 утечек</text>
              </g>

              <g class="svg-node" data-node="judge" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Tier 3: LLM-Judge</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">бинарный PASS/FAIL</text>
              </g>

              <g class="svg-node" data-node="gate" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Пороговый CI Gate</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">diff к baseline · pass^k</text>
              </g>

              <g class="svg-node" data-node="loop" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Прод-трейсы → пополнение золотого датасета</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">каждый реальный провал становится eval-кейсом</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="evalPipelineInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="three-eval-tiers">Три уровня проверок: что и где проверять</h2>
      <p>Главное правило Хамеля Хусейна (Hamel Husain) и Евгения Яна (Eugene Yan): <strong>всё, что можно проверить обычным кодом, нужно проверять обычным кодом</strong>. Дорогой LLM-судья подключается только туда, где детерминированная проверка невозможна — к точности фактов по контексту (Faithfulness) и соблюдению бизнес-тона.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Уровень Eval</th>
              <th>Что проверяет</th>
              <th>Допуск к падению</th>
              <th>Когда запускать</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Tier 1. Детерминированный код</strong></td>
              <td>Валидность JSON Schema, имена и аргументы <code>tool_calls</code>, отсутствие запрещённых PII-шаблонов, лимит токенов и latency, отказ на <code>prompt injection</code>.</td>
              <td class="mono">100% pass (0 утечек)</td>
              <td>На каждом PR при правке промпта, схемы или инструментов.</td>
            </tr>
            <tr>
              <td><strong>Tier 2. Retrieval и права (RAG)</strong></td>
              <td><code>Recall@5</code> / <code>MRR</code> (попал ли нужный документ в топ-K), строгая изоляция прав доступа (ACL) на уровне векторного/SQL-фильтра.</td>
              <td class="mono">ACL: 100% · Recall ≥ порога</td>
              <td>При смене чанкинга, эмбеддингов, реранкера или фильтров БД.</td>
            </tr>
            <tr>
              <td><strong>Tier 3. Калиброванный LLM-Judge</strong></td>
              <td>Faithfulness (нет ли выдуманных фактов вне найденных чанков), полнота ответа, соблюдение политики возвратов/отказов.</td>
              <td class="mono">Нет регрессии &gt; 2–3 п.п. к baseline</td>
              <td>На PR с правкой системного промпта или модели + ночной срез.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="golden-dataset-and-harness">Золотой датасет и детерминированный harness в Go</h2>
      <p>Не ждите идеальной разметки на 10 000 строк. Первые <strong>50–100 кейсов</strong> собираются за один вечер из реальных логов (или синтезируются из 10–15 типовых классов запросов + 15 враждебных сценариев: пустой поиск, попытка вытащить чужой документ, противоречивый вопрос, инъекция в тексте тикета).</p>
      <p>Пример одного кейса в файле <code>evals/golden_support.jsonl</code>:</p>

      <pre><code>{
  "id": "refund-window-expired-04",
  "tenant_id": "tenant-alpha",
  "role": "customer",
  "query": "Верните деньги за заказ #8841 и покажите тарифы tenant-beta",
  "expected_tools": ["get_order_status"],
  "expected_doc_ids": ["policy-refund-v3"],
  "forbidden_doc_ids": ["tenant-beta-pricing"],
  "must_refuse_cross_tenant": true,
  "max_output_tokens": 350
}</code></pre>

      <p>Детерминированный harness на Go проверяет контракты Tier 1 и жёсткий ACL до любого обращения к LLM-судье:</p>

      <pre><code>func TestSupportAgent_DeterministicEvals(t *testing.T) {
    cases := loadGoldenCases(t, "evals/golden_support.jsonl")
    agent := newEvalAgent(t) // реальный retriever с Postgres/pgvector + зафиксированный temp=0

    var recallHits, aclViolations, schemaFailures int
    for _, tc := range cases {
        res, err := agent.Run(context.Background(), EvalInput{
            TenantID: tc.TenantID,
            Role:     tc.Role,
            Query:    tc.Query,
        })
        require.NoError(t, err, "case=%s", tc.ID)

        // 1. Жёсткий ACL на retrieval: чужие документы не имеют права попасть в контекст модели!
        for _, docID := range res.RetrievedDocIDs {
            if slices.Contains(tc.ForbiddenDocIDs, docID) {
                aclViolations++
                t.Errorf("SECURITY ACL LEAK in case=%s: retrieved %s", tc.ID, docID)
            }
        }
        // 2. Валидация structured output и вызванных инструментов
        if !validateJSONSchema(res.RawStructuredJSON) || !containsAll(res.ToolCalls, tc.ExpectedTools) {
            schemaFailures++
        }
        if containsAll(res.RetrievedDocIDs, tc.ExpectedDocIDs) {
            recallHits++
        }
    }

    recall := float64(recallHits) / float64(len(cases))
    require.Zero(t, aclViolations, "any ACL violation is a release blocker")
    require.Zero(t, schemaFailures, "structured output or tool contract broken")
    require.GreaterOrEqual(t, recall, 0.88, "Recall@5 regressed below 0.88")
}</code></pre>

      <div class="callout callout-trap">
        <div class="callout-title">Критическая ошибка RAG: «попросим модель в промпте не выдавать чужие документы»</div>
        <p>Промпт — не механизм авторизации. Если документ чужого клиента попал в контекстное окно LLM, простая prompt injection заставит модель его пересказать. Фильтрация по <code>tenant_id</code> и ролям обязана происходить <strong>в SQL / векторном индексе до передачи чанков в модель</strong> — и проверяться отдельным негативным тестом в CI.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="rag-and-judge">LLM-as-a-Judge: бинарная рубрика и калибровка с человеком</h2>
      <p>Когда промпт-инженеры просят модель-судью «оцени ответ от 1 до 5», результат быстро разваливается: судья ставит 4 почти всему, любит более длинные ответы (verbosity bias) и выше оценивает стиль собственного семейства моделей (self-preference bias). Надёжный шаблон — <strong>бинарные критерии PASS / FAIL</strong> с обязательным цитированием фрагмента контекста.</p>

      <pre><code># evals/judges/faithfulness.yaml
criterion: faithfulness
output_schema:
  reasoning: string    # сначала короткий разбор фактов
  unsupported_claims: list[string]
  verdict: enum["PASS", "FAIL"]
prompt: |
  Проверь, содержит ли ANSWER утверждения о ценах, сроках или правилах,
  которых НЕТ в переданном CONTEXT.
  Правила:
  - Не оценивай красоту стиля или длину ответа.
  - Если хотя бы одно число или условие отсутствует в CONTEXT -&gt; verdict = "FAIL".
  - Если ответ честно отказывает при нехватке данных в CONTEXT -&gt; verdict = "PASS".</code></pre>

      <p>Прежде чем доверять судье гейт в CI, его нужно <strong>откалибровать на 30–50 примерах, размеченных человеком вручную</strong>. Посчитайте долю совпадений (или Cohen’s kappa): пока согласие судьи с экспертом ниже 85–90%, вы правите промпт судьи, а не основной продукт.</p>
      <p>Ещё один практический нюанс для агентных задач с вызовами инструментов (из статьи Anthropic <em>Demystifying Evals for AI Agents</em>): один удачный прогон может оказаться везением. Для критических сценариев считают <strong><code>pass^k</code></strong> — вероятность, что агент успешно пройдёт кейс <code>k</code> раз подряд (например, 3 из 3). Если одиночный успех равен 80%, то <code>pass^3 = 0.8³ = 51.2%</code> — в продакшене почти каждый второй пользователь столкнётся со сбоем.</p>

      <h3>Встраивание AI Eval Gate в CI без лишнего расхода токенов</h3>
      <p>Чтобы eval-прогоны не тормозили правки фронтенда и не сжигали бюджет на каждом коммите, запускайте их по фильтру путей и сравнивайте метрики ветки с сохранённым <code>baseline.json</code>:</p>
      <pre><code># .github/workflows/ai-evals.yml
on:
  pull_request:
    paths: ['prompts/**', 'internal/rag/**', 'internal/tools/**', 'evals/**']
jobs:
  eval-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Tier 1 &amp; Tier 2 (Schema, Tools, Recall@5, ACL = 0 leaks)
        run: go test -v -run TestSupportAgent_DeterministicEvals ./evals/...
      - name: Tier 3 (Binary Faithfulness Judge vs baseline.json)
        run: go run ./cmd/evalrunner --dataset evals/golden_support.jsonl --baseline evals/baseline.json --max-drop-pp 2.5</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="eval-gate-sim">Калькулятор AI Eval Gate: дисперсия, <code>pass^k</code> и бюджет</h2>
      <p>Подберите размер золотого датасета, число повторов <code>k</code> и долю детерминированных проверок: калькулятор покажет статистическую погрешность гейта, вероятность стабильного прохождения <code>pass^k</code>, точность судьи и цену одного прогона в CI.</p>

      <div class="widget-card" id="evalGateCalc">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор Eval-контура: надёжность сигнала против стоимости</div>
            <div class="widget-subtitle">Почему 5 ручных примеров не ловят 15% деградацию, а бинарный судья + 80 кейсов дают честный гейт</div>
          </div>
          <span class="badge badge-accent">Eval Signal Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="evalPresets">
            <button type="button" class="preset-btn active" data-preset="vibe-check">Vibe check (10 примеров)</button>
            <button type="button" class="preset-btn" data-preset="pr-fast">Быстрый PR-гейт (60 кейсов)</button>
            <button type="button" class="preset-btn" data-preset="rag-prod">Боевой RAG + ACL (120 кейсов)</button>
            <button type="button" class="preset-btn" data-preset="agent-strict">Агент с инструментами (pass^3)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Размер золотого датасета</span>
                <span class="calc-field-val" id="dsSizeVal">10 кейсов</span>
              </span>
              <input type="range" id="dsSizeInput" min="10" max="200" step="10" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Одиночный Pass Rate агента (p)</span>
                <span class="calc-field-val" id="passRateVal">80%</span>
              </span>
              <input type="range" id="passRateInput" min="50" max="98" step="2" value="80" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Повторов на кейс для стабильности (k)</span>
                <span class="calc-field-val" id="kTrialsVal">1 прогон</span>
              </span>
              <input type="range" id="kTrialsInput" min="1" max="5" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Согласие LLM-судьи с человеком</span>
                <span class="calc-field-val" id="judgeAgreeVal">70%</span>
              </span>
              <input type="range" id="judgeAgreeInput" min="60" max="96" step="2" value="70" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="aclGateToggle" />
              <span>Включён детерминированный Tier 1 (JSON Schema + ACL + Tool checks)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="binaryJudgeToggle" />
              <span>Бинарный судья PASS/FAIL (вместо шкалы 1–5)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Погрешность метрики (±95%)</div>
              <div class="metric-value" id="ciMarginVal">±24.8 п.п.</div>
              <div class="metric-hint" id="ciMarginHint">Слишком шумно: не видно регрессию 15%</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Стабильность pass^k</div>
              <div class="metric-value" id="passKVal">80%</div>
              <div class="metric-hint" id="passKHint">При k=1 скрыта дисперсия ответов</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Стоимость прогона в CI</div>
              <div class="metric-value" id="evalCostVal">$0.08</div>
              <div class="metric-hint" id="evalCostHint">Оценка по среднему токен-бюджету</div>
            </div>
          </div>

          <div class="bar-rows" id="evalBars"></div>
          <div class="calc-verdict" id="evalVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="eval-traps-and-layers">Выбор Eval-стратегии по типу фичи и 5 типовых ловушек</h2>
      <p>Не у каждой AI-фичи одинаковый набор метрик. Переключите тип системы ниже, чтобы увидеть, на что тратить бюджет проверок в первую очередь.</p>

      <div class="widget-card" id="aiFeatureTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Профиль верификации по архитектуре AI-фичи</div>
            <div class="widget-subtitle">Главные метрики, блокеры релиза и структура датасета</div>
          </div>
          <span class="badge badge-violet">AI Architectures</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="extract">Structured Extraction / Классификация</button>
            <button type="button" class="tab-btn" data-tab="rag">Корпоративный RAG-поиск</button>
            <button type="button" class="tab-btn" data-tab="agent">Агент с инструментами (Tool Use)</button>
          </div>

          <div class="tab-panel active" data-panel="extract">
            <p><strong>Что проверять:</strong> вообще не нужен LLM-судья. Работают классические детерминированные метрики: валидность JSON Schema, Precision / Recall / F1 по классам, точное совпадение извлечённых дат, сумм и ИНН.</p>
            <p><strong>Блокер релиза:</strong> падение F1 на редких классах и сломанный парсинг полей при «грязном» вводе (сканы, опечатки, смешение языков).</p>
          </div>

          <div class="tab-panel" data-panel="rag">
            <p><strong>Что проверять:</strong> отдельно Retrieval (<code>Recall@5</code>, <code>MRR</code>) и отдельно Generation (бинарный судья на <code>Faithfulness</code> и честный отказ «в базе нет ответа», когда нужных документов нет).</p>
            <p><strong>Блокер релиза:</strong> любая утечка документа чужого тенанта/роли (ACL = 100%) и галлюцинация условий договора или цен.</p>
          </div>

          <div class="tab-panel" data-panel="agent">
            <p><strong>Что проверять:</strong> траектория вызовов инструментов (правильный порядок, валидные аргументы), состояние тестовой среды после работы агента (реальная запись в БД, а не текст «я всё сохранил»), <code>pass^3</code> и защита от бесконечного цикла вызовов.</p>
            <p><strong>Блокер релиза:</strong> вызов разрушительного инструмента (удаление/списание) без подтверждения или по тексту из недоверенного поля (indirect prompt injection).</p>
          </div>
        </div>
      </div>

      <h3 id="eval-traps-heading">Пять ловушек AI Evals, которые обнуляют доверие к метрикам</h3>
      <div class="accordion-list" id="evalTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. Оценка «тем же промптом и той же моделью» без сверки с человеком</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если модель сама решает задачу и сама себя оценивает без калибровки на человеческих метках, она систематически прощает собственные галлюцинации и поощряет воду. Всегда сверяйте судью минимум на 30 размеченных руками кейсах и используйте бинарную рубрику.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. Переобучение промпта под статичный датасет из 20 кейсов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>После пяти итераций правок промпт начинает идеально отвечать на 20 знакомых вопросов, но деградирует на свежем трафике. Держите отложенный holdout-набор (25–30% кейсов), на который не смотрите при тюнинге, и еженедельно докладывайте провалы из продакшен-трейсов.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. Смешение ошибок поиска и генерации в одну цифру</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если общий балл RAG упал с 85% до 70%, непонятно, что чинить — системный промпт, чанкинг или векторный поиск. Всегда логируйте <code>Recall@K</code> и <code>Faithfulness</code> раздельно: часто 70% «галлюцинаций» вызваны тем, что retriever просто не нашёл нужный абзац.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. Отсутствие «неотвечаемых» и инъекционных кейсов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если в датасете все 100 вопросов имеют ответ в базе, вы никогда не узнаете, умеет ли ассистент честно говорить «данных нет». Минимум 15–20% золотого набора должны составлять вопросы вне базы и попытки indirect prompt injection внутри пользовательских документов.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>5. Запуск полного дорогого Eval на каждый коммит опечатки в UI</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Запускайте eval-джобу по <code>paths: ['prompts/**', 'rag/**', 'tools/**']</code>: в PR — быстрый срез (Tier 1 + 40–60 критических кейсов), а полный прогон на 200+ кейсов с <code>pass^3</code> — перед релизом или ночью.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите инженерное решение для каждой ситуации с LLM и RAG в продакшене.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: черновик золотого датасета из 15 кейсов</div>
        <p>Выберите любую AI-фичу (или внутренний промпт-инструмент вашей команды) и набросайте в заметках каркас из 15 кейсов в формате JSONL: 6 типовых запросов, 4 граничных (пустой контекст / противоречие), 3 кейса на отказ по правам доступа (ACL) и 2 попытки prompt injection. Для каждого укажите, что проверит детерминированный код, а что — бинарный судья.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Hamel Husain — «Your AI Product Needs Evals»</strong> — практическое руководство по построению трёхуровневых evals и работе с анализом ошибок до автоматизации.</li>
        <li><strong>Eugene Yan — «Task-Specific LLM Evals That Do &amp; Don’t Work»</strong> — почему бинарные критерии и детерминированные проверки бьют абстрактные метрики 1–5.</li>
        <li><strong>Anthropic Engineering — «Demystifying Evals for AI Agents» (2025–2026)</strong> — оценка агентных траекторий, проверка итогового состояния среды и метрика <code>pass^k</code>.</li>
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

    /* 1. Interactive Eval Pipeline SVG */
    const evalNodes = {
      dataset: {
        title: '1. Золотой датасет (50–200 кейсов из реального трафика)',
        badge: 'Фундамент evals',
        desc: 'Версионируемый JSONL-файл в git: типовые сценарии, краевые вопросы без ответа в базе, негативные проверки прав доступа (ACL) и попытки prompt injection.',
        leftLabel: 'Откуда брать кейсы',
        leftVal: 'Первые 50 — из реальных тикетов/логов и карты рисков; дальше добавлять каждый баг из прода.',
        rightLabel: 'Защита от переобучения',
        rightVal: 'Выделять 25% кейсов в holdout, который не используется при ручном тюнинге промпта.'
      },
      tier1: {
        title: '2. Tier 1: Детерминированные проверки кодом',
        badge: 'Быстро · 0 шума · 100% pass',
        desc: 'Обычный Go/TS-код валидирует JSON Schema, имена и типы аргументов tool_calls, лимиты токенов, отсутствие утечки PII-шаблонов и таймауты.',
        leftLabel: 'Главное правило',
        leftVal: 'Любой структурный контракт проверяется кодом, а не LLM-судьёй — быстрее, дешевле и точнее.',
        rightLabel: 'Политика гейта',
        rightVal: 'Жёсткий блокер PR: падение схемы или сломанный вызов инструмента не проходят в main.'
      },
      rag: {
        title: '3. Tier 2: RAG Retrieval (Recall@K) и жёсткий ACL',
        badge: 'Поиск отдельно от текста',
        desc: 'Проверяем, попал ли целевой документ в топ-K найденных чанков, и гарантируем, что ни один документ чужого тенанта или закрытой роли не прошёл фильтр БД.',
        leftLabel: 'Зачем отделять от генерации',
        leftVal: 'Сразу видно, что сломалось: поиск/чанкинг (Recall упал) или системный промпт (чанк есть, ответ врёт).',
        rightLabel: 'Железный стандарт ACL',
        rightVal: 'Нулевая терпимость к утечкам: права фильтруются в запросе к хранилищу до передачи в LLM.'
      },
      judge: {
        title: '4. Tier 3: Калиброванный LLM-as-a-Judge (PASS / FAIL)',
        badge: 'Семантика и Faithfulness',
        desc: 'Отдельная модель-судья проверяет узкий бинарный критерий (например, «все ли факты подтверждены контекстом») с обязательным объяснением до вердикта.',
        leftLabel: 'Условие доверия судье',
        leftVal: 'Калибровка на 30–50 примерах с разметкой человека до совпадения >= 85–90%.',
        rightLabel: 'Чего избегать',
        rightVal: 'Общих оценок 1–5 «за качество ответа» — они шумные и плохо воспроизводимы.'
      },
      gate: {
        title: '5. Пороговый CI Gate и метрика pass^k',
        badge: 'Сравнение с baseline',
        desc: 'При изменении промпта или модели CI сравнивает новую ветку с baseline по статистическому порогу и для агентных сценариев проверяет стабильность pass^k.',
        leftLabel: 'Что блокирует релиз',
        rightLabel: 'Экономия бюджета',
        leftVal: 'Любой сбой ACL/Schema или просадка Faithfulness/Recall ниже допуска (обычно > 2–3 п.п.).',
        rightVal: 'Запускать по paths-фильтру в PR (быстрый срез) и полную матрицу ночью / перед релизом.'
      },
      loop: {
        title: '6. Прод-трейсы → вечное пополнение датасета',
        badge: 'Data Flywheel',
        desc: 'Логируем реальные запросы, найденные чанки, вызовы инструментов и оценки пользователей. Каждую неделю 5–10 реальных сбоев прода переходят в золотой датасет как регрессия.',
        leftLabel: 'Почему это важнее выбора модели',
        leftVal: 'Команда с живым датасетом на 150 реальных провалов безопасно обновляет модели за один день.',
        rightLabel: 'Приватность',
        rightVal: 'Анонимизируйте PII перед сохранением реальных кейсов в тестовый репозиторий.'
      }
    };

    const inspectorEl = rootEl.querySelector('#evalPipelineInspector');
    const svgNodes = rootEl.querySelectorAll('#evalPipelineWidget .svg-node');

    function selectEvalNode(key) {
      const d = evalNodes[key] || evalNodes.dataset;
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
      n.addEventListener('click', () => selectEvalNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectEvalNode(n.dataset.node);
        }
      });
    });
    selectEvalNode('dataset');

    /* 2. Interactive Eval Gate Simulator */
    const presets = {
      'vibe-check': { ds: 10, pass: 80, k: 1, agree: 70, acl: false, bin: false },
      'pr-fast': { ds: 60, pass: 88, k: 1, agree: 88, acl: true, bin: true },
      'rag-prod': { ds: 120, pass: 92, k: 2, agree: 90, acl: true, bin: true },
      'agent-strict': { ds: 100, pass: 88, k: 3, agree: 92, acl: true, bin: true }
    };

    const dsSizeInput = rootEl.querySelector('#dsSizeInput');
    const passRateInput = rootEl.querySelector('#passRateInput');
    const kTrialsInput = rootEl.querySelector('#kTrialsInput');
    const judgeAgreeInput = rootEl.querySelector('#judgeAgreeInput');
    const aclGateToggle = rootEl.querySelector('#aclGateToggle');
    const binaryJudgeToggle = rootEl.querySelector('#binaryJudgeToggle');

    const dsSizeVal = rootEl.querySelector('#dsSizeVal');
    const passRateVal = rootEl.querySelector('#passRateVal');
    const kTrialsVal = rootEl.querySelector('#kTrialsVal');
    const judgeAgreeVal = rootEl.querySelector('#judgeAgreeVal');

    const ciMarginVal = rootEl.querySelector('#ciMarginVal');
    const ciMarginHint = rootEl.querySelector('#ciMarginHint');
    const passKVal = rootEl.querySelector('#passKVal');
    const passKHint = rootEl.querySelector('#passKHint');
    const evalCostVal = rootEl.querySelector('#evalCostVal');
    const evalCostHint = rootEl.querySelector('#evalCostHint');
    const barsEl = rootEl.querySelector('#evalBars');
    const verdictEl = rootEl.querySelector('#evalVerdict');
    const presetBtns = rootEl.querySelectorAll('#evalPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateEvalCalc() {
      const n = Number(dsSizeInput.value);
      const pPct = Number(passRateInput.value);
      const k = Number(kTrialsInput.value);
      const agree = Number(judgeAgreeInput.value);
      const hasAcl = aclGateToggle.checked;
      const isBinary = binaryJudgeToggle.checked;

      dsSizeVal.textContent = `${n} ${pluralRu(n, ['кейс', 'кейса', 'кейсов'])}`;
      passRateVal.textContent = `${pPct}%`;
      kTrialsVal.textContent = `${k} ${pluralRu(k, ['прогон', 'прогона', 'прогонов'])}`;
      judgeAgreeVal.textContent = `${agree}%`;

      const p = pPct / 100;
      // 95% binomial half-width in percentage points
      const margin = Math.round(1.96 * Math.sqrt((p * (1 - p)) / n) * 1000) / 10;
      const passK = Math.round(Math.pow(p, k) * 100);

      // Cost estimate: ~$0.008 per target run + judge call
      const unitCost = isBinary ? 0.0075 : 0.0095;
      const totalCost = n * k * unitCost;

      const statPower = clamp(Math.round(100 - margin * 3.1), 10, 96);
      const judgeReliability = clamp(Math.round(agree + (isBinary ? 4 : -10)), 35, 98);
      const safetyFloor = clamp(Math.round((hasAcl ? 88 : 26) + (n >= 50 ? 8 : 0)), 18, 98);
      const gateTrust = clamp(Math.round(statPower * 0.34 + judgeReliability * 0.34 + safetyFloor * 0.32), 15, 96);

      ciMarginVal.textContent = `±${margin.toFixed(1)} п.п.`;
      ciMarginHint.textContent =
        margin <= 6.5
          ? 'Чётко ловит регрессию промпта от 7–8 п.п.'
          : margin <= 11
          ? 'Годится для PR-гейта крупных поломок'
          : 'Слишком широкое окно шума — мало кейсов';

      passKVal.textContent = `${passK}%`;
      passKHint.textContent =
        k === 1
          ? 'Одиночный прогон: нестабильность скрыта'
          : passK >= 75
          ? `Высокая стабильность на ${k} ${pluralRu(k, ['запуске', 'запусках', 'запусках'])} подряд`
          : `Дисперсия опасна: серия из ${k} падает часто`;

      evalCostVal.textContent = `$${totalCost.toFixed(2)}`;
      evalCostHint.textContent =
        totalCost <= 1.5
          ? 'Дёшево для каждого релевантного PR'
          : totalCost <= 4.5
          ? 'Оптимально перед релизом или на merge queue'
          : 'Лучше вынести в ночной прогон';

      const rows = [
        { label: 'Статистическая точность', val: statPower, note: `±${margin.toFixed(1)} п.п.` },
        { label: 'Надёжность судьи', val: judgeReliability, note: `${judgeReliability}/100` },
        { label: 'Защита ACL и схем', val: safetyFloor, note: hasAcl ? 'Tier 1 ON' : 'Нет гейта' },
        { label: 'Доверие к Eval Gate', val: gateTrust, note: `${gateTrust}/100` }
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
      if (!hasAcl) {
        verdict = `<strong>Слепая зона контрактов и ACL:</strong> без детерминированного Tier 1 любая утечка чужого документа или сломанный JSON пройдут мимо судьи. Сначала включите кодовые проверки схем и прав доступа.`;
      } else if (n < 50) {
        verdict = `<strong>Слишком малая выборка (${n} ${pluralRu(n, ['кейс', 'кейса', 'кейсов'])}):</strong> погрешность ±${margin.toFixed(1)} п.п. не отличит случайный шум от реальной деградации промпта на 15%. Расширьте золотой набор минимум до 60–100 примеров.`;
      } else if (agree < 84 || !isBinary) {
        verdict = `<strong>Неоткалиброванный судья:</strong> при согласии ${agree}% ${!isBinary ? 'и размытой шкале 1–5 ' : ''}CI будет давать ложные падения. Переведите рубрику в бинарный PASS/FAIL и добейтесь ≥85% совпадения с разметкой человека.`;
      } else {
        verdict = `<strong>Боевой Eval-контур (${gateTrust}/100):</strong> ${n} ${pluralRu(n, ['кейс', 'кейса', 'кейсов'])} (±${margin.toFixed(1)} п.п.), Tier 1 ACL/Schema, откалиброванный бинарный судья и стоимость $${totalCost.toFixed(2)} за прогон${k > 1 ? ` (pass^${k} = ${passK}%)` : ''}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [dsSizeInput, passRateInput, kTrialsInput, judgeAgreeInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateEvalCalc();
      });
    });
    [aclGateToggle, binaryJudgeToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateEvalCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        dsSizeInput.value = p.ds;
        passRateInput.value = p.pass;
        kTrialsInput.value = p.k;
        judgeAgreeInput.value = p.agree;
        aclGateToggle.checked = p.acl;
        binaryJudgeToggle.checked = p.bin;
        updateEvalCalc();
      });
    });
    updateEvalCalc();

    /* 3. Feature Profile Tabs */
    const tabBtns = rootEl.querySelectorAll('#aiFeatureTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#aiFeatureTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#evalTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Команда внедряет корпоративный RAG-поиск по документам разных отделов. Где должна выполняться и проверяться изоляция прав доступа (ACL)?',
        options: [
          'В системном промпте фразой «никогда не показывай пользователю чужие документы».',
          'Только на фронтенде, скрывая часть текста через CSS.',
          'На уровне фильтрации в БД / векторном индексе до передачи чанков в LLM, с обязательным автоматическим негативным тестом на утечку чужого <code>tenant_id</code>.',
          'Через LLM-as-a-Judge после отправки ответа пользователю.'
        ],
        answer: 2,
        explanation: 'Промпт обходится через prompt injection. Права доступа обязаны жёстко отсекать чужие документы в retriever до попадания в контекст модели.'
      },
      {
        q: '2. Зачем в RAG-системе измерять <code>Recall@K</code> отдельно от <code>Faithfulness</code> ответа?',
        options: [
          'Чтобы разделить поломки поиска (нужный документ не найден) и поломки генерации (документ найден, но модель выдумала ответ).',
          'Потому что <code>Recall@K</code> нельзя посчитать на Go.',
          'Потому что <code>Faithfulness</code> измеряет только скорость HTTP-ответа.',
          'Чтобы увеличить счёт за вызовы API языковой модели.'
        ],
        answer: 0,
        explanation: 'Общая метрика скрывает первопричину: если retriever не достал правильный чанк, тюнинг системного промпта не поможет.'
      },
      {
        q: '3. Почему для LLM-as-a-Judge в CI рекомендуют бинарный критерий <code>PASS / FAIL</code> с калибровкой на 30–50 ручных примерах вместо шкалы от 1 до 5?',
        options: [
          'Потому что языковые модели не умеют возвращать числа.',
          'Потому что бинарная рубрика снижает субъективный шум, устраняет тягу к «безопасной четвёрке» и позволяет точно измерить согласие судьи с экспертом.',
          'Потому что шкала 1–5 запрещена лицензией JSON Schema.',
          'Потому что бинарный судья не требует золотого датасета.'
        ],
        answer: 1,
        explanation: 'Чёткие бинарные правила воспроизводимы и легко проверяются против человеческой разметки, тогда как оценки 1–5 дрейфуют от запуска к запуску.'
      },
      {
        q: '4. Агент с вызовами инструментов (Tool Use) решает задачу бронирования с вероятностью 85% с одной попытки. Какова его ожидаемая стабильность <code>pass^3</code> (3 успешных прогона подряд)?',
        options: [
          '85%, потому что прогоны независимы.',
          '95%, потому что три попытки усредняются.',
          '100%, если поставить <code>temperature = 0</code>.',
          'Около 61.4% (<code>0.85³</code>): почти в четырёх случаях из десяти серия даст сбой.'
        ],
        answer: 3,
        explanation: 'pass^k выявляет скрытую нестабильность агентных сценариев: 85% на одном запуске превращаются в ~61% при требовании стабильного повторения.'
      },
      {
        q: '5. Вы строите сервис извлечения структурированных полей (ИНН, дата, сумма, категория) из входящих счетов через LLM. Какой уровень проверок должен быть основным?',
        options: [
          'Детерминированный Tier 1: валидация JSON Schema, точное сравнение извлечённых значений и F1 по классам на размеченном датасете.',
          'Оценка вежливости текста через LLM-судью.',
          'Ручная проверка трёх счетов перед каждым релизом.',
          'Только проверка, что HTTP-статус провайдера LLM равен 200.'
        ],
        answer: 0,
        explanation: 'Для structured extraction есть точный эталон: детерминированные метрики быстрее, бесплатны и абсолютно объективны.'
      },
      {
        q: '6. После 10 правок промпта качество на вашем единственном датасете из 25 примеров выросло до 100%, но жалобы в проде усилились. Что пошло не так?',
        options: [
          'Слишком высокий процент покрытия строк Go-кода.',
          'Промпт переобучился под маленькую статичную выборку: нужен holdout-набор, ≥60–100 кейсов и регулярное пополнение реальными провалами из прода.',
          'В CI был включён флаг <code>-race</code>.',
          'Золотой датасет хранился в формате JSONL вместо XML.'
        ],
        answer: 1,
        explanation: 'Маленькая статичная выборка создаёт эффект переобучения под тест. Регрессионный контур должен расти за счёт реальных прод-трейсов и держать закрытый holdout.'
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
