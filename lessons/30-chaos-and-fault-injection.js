window.QA_LESSONS['30-chaos-and-fault-injection'] = {
  lead: 'Сервис редко умирает от мгновенного отказа соседа с кодом 500 — куда опаснее зависимость, которая начинает отвечать 4 секунды вместо 15 миллисекунд. Разбираем дисциплину Chaos Engineering, инъекцию сетевых сбоев через Toxiproxy в Go-тестах, математику шторма ретраев и проверку failover базы данных.',
  html: `
    <section class="lesson-section">
      <h2 id="why-chaos">Зачем ломать сервис намеренно: гипотеза устойчивого состояния</h2>
      <p>В учебниках микросервисы падают чисто: сокет мгновенно закрывается с <code>ECONNREFUSED</code>, и код сразу переходит на запасную ветку. В реальном продакшене отказы почти всегда «серые» (gray failures). Redis не падает, а начинает отвечать 1.8 секунды из-за свопа. Партнёрский шлюз принимает TCP-соединение и молчит до бесконечности. У первичного узла PostgreSQL меняется лидер, а пул соединений в Go продолжает посылать запросы в старый read-only инстанс.</p>
      <p><strong>Chaos Engineering</strong> — это не случайное выключение подов в пятницу вечером. По определению из <em>Principles of Chaos Engineering</em>, это контролируемый эксперимент над системой, построенный по научному методу:</p>
      <ol>
        <li><strong>Зафиксировать устойчивое состояние (Steady State):</strong> конкретные метрики на входе (например, оформление заказов &ge; 99.5% успеха, <code>p99 &lt; 400 мс</code>), а не внутреннее здоровье зависимостей.</li>
        <li><strong>Сформулировать проверяемую гипотезу:</strong> «если Redis рекомендаций станет отвечать с задержкой 2 секунды, чекаут пропустит блок рекомендаций через 80 мс и продолжит оформлять заказы с тем же SLO».</li>
        <li><strong>Внести минимальный контролируемый сбой (Fault Injection):</strong> через Toxiproxy на стенде или сетевую политику на одном канареечном поде, с готовой кнопкой мгновенного отката (kill-switch).</li>
        <li><strong>Сравнить метрики и закрыть найденную дыру:</strong> если чекаут начал отдавать 500 из-за вспомогательного кэша — вы нашли каскадный отказ до того, как его нашли клиенты.</li>
      </ol>

      <div class="callout callout-accent">
        <div class="callout-title">Главный сдвиг мышления</div>
        <p>Пока вы не проверяли таймаут, Circuit Breaker и деградацию кэша под реальной сетевой задержкой, считайте, что их в коде нет. У половины сервисов в проде настроен таймаут на уровне <code>http.Client</code>, но забыт <code>DialContext</code>, либо контекст не проброшен в драйвер Redis — и один «задумавшийся» второстепенный сервис за 30 секунд съедает все горутины и пулы главного пути.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="blast-radius-map">Карта точек отказа распределённого сервиса</h2>
      <p>У каждого исходящего ребра в архитектуре свой характер поломки и своя допустимая реакция. Нажмите на любой узел или связь на схеме ниже, чтобы увидеть, какой сбой туда стоит вносить в тестах и как обязан вести себя ваш Go-сервис.</p>

      <div class="widget-card" id="chaosMapWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Точки инъекции сбоев в типовом Go-сервисе</div>
            <div class="widget-subtitle">Выберите узел кликом или клавишей Enter — инспектор покажет сценарий сбоя и критерий прохождения теста</div>
          </div>
          <span class="badge badge-cobalt">Fault Injection Map</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 250" role="img" aria-label="Схема точек инъекции сбоев между API Gateway, Go-сервисом, Redis, PostgreSQL, внешним PSP и Kafka">
              <defs>
                <marker id="qa30Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="222" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">TOXIPROXY НА КАЖДОЙ СЕТЕВОЙ ГРАНИЦЕ (ЗАДЕРЖКА, ОБРЫВ TCP, СРЕЗ ПОЛОСЫ, FAILOVER)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="168" y1="128" x2="210" y2="128" marker-end="url(#qa30Arrow)" />
                <line class="svg-arrow" x1="398" y1="106" x2="460" y2="72" marker-end="url(#qa30Arrow)" />
                <line class="svg-arrow" x1="398" y1="122" x2="460" y2="128" marker-end="url(#qa30Arrow)" />
                <line class="svg-arrow" x1="398" y1="142" x2="460" y2="188" marker-end="url(#qa30Arrow)" />
                <line class="svg-arrow" x1="616" y1="128" x2="646" y2="128" marker-end="url(#qa30Arrow)" />
              </g>

              <g class="svg-node" data-node="gateway" tabindex="0">
                <rect x="26" y="94" width="142" height="68" rx="10" />
                <text class="node-label" x="97" y="124" text-anchor="middle">API Gateway</text>
                <text class="node-sub" x="97" y="143" text-anchor="middle">таймаут · 429/503</text>
              </g>

              <g class="svg-node active" data-node="service" tabindex="0">
                <rect x="212" y="90" width="186" height="76" rx="10" />
                <text class="node-label" x="305" y="122" text-anchor="middle">Checkout Service (Go)</text>
                <text class="node-sub" x="305" y="141" text-anchor="middle">пулы · bulkhead · CB</text>
              </g>

              <g class="svg-node" data-node="redis" tabindex="0">
                <rect x="462" y="44" width="154" height="52" rx="10" />
                <text class="node-label" x="539" y="67" text-anchor="middle">Redis (кэш)</text>
                <text class="node-sub" x="539" y="84" text-anchor="middle">latency 2s · reset</text>
              </g>

              <g class="svg-node" data-node="postgres" tabindex="0">
                <rect x="462" y="104" width="154" height="52" rx="10" />
                <text class="node-label" x="539" y="127" text-anchor="middle">PostgreSQL</text>
                <text class="node-sub" x="539" y="144" text-anchor="middle">failover · pool full</text>
              </g>

              <g class="svg-node" data-node="psp" tabindex="0">
                <rect x="462" y="164" width="154" height="52" rx="10" />
                <text class="node-label" x="539" y="187" text-anchor="middle">Внешний PSP / API</text>
                <text class="node-sub" x="539" y="204" text-anchor="middle">blackhole · 429/502</text>
              </g>

              <g class="svg-node" data-node="replica" tabindex="0">
                <rect x="648" y="96" width="106" height="68" rx="10" />
                <text class="node-label" x="701" y="126" text-anchor="middle">Kafka /</text>
                <text class="node-sub" x="701" y="145" text-anchor="middle">Outbox lag</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="chaosMapInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="toxiproxy-go">Инъекция сбоев в интеграционных тестах: Toxiproxy на Go</h2>
      <p>Чтобы проверять сетевые сбои в каждом PR, не нужен отдельный хаос-кластер. <strong>Toxiproxy</strong> от Shopify — лёгкий TCP-прокси, который поднимается рядом с Redis или PostgreSQL (в том числе через Testcontainers) и управляется по HTTP прямо из Go-теста. Вы направляете клиент приложения в порт прокси и на лету вешаете «токсины»: задержку с джиттером, обрыв соединения <code>reset_peer</code>, ограничение скорости байт/сек или обрезание пакета посреди ответа (<code>limit_data</code>).</p>

      <pre><code>func TestCatalogDegradesGracefullyWhenRedisStalls(t *testing.T) {
    ctx := context.Background()
    // В тестовом окружении сервис подключён к Redis через Toxiproxy (:26379 -&gt; redis:6379)
    toxi := toxiproxy.NewClient(env.ToxiproxyAPI)
    redisProxy, err := toxi.Proxy("redis_cache")
    require.NoError(t, err)
    t.Cleanup(func() {
        _ = redisProxy.RemoveToxic("slow_redis")
        _ = redisProxy.Enable()
    })

    // 1. Впрыскиваем «серый» отказ: Redis отвечает 2 000 мс (выше нашего таймаута 80 мс)
    _, err = redisProxy.AddToxic("slow_redis", "latency", "downstream", 1.0, toxiproxy.Attributes{
        "latency": 2000,
        "jitter":  250,
    })
    require.NoError(t, err)

    // 2. Главный путь обязан отдать 200 из БД и уложиться в бюджет времени (&lt; 300 мс)
    start := time.Now()
    resp, err := env.HTTPClient.Get(env.BaseURL + "/api/v1/items/sku-42")
    elapsed := time.Since(start)
    require.NoError(t, err)
    defer resp.Body.Close()

    require.Equal(t, http.StatusOK, resp.StatusCode)
    require.Less(t, elapsed, 300*time.Millisecond, "кэш не должен блокировать основной путь")

    // 3. Проверка восстановления: снимаем токсин и убеждаемся, что кэш снова используется
    require.NoError(t, redisProxy.RemoveToxic("slow_redis"))
    require.Eventually(t, func() bool {
        return env.Metrics.CacheHitsDelta() &gt; 0
    }, 3*time.Second, 100*time.Millisecond, "клиент не восстановился после снятия задержки")
}</code></pre>

      <p>Обратите внимание на третью часть теста — <strong>проверку восстановления</strong>. Очень частый баг после хаос-тестов: сервис красиво открыл Circuit Breaker или пометил пул битым во время сбоя, но когда зависимость ожила, так и остался в режиме деградации до ручного рестарта пода. Тест обязан проверять оба перехода: вход в деградацию и автоматический выход из неё.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Токсин Toxiproxy</th>
              <th>Что имитирует в продакшене</th>
              <th>Что проверяет тест</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">latency (+ jitter)</td>
              <td>Перегруженный Redis, пауза GC, межзонная деградация сети.</td>
              <td>Реальное срабатывание контекстного таймаута и отсечение хвоста.</td>
            </tr>
            <tr>
              <td class="mono">reset_peer</td>
              <td>Внезапный TCP RST: OOMKill пода БД или сброс балансировщиком.</td>
              <td>Переподключение пула и идемпотентность ретрая без дублей.</td>
            </tr>
            <tr>
              <td class="mono">timeout (0 ms)</td>
              <td>«Чёрная дыра»: пакеты уходят в никуда, FIN/RST не приходит.</td>
              <td>Что горутины не висят вечно (наличие <code>ReadTimeout</code> / <code>context.WithTimeout</code>).</td>
            </tr>
            <tr>
              <td class="mono">limit_data / slicer</td>
              <td>Обрыв ответа на середине JSON или фрагментация пакетов.</td>
              <td>Корректная обработка <code>io.ErrUnexpectedEOF</code> без паники и битого кэша.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Чтобы эти тесты реально проходили, сетевой клиент в Go нужно настраивать с раздельными бюджетами на каждый этап TCP/HTTP-обмена, а не полагаться на один общий дедлайн или пустой <code>http.DefaultClient</code>:</p>

      <pre><code>var outboundClient = &amp;http.Client{
    Timeout: 800 * time.Millisecond, // общий потолок на попытку с чтением тела
    Transport: &amp;http.Transport{
        DialContext:           (&amp;net.Dialer{Timeout: 150 * time.Millisecond, KeepAlive: 30 * time.Second}).DialContext,
        TLSHandshakeTimeout:   200 * time.Millisecond,
        ResponseHeaderTimeout: 400 * time.Millisecond, // отсекает «задумавшийся» upstream до тела
        MaxIdleConnsPerHost:   64,
        IdleConnTimeout:       60 * time.Second,
    },
}</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="cascade-failure-lab">Лаборатория: симулятор каскадного отказа и шторма ретраев</h2>
      <p>Неосторожные ретраи превращают кратковременную просадку соседа в полноценный DDoS по собственной инфраструктуре. Если зависимость замедлилась, клиент бьётся в таймаут и повторяет запрос 3 раза, а впереди ещё стоит API Gateway со своими 2 ретраями — входящая нагрузка на больной сервис вырастает в <code>4 × 3 = 12</code> раз. Попробуйте разные комбинации таймаута, ретраев и защитных паттернов ниже.</p>

      <div class="widget-card" id="chaosCascadeWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор шторма ретраев и насыщения воркеров</div>
            <div class="widget-subtitle">Как таймаут, ретраи, Circuit Breaker и Exponential Backoff влияют на выживаемость сервиса</div>
          </div>
          <span class="badge badge-accent">Cascade Failure Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="chaosPresets">
            <button type="button" class="preset-btn active" data-preset="normal">Штатная работа</button>
            <button type="button" class="preset-btn" data-preset="retry-storm">Шторм ретраев (нет CB)</button>
            <button type="button" class="preset-btn" data-preset="blackhole">«Чёрная дыра» + длинный таймаут</button>
            <button type="button" class="preset-btn" data-preset="resilient">С Circuit Breaker и жёстким бюджетом</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Входящий поток к вашему сервису</span>
                <span class="calc-field-val" id="cRpsVal">200 RPS</span>
              </span>
              <input type="range" id="cRpsInput" min="50" max="1000" step="50" value="200" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Текущая задержка больной зависимости</span>
                <span class="calc-field-val" id="cDepLatVal">150 мс</span>
              </span>
              <input type="range" id="cDepLatInput" min="50" max="3000" step="50" value="150" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Таймаут одной попытки клиента</span>
                <span class="calc-field-val" id="cTimeoutVal">500 мс</span>
              </span>
              <input type="range" id="cTimeoutInput" min="200" max="5000" step="100" value="500" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Число ретраев при ошибке/таймауте</span>
                <span class="calc-field-val" id="cRetriesVal">1 ретрай</span>
              </span>
              <input type="range" id="cRetriesInput" min="0" max="5" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Пул воркеров / слотов конкурентности (Bulkhead)</span>
                <span class="calc-field-val" id="cWorkersVal">300 слотов</span>
              </span>
              <input type="range" id="cWorkersInput" min="50" max="1000" step="50" value="300" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="cbToggle" checked />
              <span>Circuit Breaker (размыкает цепь при &gt;50% отказов)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="jitterToggle" checked />
              <span>Retry Budget (не более 15% доп. трафика) + Jitter</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Усиление нагрузки на соседа</div>
              <div class="metric-value" id="ampVal">1.0×</div>
              <div class="metric-hint" id="ampHint">Без шторма ретраев</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Занятые слоты воркеров</div>
              <div class="metric-value" id="slotsVal">30 / 300</div>
              <div class="metric-hint" id="slotsHint">Свободно 90% пула</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Судьба главного сервиса</div>
              <div class="metric-value" id="statusVal">Стабилен</div>
              <div class="metric-hint" id="statusHint">Каскадного отказа нет</div>
            </div>
          </div>

          <div class="bar-rows" id="chaosBars"></div>
          <div class="calc-verdict" id="chaosVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="db-failover-and-pools">Проверка failover БД, пулов соединений и изоляции (Bulkhead)</h2>
      <p>Три сбоя, которые регулярно кладут зрелые Go-сервисы, относятся не к бизнес-коду, а к поведению клиентских драйверов и сетевых пулов. Переключите вкладки ниже, чтобы разобрать сценарий проверки для каждого из них.</p>

      <div class="widget-card" id="chaosScenariosTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три обязательных сценария хаос-проверки</div>
            <div class="widget-subtitle">Что именно проверять на Redis, PostgreSQL и медленных внешних API</div>
          </div>
          <span class="badge badge-violet">Degradation Patterns</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="pg-failover">PostgreSQL Primary Failover</button>
            <button type="button" class="tab-btn" data-tab="redis-down">Зависший Redis и Stampede</button>
            <button type="button" class="tab-btn" data-tab="bulkhead">Bulkhead для внешнего API</button>
          </div>

          <div class="tab-panel active" data-panel="pg-failover">
            <p>При переключении лидера в Patroni/Managed Postgres старый primary переходит в режим <code>read-only</code> (или обрывает TCP), а DNS начинает указывать на новый узел. Частая проблема в <code>pgxpool</code> и <code>database/sql</code> — старые соединения продолжают жить в пуле и возвращать <code>cannot execute UPDATE in a read-only transaction</code> минутами после failover.</p>
            <ul>
              <li><strong>Что тестировать:</strong> на тестовом кластере (или через прокси с переключением upstream) инициируйте switchover под ровным фоновым потоком 50 RPS.</li>
              <li><strong>Критерий успеха:</strong> ошибки записи длятся не дольше окна переключения (обычно 5–15 секунд), после чего <code>pgxpool</code> сам пересоздаёт соединения (проверяйте <code>target_session_attrs=read-write</code> и <code>MaxConnLifetime</code>), а сервис выходит на 0% ошибок без перезапуска подов.</li>
            </ul>
          </div>

          <div class="tab-panel" data-panel="redis-down">
            <p>Отключение кэша проверяет сразу две вещи: не блокирует ли медленный Redis запросы (таймаут должен быть коротким — 30–100 мс) и не положит ли мгновенный вал промахов (Cache Stampede) базу данных за спиной кэша.</p>
            <ul>
              <li><strong>Что тестировать:</strong> закройте порт Redis через <code>redisProxy.Disable()</code> под нагрузкой 200 RPS на горячие ключи.</li>
              <li><strong>Критерий успеха:</strong> запросы сворачиваются через <code>singleflight.Group</code> (в БД идёт 1 запрос на горячий ключ вместо 200 параллельных), а некритичные блоки (рекомендации, бейджи) деградируют до пустого списка без 500-й ошибки.</li>
            </ul>
          </div>

          <div class="tab-panel" data-panel="bulkhead">
            <p>Если один и тот же <code>http.Transport</code> и общий пул воркеров обслуживают быстрый платёжный путь и медленный сервис выгрузки PDF, зависание PDF заблокирует оплаты. Паттерн <strong>Bulkhead</strong> (переборки, как на корабле) ограничивает максимум одновременных вызовов к каждой зависимости отдельным семафором.</p>
            <ul>
              <li><strong>Что тестировать:</strong> затормозите сервис выгрузки PDF до 5 секунд через Toxiproxy и параллельно шлите запросы на создание заказа.</li>
              <li><strong>Критерий успеха:</strong> ручка PDF быстро отдаёт <code>503</code> при заполнении своего семафора (например, 20 слотов), а p99 создания заказов не меняется ни на миллисекунду.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="game-day-protocol">Минимальный Game Day и четыре ловушки хаос-инженерии</h2>
      <p>Небольшой продуктовой команде не нужен Chaos Monkey в продакшене с первого дня. Начните с 45-минутного <strong>Game Day</strong> раз в квартал на staging-стенде под синтетической нагрузкой k6: один инженер вносит согласованный сбой (остановка реплики, задержка Redis, падение консьюмера Kafka), второй смотрит на дашборды и алерты, а команда проверяет, сработали ли runbook-и и автовосстановление. Ниже — ошибки, которые обесценивают такие учения.</p>

      <div class="accordion-list" id="chaosTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ошибка 1. Ломать прод без наблюдаемости и кнопки мгновенного отката</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если у вас нет дашборда с RED-метриками в реальном времени и команды, которая за 2 секунды снимает инжектированный сбой, вы не ставите эксперимент — вы создаёте инцидент вслепую. Любой хаос-сценарий начинается с проверки kill-switch и автоматического TTL токсина (например, самоотключение через 5 минут).</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 2. Забывать про скрытые ретраи внутри SDK и сервис-меша</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Инженер честно убрал ретраи в своём Go-клиенте, но забыл, что <code>aws-sdk</code> по умолчанию делает 3 ретрая, Istio/Envoy добавляет ещё 2, а фронтенд-библиотека React Query повторяет запрос 3 раза. В сумме один сбой превращается в шторм из 24 попыток. Перед тестом составьте карту всех слоёв, где настроены ретраи и таймауты: внешний таймаут всегда должен быть больше внутреннего.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 3. Проводить Game Day на пустом стенде без фонового трафика</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Выключение Redis при 0.1 RPS пройдёт незаметно: одиночный запрос спокойно сходит в PostgreSQL. Каскадные отказы, исчерпание пулов и блокировки рождаются только под реальным конкурентным потоком. Во время учений всегда держите фоновый k6-трафик на уровне 50–100% от рабочего пика.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ошибка 4. Не превращать найденную поломку в постоянный автотест</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если Game Day показал, что зависший сервис рекомендаций роняет главную страницу, мало просто починить таймаут. Добавьте тест с Toxiproxy в CI, иначе через три месяца новый разработчик или ИИ-агент заменит <code>http.Client</code> на <code>http.DefaultClient</code> без таймаутов — и проблема тихо вернётся.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Разберите шесть практических ситуаций с отказами зависимостей, ретраями и пулами соединений.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: аудит одной зависимости через «серый» отказ</div>
        <p>Выберите в вашем сервисе одну некритичную зависимость (кэш, рекомендации, аналитический сервис, обогащение профиля). Проверьте по коду: какой у неё реальный таймаут (включая <code>Dial</code> и чтение тела), сколько слоёв делают ретраи и что вернёт ваш хендлер, если зависимость будет молчать 3 секунды. Зафиксируйте в заметках гипотезу устойчивого состояния и план одного Toxiproxy-теста для CI.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Shopify — Toxiproxy: A TCP Proxy to Simulate Network and System Conditions</strong> — документация и Go-клиент для детерминированной инъекции сетевых сбоев в интеграционных тестах.</li>
        <li><strong>Principles of Chaos Engineering (principlesofchaos.org)</strong> — базовый стандарт постановки хаос-экспериментов: steady state, гипотеза, ограничение радиуса поражения и автоматизация.</li>
        <li><strong>Michael Nygard — «Release It! Design and Deploy Production-Ready Software» (2nd ed.)</strong> — паттерны стабильности: таймауты, Circuit Breaker, Bulkhead и разбор каскадных отказов.</li>
        <li><strong>Casey Rosenthal, Nora Jones — «Chaos Engineering: System Resiliency in Practice» (O'Reilly)</strong> — практика проведения Game Days и культура проверки отказоустойчивости.</li>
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

    /* 1. Interactive Chaos Map SVG */
    const chaosNodes = {
      gateway: {
        title: 'API Gateway / Ingress (внешний периметр)',
        badge: 'Load Shedding · Rate Limit',
        desc: 'Первая линия защиты от перегрузки. Проверяет, что общий таймаут на входе согласован с таймаутами бэкенда, а при переполнении очередей клиент получает быстрый 429/503 вместо минутного зависания.',
        leftLabel: 'Что инжектировать',
        leftVal: 'Обрыв соединения со стороны клиента до ответа (context.Canceled) и всплеск трафика сверх квоты.',
        rightLabel: 'Ожидаемое поведение',
        rightVal: 'Отмена контекста сразу прерывает тяжёлый SQL-запрос в Go, не сжигая CPU впустую.'
      },
      service: {
        title: 'Checkout Service (Go-процесс, пулы и Bulkhead)',
        badge: 'Ядро эксперимента',
        desc: 'Главная цель — подтвердить, что отказ одной второстепенной зависимости не исчерпывает общий пул горутин, файловых дескрипторов и соединений БД у критичного пути.',
        leftLabel: 'Что проверять',
        leftVal: 'Изоляцию семафоров (Bulkhead), состояние Circuit Breaker, отсутствие утечки горутин и корректный graceful shutdown по SIGTERM.',
        rightLabel: 'Типичный провал',
        rightVal: 'Использование http.DefaultClient (таймаут = бесконечность) вешает тысячи горутин при первом же обрыве сети.'
      },
      redis: {
        title: 'Redis (кэш и сессии)',
        badge: 'Toxiproxy: latency 2s / disable',
        desc: 'Кэш обязан ускорять систему, но никогда не должен становиться единой точкой отказа для чтения каталога или оформления заказа.',
        leftLabel: 'Что инжектировать',
        leftVal: 'Задержку 2 000 мс (хуже, чем полный отказ!), обрыв reset_peer и 100% недоступность на 60 секунд.',
        rightLabel: 'Ожидаемое поведение',
        rightVal: 'Таймаут 50–100 мс, сворачивание параллельных запросов через singleflight и автоматический возврат на кэш после снятия сбоя.'
      },
      postgres: {
        title: 'PostgreSQL (основное хранилище)',
        badge: 'Failover · Pool Exhaustion',
        desc: 'Проверяется поведение при переключении primary/standby, блокировке горячих строк и кратковременном сетевом разрыве.',
        leftLabel: 'Что инжектировать',
        leftVal: 'Переключение лидера (switchover), задержку 800 мс на сети к БД и обрыв активных TCP-сессий.',
        rightLabel: 'Ожидаемое поведение',
        rightVal: 'Пул быстро сбрасывает мёртвые и read-only соединения, запись восстанавливается за 10–15 секунд без ручного рестарта подов.'
      },
      psp: {
        title: 'Внешний платёжный шлюз / партнёрское API',
        badge: 'Blackhole · 429 · Broken JSON',
        desc: 'Самая непредсказуемая граница: чужой сервис может зависнуть на 60 секунд, вернуть HTML от Cloudflare вместо JSON или ответить 429 без заголовка Retry-After.',
        leftLabel: 'Что инжектировать',
        leftVal: 'Blackhole (timeout=0), обрыв тела ответа (limit_data), серии 502/429 и медленную отдачу по 10 байт/сек.',
        rightLabel: 'Ожидаемое поведение',
        rightVal: 'Ограниченный бюджет ретраев только для идемпотентных вызовов, Circuit Breaker и сохранённый статус pending для последующей сверки.'
      },
      replica: {
        title: 'Kafka / Outbox и асинхронные очереди',
        badge: 'Broker Down · Consumer Lag',
        desc: 'Если брокер Kafka недоступен 5 минут, синхронное создание заказа через Transactional Outbox не должно падать — события копятся в таблице и уезжают после восстановления.',
        leftLabel: 'Что инжектировать',
        leftVal: 'Отключение брокера на 2 минуты, ребалансировку консьюмера посреди обработки пачки и повторную доставку того же offset.',
        rightLabel: 'Ожидаемое поведение',
        rightVal: 'Нулевая потеря событий, отсутствие дублей за счёт идемпотентности и плавное разгребание лага без OOM.'
      }
    };

    const inspectorEl = rootEl.querySelector('#chaosMapInspector');
    const svgNodes = rootEl.querySelectorAll('#chaosMapWidget .svg-node');

    function selectChaosNode(key) {
      const d = chaosNodes[key] || chaosNodes.service;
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
      n.addEventListener('click', () => selectChaosNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectChaosNode(n.dataset.node);
        }
      });
    });
    selectChaosNode('service');

    /* 2. Interactive Cascade Failure & Retry Storm Simulator */
    const presets = {
      normal: { rps: 200, depLat: 150, timeout: 500, retries: 1, workers: 300, cb: true, jitter: true },
      'retry-storm': { rps: 400, depLat: 1800, timeout: 1000, retries: 4, workers: 250, cb: false, jitter: false },
      blackhole: { rps: 300, depLat: 3000, timeout: 4000, retries: 2, workers: 200, cb: false, jitter: false },
      resilient: { rps: 600, depLat: 2200, timeout: 400, retries: 2, workers: 350, cb: true, jitter: true }
    };

    const rpsInput = rootEl.querySelector('#cRpsInput');
    const depLatInput = rootEl.querySelector('#cDepLatInput');
    const timeoutInput = rootEl.querySelector('#cTimeoutInput');
    const retriesInput = rootEl.querySelector('#cRetriesInput');
    const workersInput = rootEl.querySelector('#cWorkersInput');
    const cbToggle = rootEl.querySelector('#cbToggle');
    const jitterToggle = rootEl.querySelector('#jitterToggle');

    const rpsVal = rootEl.querySelector('#cRpsVal');
    const depLatVal = rootEl.querySelector('#cDepLatVal');
    const timeoutVal = rootEl.querySelector('#cTimeoutVal');
    const retriesVal = rootEl.querySelector('#cRetriesVal');
    const workersVal = rootEl.querySelector('#cWorkersVal');

    const ampVal = rootEl.querySelector('#ampVal');
    const ampHint = rootEl.querySelector('#ampHint');
    const slotsVal = rootEl.querySelector('#slotsVal');
    const slotsHint = rootEl.querySelector('#slotsHint');
    const statusVal = rootEl.querySelector('#statusVal');
    const statusHint = rootEl.querySelector('#statusHint');
    const barsEl = rootEl.querySelector('#chaosBars');
    const verdictEl = rootEl.querySelector('#chaosVerdict');
    const presetBtns = rootEl.querySelectorAll('#chaosPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const rps = Number(rpsInput.value);
      const depLat = Number(depLatInput.value);
      const timeout = Number(timeoutInput.value);
      const retries = Number(retriesInput.value);
      const workers = Number(workersInput.value);
      const hasCB = cbToggle.checked;
      const hasBudget = jitterToggle.checked;

      rpsVal.textContent = `${rps} RPS`;
      depLatVal.textContent = `${depLat} мс`;
      timeoutVal.textContent = `${timeout} мс`;
      retriesVal.textContent = `${retries} ${pluralRu(retries, ['ретрай', 'ретрая', 'ретраев'])}`;
      workersVal.textContent = `${workers} ${pluralRu(workers, ['слот', 'слота', 'слотов'])}`;

      const isTimingOut = depLat > timeout;
      const isDegraded = depLat >= 800 || isTimingOut;

      // Retry amplification factor
      let amplification = 1.0;
      if (isTimingOut) {
        if (hasCB) {
          // CB opens quickly, only ~5% probe traffic hits dependency
          amplification = hasBudget ? 0.12 : 0.2;
        } else if (hasBudget) {
          amplification = Math.min(1 + retries, 1.15);
        } else {
          amplification = 1 + retries;
        }
      } else if (depLat >= 800) {
        amplification = hasBudget ? 1.08 : 1 + retries * 0.25;
      }

      // Effective hold time per incoming request in our worker pool
      let holdMs = Math.min(depLat, timeout);
      if (isTimingOut) {
        if (hasCB) {
          // Fast-fail in ~5 ms when CB is open, plus small probe cost
          holdMs = Math.round(timeout * 0.08 + 8);
        } else {
          const effectiveAttempts = hasBudget ? 1.15 : 1 + retries;
          holdMs = Math.round(timeout * effectiveAttempts);
        }
      }

      const requiredSlots = Math.max(1, Math.round((rps * holdMs) / 1000));
      const slotUtilPct = Math.round((requiredSlots / workers) * 100);
      const downstreamRps = Math.round(rps * amplification);

      ampVal.textContent = `${amplification.toFixed(2)}×`;
      ampHint.textContent =
        amplification <= 0.3
          ? `CB разомкнут: на соседа идёт ~${downstreamRps} RPS`
          : amplification <= 1.25
          ? `Контролируемый поток: ${downstreamRps} RPS`
          : `Шторм! Зависимость получает ${downstreamRps} RPS`;

      slotsVal.textContent = `${requiredSlots} / ${workers}`;
      slotsHint.textContent =
        slotUtilPct < 70
          ? `Свободно ${Math.max(0, 100 - slotUtilPct)}% пула`
          : slotUtilPct < 100
          ? 'Пул близок к исчерпанию'
          : `Переполнение в ${(requiredSlots / workers).toFixed(1)} раза`;

      let statusText = 'Стабилен';
      let statusDesc = 'Каскадного отказа нет';
      if (slotUtilPct >= 100) {
        statusText = 'Каскадный отказ';
        statusDesc = 'Все воркеры заняты ожиданием, падают все ручки';
      } else if (isTimingOut && hasCB) {
        statusText = 'Управляемая деградация';
        statusDesc = 'Быстрый fallback за счёт CB, ядро сервиса живо';
      } else if (slotUtilPct >= 75 || amplification >= 2) {
        statusText = 'На грани обрушения';
        statusDesc = 'Высокий риск исчерпания пула и шторма';
      }

      statusVal.textContent = statusText;
      statusHint.textContent = statusDesc;

      const slotBar = clamp(slotUtilPct, 4, 100);
      const stormBar = clamp(Math.round((amplification / 5) * 100), 4, 100);
      const recoveryScore = hasCB
        ? 92
        : slotUtilPct >= 100
        ? 14
        : hasBudget
        ? 68
        : 38;

      const rows = [
        { label: 'Занятость воркеров', val: slotBar, invert: true, note: `${slotUtilPct}% пула` },
        { label: 'Давление ретраев', val: stormBar, invert: true, note: `${downstreamRps} RPS вниз` },
        { label: 'Шанс автовосстановления', val: recoveryScore, invert: false, note: `${recoveryScore}/100` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          let cls = 'bar-fill-ok';
          if (r.invert) {
            cls = r.val < 55 ? 'bar-fill-ok' : r.val < 80 ? 'bar-fill-warn' : 'bar-fill-bad';
          } else {
            cls = r.val >= 70 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
          }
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
      if (slotUtilPct >= 100 && !hasCB) {
        verdict = `<strong>Полный каскад:</strong> каждый входящий запрос держит воркер ~${holdMs} мс, требуется ${requiredSlots} ${pluralRu(requiredSlots, ['слот', 'слота', 'слотов'])} при доступных ${workers}. Без Circuit Breaker больная зависимость утащит за собой весь ваш сервис${amplification >= 2 ? ` и дополнительно добьёт себя штормом ${downstreamRps} RPS` : ''}.`;
      } else if (isTimingOut && hasCB) {
        verdict = `<strong>Грамотная изоляция сбоя:</strong> зависимость тормозит (${depLat} мс &gt; таймаута ${timeout} мс), но Circuit Breaker быстро размыкает цепь. Нагрузка на больного соседа падает до ${downstreamRps} RPS, а в вашем сервисе занято лишь ${requiredSlots} из ${workers} слотов — остальные ручки работают штатно.`;
      } else if (isDegraded && !isTimingOut) {
        verdict = `<strong>Опасный длинный таймаут (${timeout} мс):</strong> зависимость уже тормозит (${depLat} мс), но таймаут выше задержки — ошибки не фиксируются, а пул воркеров тихо заполняется (${slotUtilPct}%). Сократите таймаут ближе к реальному p99 зависимости.`;
      } else {
        verdict = `<strong>Спокойный режим:</strong> зависимость укладывается в бюджет (${depLat} мс против таймаута ${timeout} мс), занято ${slotUtilPct}% слотов. Для проверки устойчивости поднимите задержку выше таймаута и сравните поведение с включённым и выключенным Circuit Breaker.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [rpsInput, depLatInput, timeoutInput, retriesInput, workersInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [cbToggle, jitterToggle].forEach((el) => {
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
        rpsInput.value = p.rps;
        depLatInput.value = p.depLat;
        timeoutInput.value = p.timeout;
        retriesInput.value = p.retries;
        workersInput.value = p.workers;
        cbToggle.checked = p.cb;
        jitterToggle.checked = p.jitter;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Scenarios Tabs */
    const tabBtns = rootEl.querySelectorAll('#chaosScenariosTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#chaosScenariosTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#chaosTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Почему двухсекундная задержка Redis часто опаснее для продакшена, чем его мгновенное падение с ошибкой <code>connection refused</code>?',
        options: [
          'Потому что при <code>connection refused</code> Redis автоматически чинит себя сам.',
          'Потому что мгновенный отказ сразу запускает fallback, а долгая задержка при завышенном или отсутствующем таймауте удерживает горутины и забивает пул воркеров всего сервиса.',
          'Потому что Go не умеет обрабатывать сетевые задержки короче 5 секунд.',
          'Потому что задержка всегда приводит к потере данных в PostgreSQL.'
        ],
        answer: 1,
        explanation: 'Серые отказы (высокая latency) держат ресурсы занятыми. По закону Литтла рост времени ожидания в 20 раз увеличивает число одновременно висящих запросов в 20 раз, вызывая каскадное падение.'
      },
      {
        q: '2. В интеграционном тесте через Toxiproxy вы проверили, что при задержке Redis 2 000 мс сервис открывает Circuit Breaker и отвечает из БД за 150 мс. Какой важный шаг часто забывают добавить в конец такого теста?',
        options: [
          'Удалить токсин и проверить, что сервис автоматически закрывает Circuit Breaker и возвращается к нормальной работе с кэшем без рестарта.',
          'Оставить токсин включённым навсегда для следующих тестов пакета.',
          'Проверить, что CPU машины-раннера поднялся до 100%.',
          'Перезапустить контейнер PostgreSQL три раза подряд.'
        ],
        answer: 0,
        explanation: 'Проверка восстановления (recovery) не менее важна, чем проверка деградации. Сервис, который «залипает» в аварийном режиме после оживления соседа, держит базу под полной нагрузкой до ручного вмешательства.'
      },
      {
        q: '3. Сервис А вызывает Сервис Б с 3 ретраями, а впереди стоит API Gateway с 2 ретраями. Когда Сервис Б начинает отдавать таймауты, во сколько раз максимум вырастет поток запросов на уже перегруженный Сервис Б?',
        options: [
          'В 2 раза — ретраи на разных слоях не перемножаются.',
          'Нагрузка упадёт, потому что ретраи замедляют клиентов.',
          'До 12 раз (3 попытки гейтвея × 4 попытки сервиса А), создавая классический шторм ретраев.',
          'Не изменится, если включён протокол HTTP/2.'
        ],
        answer: 2,
        explanation: 'Ретраи на нескольких уровнях перемножаются. Чтобы избежать само-DDoS, ретраи ограничивают одним уровнем, вводят retry budget (например, не более 10–15% добавочного трафика) и экспоненциальный backoff с jitter.'
      },
      {
        q: '4. После переключения primary PostgreSQL на резервный узел Go-сервис ещё 10 минут отдаёт ошибки <code>read-only transaction</code>, хотя новый primary давно принимает запись. Что нужно проверить в конфигурации и тесте failover?',
        options: [
          'Отключить транзакции в PostgreSQL ради скорости.',
          'Перевести все SQL-запросы на <code>go-sqlmock</code>.',
          'Увеличить размер пула <code>MaxOpenConns</code> до 500.',
          'Проверить параметр <code>target_session_attrs=read-write</code>, политику сброса битых/read-only коннектов в <code>pgxpool</code> и воспроизвести switchover в тесте под фоновым трафиком.'
        ],
        answer: 3,
        explanation: 'Драйвер держит старые TCP-соединения к бывшему primary, который стал репликой. Параметр target_session_attrs=read-write и корректный health-check пула гарантируют переподключение к новому лидеру за секунды.'
      },
      {
        q: '5. Какой первый обязательный шаг любого эксперимента Chaos Engineering до того, как вы нажмёте «инжектировать сбой»?',
        options: [
          'Зафиксировать измеримое устойчивое состояние (Steady State), сформулировать гипотезу и проверить кнопку мгновенного отката (kill-switch).',
          'Удалить половину подов в продакшене и посмотреть, кто первый напишет в чат.',
          'Отключить все алерты, чтобы не пугать дежурного.',
          'Увеличить таймауты всех HTTP-клиентов до 60 секунд.'
        ],
        answer: 0,
        explanation: 'Без чёткой гипотезы, метрик устойчивого состояния и проверенного kill-switch хаос-тест превращается в неконтролируемую аварию, из которой невозможно сделать инженерный вывод.'
      },
      {
        q: '6. В одном Go-сервисе живут быстрый путь оплаты и медленный экспорт отчётов во внешний сервис. Внешний сервис отчётов завис на 10 секунд, и оплаты перестали отвечать. Какой паттерн должен был предотвратить этот каскад?',
        options: [
          'Общий глобальный <code>sync.Mutex</code> на все исходящие запросы.',
          'Паттерн Bulkhead: отдельные лимиты конкурентности (семафор/пул) и короткие таймауты для некритичного интеграционного пути.',
          'Увеличение числа ретраев к сервису отчётов до 10.',
          'Снятие всех лимитов CPU в Kubernetes.'
        ],
        answer: 1,
        explanation: 'Bulkhead изолирует ресурсы каждого направления: переполнение лимита на экспорт отчётов приведёт к быстрому 503 только для отчётов, оставляя пул и горутины оплат нетронутыми.'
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
