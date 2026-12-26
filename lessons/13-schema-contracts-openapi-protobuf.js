window.QA_LESSONS['13-schema-contracts-openapi-protobuf'] = {
  lead: 'Когда инженер или кодинг-агент правит бэкенд и веб-клиент в одном PR, локальные тесты горят зелёным, а мобильные приложения и соседние сервисы падают при разборе ответа. Разбираем, как превратить OpenAPI и Protobuf в 2-секундный CI-барьер через oasdiff, buf breaking и фаззинг хендлеров в Schemathesis.',
  html: `
    <section class="lesson-section">
      <h2 id="why-contracts-break">Почему зелёные тесты пропускают поломку API</h2>
      <p>Типичный сценарий инцидента в 2026 году: разработчик получает задачу перевести идентификатор заказа с числа на строковый UUID и отдаёт её кодинг-агенту. Агент аккуратно меняет Go-структуру <code>OrderResponse</code>, обновляет запрос во фронтенде, поправляет 12 unit-тестов и открывает PR. Сборка зелёная, diff читаемый, код уезжает в прод. Через три минуты мобильное приложение iOS прошлого месяца выпуска падает с ошибкой декодирования JSON, а партнёрский биллинг складывает заказы в DLQ, потому что ожидал <code>int64</code>.</p>
      <p>Ни unit-тесты, ни интеграция на Testcontainers эту аварию не поймают. Они проверяют, что <em>новая</em> версия сервиса согласована сама с собой. Контрактный тест отвечает на другой вопрос: останется ли ваш сервис понятным для клиентов, которые обновляются по своему расписанию или вообще принадлежат другой компании.</p>
      <p>Цена поломки границы кратно выше локального бага. Поправить опечатку внутри хендлера можно за десять минут одним деплоем. Если сломать поле ответа, которое читает iOS-клиент в App Store, с последствиями придётся жить неделями, пока пользователи не обновят приложение. Поэтому статическая проверка контракта в CI работает как самый дешёвый предохранитель на стыке систем.</p>

      <div class="widget-card" id="contractPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конвейер верификации API-контрактов в PR</div>
            <div class="widget-subtitle">Кликните по любому этапу (или выберите клавишей Enter), чтобы увидеть инструмент, время работы и класс ошибок</div>
          </div>
          <span class="badge badge-cobalt">Schema → Diff → Runtime</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть шагов проверки контрактов OpenAPI и Protobuf от правки схемы до фаззинга хендлеров">
              <defs>
                <marker id="qa13Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СТАТИЧЕСКИЙ КОНТУР (СЕКУНДЫ, БЕЗ ЗАПУСКА СЕРВИСА)</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ПРОВЕРКА РЕАЛЬНОГО СЕРВЕРА (RUNTIME)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa13Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa13Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa13Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa13Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa13Arrow)" />
              </g>

              <g class="svg-node active" data-node="spec" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Правка схемы</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">openapi.yaml / .proto</text>
              </g>

              <g class="svg-node" data-node="lint" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Линтер стиля</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">buf lint / Spectral</text>
              </g>

              <g class="svg-node" data-node="diff" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Diff против main (Breaking Gate)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">oasdiff breaking · buf breaking · ~2 сек</text>
              </g>

              <g class="svg-node" data-node="codegen" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Кодогенерация</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">oapi-codegen / protoc</text>
              </g>

              <g class="svg-node" data-node="runtime" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Валидация ответов</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">kin-openapi в тестах</text>
              </g>

              <g class="svg-node" data-node="fuzz" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. Фаззинг по спеке (Schemathesis)</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">Поиск 500, кривых 4xx и дрейфа схемы</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="contractInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="breaking-change-rules">Асимметрия запросов и ответов: что действительно ломает клиентов</h2>
      <p>Инженеры часто путают безопасные и опасные правки, потому что применяют к запросу и ответу одинаковую интуицию. В теории типов это ковариантность и контравариантность, а на практике — простое правило Постела в строгой форме: <strong>требования к входящему запросу можно только ослаблять, а гарантии исходящего ответа — только усиливать</strong>.</p>
      <p>Если добавить в <code>POST /orders</code> новое необязательное поле <code>comment</code>, старые клиенты продолжат работать. Если сделать это же поле <code>required</code>, каждый старый клиент немедленно получит <code>400 Bad Request</code>. С ответом логика зеркальная: если сделать поле <code>total_cents</code> в ответе <code>nullable: true</code> там, где раньше всегда приходило число, мобильное приложение с жёсткой типизацией упадёт на первом же <code>null</code>.</p>
      <p>В Protobuf к этому добавляется бинарный уровень (wire format). Имена полей не передаются по сети в бинарном gRPC — передаются только числовые теги и типы кодирования. Переименование поля в <code>.proto</code> сломает компиляцию кода и JSON-маршалинг (ProtoJSON), а удаление тега и выдача того же номера новому полю с другим типом приведёт к тихой порче данных в полёте.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Изменение в схеме</th>
              <th>REST / OpenAPI</th>
              <th>gRPC / Protobuf</th>
              <th>Почему так происходит</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Добавить <code>required</code> поле в запрос</td>
              <td class="mono">Breaking</td>
              <td class="mono">Breaking (валидация)</td>
              <td>Старый клиент не присылает новое поле и получает отказ.</td>
            </tr>
            <tr>
              <td>Добавить опциональное поле в запрос</td>
              <td class="mono">Безопасно</td>
              <td class="mono">Безопасно (новый тег)</td>
              <td>Старые клиенты поле не шлют, сервер подставляет дефолт.</td>
            </tr>
            <tr>
              <td>Удалить или переименовать поле ответа</td>
              <td class="mono">Breaking</td>
              <td class="mono">Breaking (код и JSON)</td>
              <td>Клиенты читают поле по имени или ожидают его в структуре.</td>
            </tr>
            <tr>
              <td>Сделать поле ответа <code>nullable</code></td>
              <td class="mono">Breaking</td>
              <td class="mono">Зависит от wrapper</td>
              <td>Строгие парсеры Swift/Kotlin/Rust падают на неожиданном <code>null</code>.</td>
            </tr>
            <tr>
              <td>Добавить значение в <code>enum</code> ответа</td>
              <td class="mono">Часто Breaking</td>
              <td class="mono">Риск без <code>UNSPECIFIED</code></td>
              <td>Старый клиент без ветки <code>default</code> роняет экран или десериализацию.</td>
            </tr>
            <tr>
              <td>Поменять <code>int32</code> на <code>int64</code></td>
              <td class="mono">Риск (JS &gt; 2⁵³)</td>
              <td class="mono">Wire-совместимо, но ломает код</td>
              <td>В varint формат на проводе совместим, но сигнатуры Go/TS/Java ломаются.</td>
            </tr>
            <tr>
              <td>Переиспользовать номер удалённого поля</td>
              <td class="mono">Не применимо</td>
              <td class="mono">Критичный Breaking</td>
              <td>Старые байты читаются как новый тип: тихая порча бизнес-данных.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-trap">
        <div class="callout-title">Опасность новых значений Enum в ответах</div>
        <p>Добавление нового статуса заказа <code>PARTIALLY_REFUNDED</code> в <code>enum</code> ответа выглядит безобидно, но на практике регулярно роняет iOS- и Android-клиенты с автосгенерированным парсером. В Protobuf всегда начинайте enum с <code>ORDER_STATUS_UNSPECIFIED = 0</code>, а в OpenAPI проектируйте клиентский код с обязательной обработкой неизвестного значения <code>unknown</code>.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ci-gates-code">oasdiff, buf breaking и валидация ответов в Go</h2>
      <p>Ручное ревью OpenAPI-диффа на 400 строк почти не работает: ревьюер видит новую ручку и пропускает, что тремя экранами ниже у соседнего эндпоинта исчез <code>required</code> или поменялся формат даты. Автоматические утилиты <code>oasdiff</code> и <code>buf</code> строят синтаксическое дерево обеих версий схемы и за 1–2 секунды останавливают PR с точной ссылкой на строку.</p>

      <h3>Гейт для OpenAPI в GitHub Actions через oasdiff</h3>
      <p>Минимальная проверка сравнивает файл спецификации в ветке PR с базовой веткой <code>origin/main</code>. Флаг <code>--fail-on ERR</code> блокирует мерж при любой поломке обратной совместимости, а <code>--err-ignore</code> оставляют пустым, пока команда не согласует осознанное исключение:</p>
<pre><code>name: api-contract-gate
on:
  pull_request:
    paths: ['api/openapi.yaml', 'proto/**']

jobs:
  openapi-breaking:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Extract base OpenAPI spec
        run: git show origin/main:api/openapi.yaml &gt; /tmp/openapi-base.yaml
      - name: Check breaking changes with oasdiff
        uses: oasdiff/oasdiff-action/breaking@main
        with:
          base: /tmp/openapi-base.yaml
          revision: api/openapi.yaml
          fail-on-diff: true

  protobuf-breaking:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: bufbuild/buf-setup-action@v1
      - run: buf lint
      - run: buf breaking --against '.git#branch=origin/main'</code></pre>

      <h3>Конфигурация buf.yaml и защита тегов</h3>
      <p>В <code>buf.yaml</code> задаётся уровень строгости breaking-проверок. Режим <code>FILE</code> защищает сгенерированный код (перенос сообщения в другой файл считается поломкой), а режим <code>WIRE_JSON</code> проверяет совместимость на проводе и в JSON, разрешая аккуратную реорганизацию файлов внутри пакета:</p>
<pre><code># buf.yaml
version: v2
modules:
  - path: proto
lint:
  use:
    - STANDARD
breaking:
  use:
    - FILE   # Для публичных SDK; для внутренних сервисов иногда ослабляют до WIRE_JSON

// proto/orders/v1/order.proto
message Order {
  reserved 4, 9 to 11;
  reserved "legacy_discount_code";

  string id = 1;
  int64 total_minor_units = 2;
  OrderStatus status = 3;
}</code></pre>

      <h3>Проверка реального Go-хендлера по OpenAPI-спеке</h3>
      <p>Главная слабость чистого <code>oasdiff</code>: он сравнивает два YAML-файла, но не знает, что ваш Go-хендлер на самом деле отдаёт по сети. Если кто-то поправил тег <code>json:"total_sum"</code> в Go-структуре и забыл обновить <code>openapi.yaml</code>, статический дифф будет идеально зелёным. Этот разрыв закрывают валидацией ответов в функциональных тестах через <code>kin-openapi/openapi3filter</code> (или генерацией серверных типов из спеки через <code>oapi-codegen</code>):</p>
<pre><code>func assertMatchesOpenAPI(t *testing.T, router routers.Router, req *http.Request, rec *httptest.ResponseRecorder) {
    t.Helper()

    route, pathParams, err := router.FindRoute(req)
    if err != nil {
        t.Fatalf("route %s %s not found in openapi.yaml: %v", req.Method, req.URL.Path, err)
    }

    reqInput := &amp;openapi3filter.RequestValidationInput{
        Request:    req,
        PathParams: pathParams,
        Route:      route,
    }
    respInput := &amp;openapi3filter.ResponseValidationInput{
        RequestValidationInput: reqInput,
        Status:                 rec.Code,
        Header:                 rec.Header(),
        Body:                   io.NopCloser(bytes.NewReader(rec.Body.Bytes())),
        Options: &amp;openapi3filter.Options{
            IncludeResponseStatus: true,
        },
    }

    if err := openapi3filter.ValidateResponse(req.Context(), respInput); err != nil {
        t.Fatalf("response drift from OpenAPI spec (%d %s): %v", rec.Code, req.URL.Path, err)
    }
}</code></pre>
      <p>Один такой хелпер в общих функциональных тестах ловит дрейф схемы мгновенно: пропавшее поле, лишний <code>null</code>, неверный код статуса <code>200</code> вместо <code>201</code> или забытый заголовок <code>Content-Type</code>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="schemathesis-fuzzing">Schemathesis: автоматический фаззинг хендлеров по OpenAPI</h2>
      <p>Даже если вы валидируете ответы в ручных тестах, вы проверяете только те 5–10 входных комбинаций, о которых сами подумали. <strong>Schemathesis</strong> читает ваш <code>openapi.yaml</code> и с помощью property-based движка Hypothesis генерирует сотни пограничных запросов к живому серверу: пустые строки, Unicode с нулевым байтом, числа на границе <code>int64</code>, отрицательные лимиты пагинации, лишние query-параметры и неверные <code>Content-Type</code>.</p>
      <p>На каждом ответе Schemathesis автоматически проверяет базовые инварианты:</p>
      <ul>
        <li>сервер не возвращает необработанную <code>500 Internal Server Error</code> ни на каком валидном или сломанном входе;</li>
        <li>код ответа описан в спецификации (если сервер внезапно отдал <code>422</code>, а в спеке только <code>200</code> и <code>400</code>, проверка падает);</li>
        <li>тело и заголовки ответа строго соответствуют JSON Schema для этого статус-кода;</li>
        <li>при включённых негативных тестах сервер отклоняет невалидный payload кодом <code>4xx</code>, а не молча сохраняет мусор в базу с кодом <code>200</code>.</li>
      </ul>
<pre><code># Запуск в CI против локально поднятого Go-сервиса с тестовой БД
schemathesis run http://127.0.0.1:8080/openapi.yaml \\
  --checks all \\
  --data-generation-method all \\
  --header "Authorization: Bearer $TEST_JWT" \\
  --max-examples 50 \\
  --workers 4 \\
  --stateful=links</code></pre>
      <p>Опция <code>--stateful=links</code> особенно полезна для CRUD-API: если в OpenAPI описаны <code>links</code> (или Schemathesis выводит связи по именам параметров), инструмент сначала создаёт заказ через <code>POST /orders</code>, забирает реальный <code>id</code> из ответа, а затем бьёт в <code>GET /orders/{id}</code>, <code>PATCH</code> и <code>DELETE</code>. В реальных Go-сервисах первый же прогон Schemathesis стабильно находит 3–7 багов: панику на <code>limit=-1</code>, незадокументированный <code>404</code> в тексте вместо JSON или утечку SQL-ошибки в тело ответа.</p>
    </section>

    <section class="lesson-section">
      <h2 id="contract-risk-lab">Лаборатория: калькулятор риска поломки контракта</h2>
      <p>Цена сломанного поля зависит от того, кто сидит по ту сторону API. Внутренний BFF, который деплоится вместе с веб-фронтом, переживёт правку за минуту. Публичное API или мобильный парк с шестимесячным хвостом старых версий превращают ту же правку в ночной инцидент. Выберите профиль системы или подкрутите параметры ниже.</p>

      <div class="widget-card" id="contractRiskWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор риска дрейфа и поломок API</div>
            <div class="widget-subtitle">Оценка вероятности инцидента на границе сервиса в зависимости от клиентов и CI-гейтов</div>
          </div>
          <span class="badge badge-accent">Contract Risk Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="c13Presets">
            <button type="button" class="preset-btn active" data-preset="internal-spa">Один веб-фронт (BFF)</button>
            <button type="button" class="preset-btn" data-preset="mobile-fleet">Мобильный парк iOS/Android</button>
            <button type="button" class="preset-btn" data-preset="public-b2b">Публичное B2B API</button>
            <button type="button" class="preset-btn" data-preset="grpc-mesh">gRPC-сетка (15 сервисов)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Активных версий клиентов в продакшене</span>
                <span class="calc-field-val" id="c13ClientsVal">1 версия</span>
              </span>
              <input type="range" id="c13ClientsInput" min="1" max="20" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Задержка обновления старых клиентов (дней)</span>
                <span class="calc-field-val" id="c13LagVal">0 дней</span>
              </span>
              <input type="range" id="c13LagInput" min="0" max="180" step="10" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля внешних / партнёрских потребителей</span>
                <span class="calc-field-val" id="c13PartnerVal">0%</span>
              </span>
              <input type="range" id="c13PartnerInput" min="0" max="100" step="10" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Изменений в API-схемах за неделю</span>
                <span class="calc-field-val" id="c13ChangesVal">12 правок</span>
              </span>
              <input type="range" id="c13ChangesInput" min="1" max="30" step="1" value="12" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="c13DiffGateToggle" />
              <span>Включён PR-гейт <code>oasdiff</code> / <code>buf breaking</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="c13RuntimeToggle" />
              <span>Валидация ответов + Schemathesis в CI</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Риск поломки клиента за квартал</div>
              <div class="metric-value" id="c13RiskVal">38%</div>
              <div class="metric-hint" id="c13RiskHint">Без автопроверки схем</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Радиус поражения (Blast Radius)</div>
              <div class="metric-value" id="c13BlastVal">Низкий</div>
              <div class="metric-hint" id="c13BlastHint">Зависит от числа клиентов и лага</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время обнаружения поломки</div>
              <div class="metric-value" id="c13DetectVal">~4 часа</div>
              <div class="metric-hint" id="c13DetectHint">От PR до первого сигнала</div>
            </div>
          </div>

          <div class="bar-rows" id="c13Bars"></div>
          <div class="calc-verdict" id="c13Verdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="contract-traps">Четыре тихие ловушки контрактов и выбор инструмента</h2>
      <p>Даже когда <code>oasdiff</code> и <code>buf</code> уже стоят в пайплайне, часть дефектов проскальзывает через зазоры между схемой и кодом Go. Раскройте ловушки ниже и сравните зоны ответственности инструментов.</p>

      <div class="accordion-list" id="c13TrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Тег <code>omitempty</code> в Go молча удаляет нулевые значения из ответа</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>В Go структура с тегом <code>json:"discount_cents,omitempty"</code> не сериализует поле, если его значение равно <code>0</code>, <code>false</code> или пустой строке. В OpenAPI это поле помечено как <code>required</code>. На скидке 10% тесты проходят, а на заказе без скидки (<code>0</code>) поле исчезает из JSON, и клиент падает с ошибкой отсутствующего обязательного поля. Лечится отказом от <code>omitempty</code> для обязательных скаляров и валидацией реальных ответов на граничных нулях.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Спецификация OpenAPI написана руками отдельно от кода</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Ручной <code>openapi.yaml</code> неизбежно расходится с реальными структурами за два-три спринта. ИИ-агент меняет поле в Go-хендлере, не трогает YAML, и <code>oasdiff</code> радостно пропускает PR. Выхода два: либо генерировать серверные интерфейсы и модели из OpenAPI (Schema-First через <code>oapi-codegen</code>), либо гонять в CI валидатор ответов <code>kin-openapi</code> + Schemathesis на каждый эндпоинт.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Удаление поля в Protobuf без директивы <code>reserved</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Разработчик удаляет старое поле <code>string coupon = 7;</code>, просит обойти правило <code>buf breaking</code>, а через полгода другой инженер заводит <code>int64 warehouse_id = 7;</code>. Старые сообщения в Kafka или старые сервисы всё ещё шлют байты строки под тегом 7 — декодер читает мусор или валится с ошибкой протокола. Всегда закрепляйте номер и имя удалённого поля директивой <code>reserved 7; reserved "coupon";</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Семантический breaking change при неизменной схеме</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Поле <code>price</code> остаётся типом <code>integer</code>, но вчера сервис отдавал рубли, а сегодня перешёл на копейки. Или <code>GET /orders</code> раньше сортировал по дате создания, а стал сортировать по <code>updated_at</code>. Статический diff схемы тут бессилен — он видит только форму данных, а не смысл. Семантику защищают интеграционные тесты поведения и версионирование поля (новое поле <code>price_minor_units</code> вместо скрытого переопределения старого).</p>
          </div>
        </div>
      </div>

      <div class="widget-card" id="c13ToolsTabsWidget" style="margin-top: 22px;">
        <div class="widget-header">
          <div>
            <div class="widget-title">Зоны ответственности инструментов контрактного контроля</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы увидеть, где работает каждый инструмент и что остаётся за его границами</div>
          </div>
          <span class="badge badge-violet">OpenAPI · Protobuf · Fuzz</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="oasdiff">oasdiff (OpenAPI)</button>
            <button type="button" class="tab-btn" data-tab="buf">buf (Protobuf / gRPC)</button>
            <button type="button" class="tab-btn" data-tab="schemathesis">Schemathesis (Runtime)</button>
          </div>

          <div class="tab-panel active" data-panel="oasdiff">
            <p><strong>Что ловит за 2 секунды:</strong> удаление эндпоинтов и полей ответа, сужение форматов и диапазонов, добавление <code>required</code> в запрос, смену HTTP-кодов и типов JSON в OpenAPI 3.x.</p>
            <p><strong>Слепая зона:</strong> не запускает ваш Go-код. Если хендлер отдаёт структуру, которая не совпадает с <code>openapi.yaml</code>, <code>oasdiff</code> об этом не узнает без кодогенерации или runtime-валидатора.</p>
          </div>

          <div class="tab-panel" data-panel="buf">
            <p><strong>Что ловит за 1 секунду:</strong> нарушения бинарной и кодовой совместимости Protobuf (смена номера тега, изменение типа поля, удаление enum-значения, смена пакета), плюс <code>buf lint</code> держит единый стиль контрактов всей компании.</p>
            <p><strong>Слепая зона:</strong> не проверяет бизнес-инварианты и не гарантирует, что логика заполнения полей в сервере осталась прежней.</p>
          </div>

          <div class="tab-panel" data-panel="schemathesis">
            <p><strong>Что ловит в рантайме:</strong> реальные 500-е ошибки на крайних входах, несовпадение живого JSON-ответа с OpenAPI-схемой, незадокументированные статусы ошибок и отсутствие валидации на сервере.</p>
            <p><strong>Слепая зона:</strong> требует поднятого сервиса и тестовой БД (или изолированного стенда), работает 20–120 секунд и может мусорить в базе, если не изолировать данные.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое реально защищает клиентов и соседние сервисы от поломки контракта.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: «Симуляция сломанного PR» на своём API</div>
        <p>Возьмите любой <code>openapi.yaml</code> или <code>.proto</code> вашего проекта. Локально внесите три скрытые поломки: сделайте одно поле запроса обязательным, переименуйте поле в ответе и поменяйте числовой тип на строковый. Прогоните <code>oasdiff breaking</code> или <code>buf breaking --against '.git#branch=main'</code>. Убедитесь, что инструмент поймал все три ошибки и вернул ненулевой exit code, который остановит CI. Откатите тестовую правку и запишите в заметки, есть ли в вашем репозитории проверка реальных ответов на дрейф от спеки.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Buf Documentation — Breaking Change Detection &amp; Style Guide</strong> — подробная спецификация правил <code>FILE</code>, <code>PACKAGE</code>, <code>WIRE</code> и <code>WIRE_JSON</code> для Protobuf.</li>
        <li><strong>oasdiff Documentation — OpenAPI Breaking Changes Reference</strong> — каталог из сотен проверок обратной совместимости REST-контрактов в CI.</li>
        <li><strong>Schemathesis Documentation — Property-Based API Testing</strong> — методика генерации негативных и stateful-сценариев по OpenAPI и GraphQL.</li>
        <li><strong>Google API Improvement Proposals (AIP-180: Backwards Compatibility)</strong> — инженерный стандарт совместимости публичных REST и gRPC интерфейсов.</li>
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

    /* 1. Interactive Pipeline SVG Diagram */
    const pipelineNodes = {
      spec: {
        title: '1. Правка контракта (openapi.yaml / .proto)',
        badge: 'Источник истины',
        desc: 'Любое изменение внешнего интерфейса начинается со схемы, а не с правки JSON-тегов в Go-структуре. Когда схема правится первой, кодинг-агент и ревьюер сразу видят границу сервиса.',
        leftLabel: 'Главная дисциплина',
        leftVal: 'Новые поля добавляются как опциональные; старые помечаются deprecated и не удаляются в одном релизе с заменой.',
        rightLabel: 'Типичный сбой',
        rightVal: 'Агент правит Go-структуру и фронтенд напрямую, оставляя openapi.yaml устаревшим — все статические проверки слепнут.'
      },
      lint: {
        title: '2. Линтер стиля и гигиены (buf lint / Spectral)',
        badge: '< 1 сек · до сборки',
        desc: 'Линтер проверяет соглашения команды: именование пакетов, префиксы enum с UNSPECIFIED = 0, описание ошибок 4xx/5xx, обязательные поля формата и запрет анонимных вложенных схем.',
        leftLabel: 'Что ловит',
        leftVal: 'Поля без описания типа, enum без нулевого значения, расхождение стилей camelCase/snake_case и забытые схемы ошибок.',
        rightLabel: 'Зачем нужен в эпоху ИИ',
        rightVal: 'Кодинг-агенты часто придумывают локальный стиль под каждый эндпоинт; линтер возвращает их в единый стандарт.'
      },
      diff: {
        title: '3. Автоматический diff против main (oasdiff / buf breaking)',
        badge: '~2 сек · жёсткий PR-гейт',
        desc: 'Сравнивает AST контракта в ветке PR с версией в основной ветке. Останавливает мерж при удалении поля, смене типа, переиспользовании тега Protobuf или добавлении required в запрос.',
        leftLabel: 'Высокая отдача',
        leftVal: 'За две секунды без Docker и базы отсекает 80% случайных поломок мобильных и партнёрских клиентов.',
        rightLabel: 'Что не видит',
        rightVal: 'Семантические правки (рубли → копейки) и дрейф между YAML-спекой и реальным Go-хендлером.'
      },
      codegen: {
        title: '4. Кодогенерация моделей и клиентов (oapi-codegen / protoc)',
        badge: 'Компиляция как тест',
        desc: 'Серверные DTO, роутер и типизированные клиенты (Go/TS) генерируются из схемы. В CI проверяется, что сгенерированный код совпадает с закоммиченным (git diff --exit-code).',
        leftLabel: 'Главный эффект',
        leftVal: 'Невозможно забыть обновить структуру Go после правки контракта — проект просто не скомпилируется.',
        rightLabel: 'Оговорка',
        rightVal: 'Генерация не отменяет проверку null/omitempty и валидацию бизнес-ограничений на реальных запросах.'
      },
      runtime: {
        title: '5. Валидация реальных ответов (kin-openapi в тестах)',
        badge: 'Внутри функциональных тестов',
        desc: 'Обёртка над httptest прогоняет каждый ответ хендлера через валидатор OpenAPI. Проверяются статус-код, заголовки, обязательные поля, типы и отсутствие неожиданных null.',
        leftLabel: 'Что ловит только этот слой',
        leftVal: 'Исчезнувшие из-за omitempty нули, отдачу текста вместо JSON при 404/500 и расхождение ручной спеки с кодом.',
        rightLabel: 'Цена поддержки',
        rightVal: 'Один хелпер на 25 строк, подключённый в базовый test client всего сервиса.'
      },
      fuzz: {
        title: '6. Фаззинг по спеке (Schemathesis)',
        badge: '20–90 сек · PR или nightly',
        desc: 'Автоматически генерирует сотни валидных и намеренно сломанных запросов на базе OpenAPI-схемы и бьёт ими по запущенному тестовому инстансу сервиса.',
        leftLabel: 'Что находит в первую неделю',
        leftVal: 'Паники на отрицательных лимитах, невалидном UTF-8, пустых массивах и незадокументированных кодах ответа.',
        rightLabel: 'Как встроить без боли',
        rightVal: 'Ограничьте --max-examples=30..50 в PR и изолируйте тестовую БД, чтобы фаззинг не ломал параллельные тесты.'
      }
    };

    const inspectorEl = rootEl.querySelector('#contractInspector');
    const svgNodes = rootEl.querySelectorAll('#contractPipelineWidget .svg-node');

    function selectPipelineNode(key) {
      const d = pipelineNodes[key] || pipelineNodes.spec;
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
      n.addEventListener('click', () => selectPipelineNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPipelineNode(n.dataset.node);
        }
      });
    });
    selectPipelineNode('spec');

    /* 2. Interactive Contract Risk Calculator */
    const presets = {
      'internal-spa': { clients: 1, lag: 0, partner: 0, changes: 12, diffGate: false, runtime: false },
      'mobile-fleet': { clients: 8, lag: 120, partner: 20, changes: 8, diffGate: false, runtime: false },
      'public-b2b': { clients: 15, lag: 180, partner: 80, changes: 5, diffGate: true, runtime: false },
      'grpc-mesh': { clients: 12, lag: 10, partner: 0, changes: 18, diffGate: true, runtime: true }
    };

    const clientsInput = rootEl.querySelector('#c13ClientsInput');
    const lagInput = rootEl.querySelector('#c13LagInput');
    const partnerInput = rootEl.querySelector('#c13PartnerInput');
    const changesInput = rootEl.querySelector('#c13ChangesInput');
    const diffGateToggle = rootEl.querySelector('#c13DiffGateToggle');
    const runtimeToggle = rootEl.querySelector('#c13RuntimeToggle');

    const clientsVal = rootEl.querySelector('#c13ClientsVal');
    const lagVal = rootEl.querySelector('#c13LagVal');
    const partnerVal = rootEl.querySelector('#c13PartnerVal');
    const changesVal = rootEl.querySelector('#c13ChangesVal');

    const riskVal = rootEl.querySelector('#c13RiskVal');
    const riskHint = rootEl.querySelector('#c13RiskHint');
    const blastVal = rootEl.querySelector('#c13BlastVal');
    const blastHint = rootEl.querySelector('#c13BlastHint');
    const detectVal = rootEl.querySelector('#c13DetectVal');
    const detectHint = rootEl.querySelector('#c13DetectHint');
    const barsEl = rootEl.querySelector('#c13Bars');
    const verdictEl = rootEl.querySelector('#c13Verdict');
    const presetBtns = rootEl.querySelectorAll('#c13Presets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const clients = Number(clientsInput.value);
      const lag = Number(lagInput.value);
      const partner = Number(partnerInput.value);
      const changes = Number(changesInput.value);
      const hasDiff = diffGateToggle.checked;
      const hasRuntime = runtimeToggle.checked;

      clientsVal.textContent = `${clients} ${pluralRu(clients, ['версия', 'версии', 'версий'])}`;
      lagVal.textContent = `${lag} ${pluralRu(lag, ['день', 'дня', 'дней'])}`;
      partnerVal.textContent = `${partner}%`;
      changesVal.textContent = `${changes} ${pluralRu(changes, ['правка', 'правки', 'правок'])}`;

      // Exposure score (0..100)
      const exposure = clamp(
        Math.round(clients * 2.8 + (lag / 180) * 32 + partner * 0.34 + changes * 0.9),
        8,
        100
      );

      // Risk reduction from CI gates
      let gateFactor = 1.0;
      if (hasDiff) gateFactor *= 0.36;
      if (hasRuntime) gateFactor *= 0.52;

      // Quarterly incident probability (3..95%)
      const quarterlyRisk = clamp(Math.round((18 + exposure * 0.78) * gateFactor), 3, 95);

      // Static protection and runtime drift protection (0..100)
      const staticShield = hasDiff ? 92 : 18;
      const driftShield = hasRuntime ? 88 : hasDiff ? 42 : 12;
      const recoveryScore = clamp(Math.round(100 - (lag / 180) * 65 - partner * 0.25), 10, 96);

      riskVal.textContent = `${quarterlyRisk}%`;
      riskHint.textContent =
        quarterlyRisk <= 20
          ? 'Контролируемый риск на границе'
          : quarterlyRisk <= 50
          ? 'Умеренный риск тихого дрейфа'
          : 'Высокая вероятность сломать клиентов';

      if (exposure >= 68) {
        blastVal.textContent = 'Критический';
        blastHint.textContent = `${clients} ${pluralRu(clients, ['версия', 'версии', 'версий'])}, лаг ${lag} ${pluralRu(lag, ['день', 'дня', 'дней'])}`;
      } else if (exposure >= 36) {
        blastVal.textContent = 'Высокий';
        blastHint.textContent = 'Откат требует координации команд';
      } else {
        blastVal.textContent = 'Низкий';
        blastHint.textContent = 'Клиент обновляется вместе с бэком';
      }

      if (hasDiff && hasRuntime) {
        detectVal.textContent = '~25 сек';
        detectHint.textContent = 'Поймано в PR до мержа';
      } else if (hasDiff) {
        detectVal.textContent = '~2 сек / дрейф в проде';
        detectHint.textContent = 'Дифф схемы в PR, но код не сверяется';
      } else if (hasRuntime) {
        detectVal.textContent = '~40 сек / без diff';
        detectHint.textContent = 'Код совпадает со спекой, но ломает старых';
      } else {
        detectVal.textContent = lag >= 60 ? 'часы — дни' : '~1–4 часа';
        detectHint.textContent = 'Узнаёте от поддержки или из Sentry';
      }

      const rows = [
        { label: 'Защита от breaking diff', val: staticShield, note: `${staticShield}/100` },
        { label: 'Защита от дрейфа кода', val: driftShield, note: `${driftShield}/100` },
        { label: 'Простота отката', val: recoveryScore, note: `${recoveryScore}/100` },
        { label: 'Безопасность квартала', val: 100 - quarterlyRisk, note: `${100 - quarterlyRisk}% без сбоя` }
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
      if (!hasDiff && (clients >= 4 || lag >= 30 || partner >= 20)) {
        verdict = `<strong>Открытая граница:</strong> при ${clients} ${pluralRu(clients, ['активной версии', 'активных версиях', 'активных версиях'])} клиентов и задержке обновления ${lag} ${pluralRu(lag, ['день', 'дня', 'дней'])} отсутствие <code>oasdiff</code> / <code>buf breaking</code> почти гарантирует инцидент (${quarterlyRisk}% за квартал). Включите статический гейт первым шагом — это займёт 20 минут.`;
      } else if (hasDiff && !hasRuntime && changes >= 8) {
        verdict = `<strong>Риск дрейфа спеки и кода:</strong> статический diff уже страхует YAML/Proto, но при ${changes} ${pluralRu(changes, ['правке', 'правках', 'правках'])} в неделю ручная схема быстро разойдётся с реальными ответами Go. Подключите валидацию ответов через <code>kin-openapi</code> или кодогенерацию.`;
      } else if (hasDiff && hasRuntime) {
        verdict = `<strong>Надёжный контрактный контур:</strong> статический PR-гейт ловит несовместимые правки за 2 секунды, а runtime-проверка и Schemathesis подтверждают, что сервер реально соблюдает обещанный формат (риск сбоя снижен до ${quarterlyRisk}%).`;
      } else {
        verdict = `<strong>Базовый сценарий одного клиента:</strong> пока у API ${clients} ${pluralRu(clients, ['потребитель', 'потребителя', 'потребителей'])} и нет внешнего трафика, риск ниже (${quarterlyRisk}%), но при работе с ИИ-агентами даже один 2-секундный гейт экономит часы отладки сломанных полей.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [clientsInput, lagInput, partnerInput, changesInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [diffGateToggle, runtimeToggle].forEach((el) => {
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
        clientsInput.value = p.clients;
        lagInput.value = p.lag;
        partnerInput.value = p.partner;
        changesInput.value = p.changes;
        diffGateToggle.checked = p.diffGate;
        runtimeToggle.checked = p.runtime;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Accordion */
    rootEl.querySelectorAll('#c13TrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 4. Tool Tabs */
    const tabBtns = rootEl.querySelectorAll('#c13ToolsTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#c13ToolsTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 5. Quiz (6 questions, answers covering 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы добавляете новое поле <code>delivery_slot</code> в <code>POST /api/v1/orders</code>. Какой вариант изменения гарантированно НЕ сломает старые мобильные приложения?',
        options: [
          'Сделать <code>delivery_slot</code> обязательным (<code>required</code>) и вернуть 400 всем, кто его не прислал.',
          'Переименовать существующее поле <code>delivery_date</code> в <code>delivery_slot</code> и обновить OpenAPI.',
          'Добавить <code>delivery_slot</code> как опциональное поле с безопасным поведением по умолчанию, если клиент его не передал.',
          'Сделать поле обязательным только по чётным часам через фича-флаг.'
        ],
        answer: 2,
        explanation: 'Требования к входящему запросу нельзя ужесточать без новой версии эндпоинта. Опциональное поле со значением по умолчанию сохраняет обратную совместимость со всеми старыми клиентами.'
      },
      {
        q: '2. В Protobuf-сообщении <code>Order</code> нужно убрать устаревшее поле <code>string coupon_code = 6;</code>. Как оформить правку, чтобы не повредить данные через полгода?',
        options: [
          'Удалить поле и сразу добавить <code>reserved 6;</code> и <code>reserved "coupon_code";</code>, чтобы никто не занял этот тег и имя повторно.',
          'Удалить поле и сразу перенести номер 6 на новое поле <code>int64 warehouse_id = 6;</code>, чтобы номера шли подряд.',
          'Оставить номер 6 свободным без <code>reserved</code> — <code>protoc</code> сам запомнит удалённые номера.',
          'Переименовать файл <code>order.proto</code> в <code>order_v2.proto</code> без изменения пакета.'
        ],
        answer: 0,
        explanation: 'В бинарном формате Protobuf поля идентифицируются числовым тегом. Повторное использование тега другим типом приводит к тихой порче данных при чтении старых сообщений. Директива reserved защищает тег на уровне компиляции.'
      },
      {
        q: '3. В репозитории настроен строгий <code>oasdiff breaking</code> в CI, но в продакшене клиент всё равно упал: сервер начал отдавать поле <code>amount</code> как строку вместо числа. Почему <code>oasdiff</code> пропустил этот PR?',
        options: [
          '<code>oasdiff</code> не умеет проверять смену типа с <code>integer</code> на <code>string</code>.',
          '<code>oasdiff</code> работает только для GraphQL-схем.',
          'Утилита пропускает изменения, сделанные в пятницу.',
          'Разработчик изменил Go-структуру и сериализацию в коде, не обновив ручной файл <code>openapi.yaml</code> — статический diff видел два одинаковых YAML.'
        ],
        answer: 3,
        explanation: 'oasdiff сравнивает только файлы спецификации. Чтобы поймать дрейф между кодом и спекой, нужна либо кодогенерация моделей из OpenAPI, либо валидация реальных ответов хендлера (kin-openapi / Schemathesis).'
      },
      {
        q: '4. В Go-структуре ответа стоял тег <code>json:"discount_cents,omitempty"</code>, а в OpenAPI поле <code>discount_cents</code> указано в <code>required</code>. На каком сценарии сломается строгий клиент?',
        options: [
          'Когда скидка больше 1000 копеек.',
          'Когда скидка равна <code>0</code>: Go опустит поле при сериализации, и ответ нарушит контракт <code>required</code>.',
          'Когда в запросе передан заголовок <code>Accept-Encoding: gzip</code>.',
          'Только при использовании HTTP/2.'
        ],
        answer: 1,
        explanation: 'В encoding/json тег omitempty скрывает нулевые значения (0, false, пустую строку). Для обязательных полей ответа omitempty использовать нельзя.'
      },
      {
        q: '5. Какую уникальную пользу даёт прогон Schemathesis в CI поверх обычных функциональных тестов на 5–10 ручных кейсов?',
        options: [
          'Автоматически генерирует десятки граничных и невалидных входов по OpenAPI-спеке, находя необработанные 500, незадокументированные 4xx и дрейф схемы ответа.',
          'Полностью заменяет тестирование бизнес-логики и расчёта налогов.',
          'Проверяет скорость рендеринга CSS в браузере.',
          'Гарантирует отсутствие гонок в PostgreSQL.'
        ],
        answer: 0,
        explanation: 'Schemathesis работает как property-based фаззер границы API: проверяет, что сервис не падает с 500 и соблюдает собственную схему на входах, которые человек обычно не выписывает вручную.'
      },
      {
        q: '6. Вы меняете смысл поля <code>price</code> в ответе с рублей на копейки, оставляя тип <code>integer</code>. Что скажет <code>oasdiff breaking</code> и как правильно выкатить такое изменение?',
        options: [
          '<code>oasdiff</code> автоматически пересчитает валюту и заблокирует PR.',
          'Можно смело менять единицы измерения, если дописать комментарий в Swagger UI.',
          '<code>oasdiff</code> пропустит правку, потому что форма схемы не изменилась; безопасно добавить новое поле <code>price_minor_units</code> и вывести старое через deprecation.',
          'Нужно просто удалить поле <code>price</code> без замены.'
        ],
        answer: 2,
        explanation: 'Смена единиц измерения — семантический breaking change, невидимый для структурного diff. Единственный безопасный путь — ввести новое поле с явной семантикой и мигрировать клиентов постепенно.'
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
