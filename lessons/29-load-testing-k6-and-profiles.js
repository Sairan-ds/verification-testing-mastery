window.QA_LESSONS['29-load-testing-k6-and-profiles'] = {
  lead: 'Функциональные тесты доказывают, что сервис справляется с одним запросом. На распродаже или в момент массовой рассылки он падает иначе: исчерпывается пул PostgreSQL, растёт очередь ожидания, а p99 улетает в таймауты. Разбираем открытую и закрытую модели нагрузки, эффект Coordinated Omission, боевые сценарии k6 и чтение профилей Go под ударом.',
  html: `
    <section class="lesson-section">
      <h2 id="coordinated-omission">Почему тесты с фиксированными VU врут: open-loop против closed-loop</h2>
      <p>Большинство первых нагрузочных прогонов выглядят одинаково: инженер запускает 50 виртуальных пользователей (VU), каждый из которых в цикле шлёт HTTP-запрос, ждёт ответ и спит 100 миллисекунд. График p95 держится в пределах 180 мс, ошибок ноль, релиз уходит в продакшен — и там сервис ложится при вдвое меньшем трафике.</p>
      <p>Причина кроется в разнице между <strong>закрытой (closed-loop)</strong> и <strong>открытой (open-loop)</strong> моделями нагрузки. В закрытой модели следующий запрос от VU уходит только после того, как пришёл ответ на предыдущий. Стоит базе данных задуматься на две секунды из-за автовакуума или блокировки — генератор нагрузки вежливо останавливается и ждёт. Пауза снижает входящий поток именно в тот момент, когда система начала захлёбываться.</p>
      <p>Реальные пользователи на сайте и внешние вебхуки не ждут, пока ваш Go-сервис разгребёт очередь. Они продолжают приходить с тем же темпом — 500 запросов в секунду независимо от того, отвечает ли сервер за 20 мс или завис на 3 секунды. Гил Тене назвал искажение закрытой модели <strong>Coordinated Omission</strong> (скоординированное упущение): генератор пропускает десятки запросов, которые в жизни встали бы в очередь и довели сервис до каскадного отказа.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Ловушка среднего и закрытого цикла</div>
        <p>Если 1% запросов зависает на 5 секунд, а остальные 99% отвечают за 15 мс, среднее время ответа составит всего 65 мс — на дашборде всё выглядит спокойно. При открытой модели за эти 5 секунд накопится очередь из сотен запросов, время ожидания каждого следующего вырастет лавинообразно, и клиентские таймауты оборвут половину транзакций. Оценивать сервис под нагрузкой нужно по <code>p95</code>, <code>p99</code>, <code>p99.9</code> и доле ошибок в открытой модели.</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Параметр</th>
              <th>Closed-loop (фиксированные VU)</th>
              <th>Open-loop (Arrival Rate)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Как задаётся поток</strong></td>
              <td class="mono">vus: 100 (цикл запрос → ответ → sleep)</td>
              <td class="mono">rate: 500 req/s (по таймеру независимо от ответа)</td>
            </tr>
            <tr>
              <td><strong>Поведение при тормозах БД</strong></td>
              <td>RPS сам падает, очередь не растёт, проблема маскируется.</td>
              <td>RPS остаётся прежним, очередь растёт, p99 и 503 проявляются честно.</td>
            </tr>
            <tr>
              <td><strong>Где модель адекватна</strong></td>
              <td>Внутренняя админка с 30 операторами или фиксированное число воркеров Kafka.</td>
              <td>Публичный API, интернет-магазин, платёжный шлюз, вебхуки партнёров.</td>
            </tr>
            <tr>
              <td><strong>Исполнитель в k6</strong></td>
              <td class="mono">constant-vus / ramping-vus</td>
              <td class="mono">constant-arrival-rate / ramping-arrival-rate</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="workload-profiles">Пять профилей нагрузки: какой тест отвечает на какой вопрос</h2>
      <p>Слова «погонять нагрузку» без уточнения профиля почти бесполезны. Пятиминутный прогон на ровных 300 RPS никогда не поймает утечку памяти, которая роняет под через четыре часа, а суточный soak-тест не покажет, как сервис переживёт десятикратный всплеск от пуш-уведомления. Нажмите на любой профиль на схеме ниже, чтобы увидеть цель прогона, длительность и типовые дефекты, которые он вытаскивает на свет.</p>

      <div class="widget-card" id="loadProfilesWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Карта профилей нагрузочного тестирования</div>
            <div class="widget-subtitle">Выберите профиль кликом или клавишей Enter, чтобы разобрать форму трафика и целевые дефекты</div>
          </div>
          <span class="badge badge-cobalt">Smoke → Load → Stress → Spike → Soak</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 236" role="img" aria-label="Пять профилей нагрузочного тестирования: Smoke, Load, Stress, Spike и Soak">
              <defs>
                <marker id="qa29Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="208" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ОТ ПРОВЕРКИ СКРИПТА К ПОИСКУ ПОТОЛКА И УТЕЧЕК (CI → PRE-RELEASE → NIGHTLY)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="158" y1="90" x2="180" y2="90" marker-end="url(#qa29Arrow)" />
                <line class="svg-arrow" x1="318" y1="90" x2="340" y2="90" marker-end="url(#qa29Arrow)" />
                <line class="svg-arrow" x1="478" y1="90" x2="500" y2="90" marker-end="url(#qa29Arrow)" />
                <line class="svg-arrow" x1="638" y1="90" x2="660" y2="90" marker-end="url(#qa29Arrow)" />
                <line class="svg-arrow" x1="410" y1="126" x2="410" y2="152" marker-end="url(#qa29Arrow)" />
              </g>

              <g class="svg-node active" data-node="smoke" tabindex="0">
                <rect x="26" y="54" width="132" height="72" rx="10" />
                <text class="node-label" x="92" y="84" text-anchor="middle">1. Smoke</text>
                <text class="node-sub" x="92" y="104" text-anchor="middle">5–15 RPS · 1 мин</text>
              </g>

              <g class="svg-node" data-node="load" tabindex="0">
                <rect x="182" y="54" width="136" height="72" rx="10" />
                <text class="node-label" x="250" y="84" text-anchor="middle">2. Load (SLO)</text>
                <text class="node-sub" x="250" y="104" text-anchor="middle">1× прод · 15–30 мин</text>
              </g>

              <g class="svg-node" data-node="stress" tabindex="0">
                <rect x="342" y="54" width="136" height="72" rx="10" />
                <text class="node-label" x="410" y="84" text-anchor="middle">3. Stress / Break</text>
                <text class="node-sub" x="410" y="104" text-anchor="middle">1× → 5× ступени</text>
              </g>

              <g class="svg-node" data-node="spike" tabindex="0">
                <rect x="502" y="54" width="136" height="72" rx="10" />
                <text class="node-label" x="570" y="84" text-anchor="middle">4. Spike</text>
                <text class="node-sub" x="570" y="104" text-anchor="middle">0.5× → 8× за 10 с</text>
              </g>

              <g class="svg-node" data-node="soak" tabindex="0">
                <rect x="662" y="54" width="92" height="72" rx="10" />
                <text class="node-label" x="708" y="84" text-anchor="middle">5. Soak</text>
                <text class="node-sub" x="708" y="104" text-anchor="middle">0.8× · 4–12 ч</text>
              </g>

              <g class="svg-node" data-node="gates" tabindex="0">
                <rect x="182" y="154" width="456" height="54" rx="10" />
                <text class="node-label" x="410" y="178" text-anchor="middle">Автоматические Thresholds + Профилирование (pprof / pg_stat_statements)</text>
                <text class="node-sub" x="410" y="196" text-anchor="middle">p99 &lt; 250 ms · errors &lt; 0.5% · dropped_iterations == 0</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="loadProfilesInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="k6-production-script">Боевой скрипт k6: open-loop, пороги и реалистичный микс данных</h2>
      <p>Хороший нагрузочный скрипт похож на обычный автотест: он сам проверяет жёсткие пороги (<code>thresholds</code>) и возвращает ненулевой код выхода, если <code>p99</code> вышел за SLO или выросла доля ошибок. В скрипте ниже заданы два независимых открытых сценария — чтение каталога (80% потока) и оформление заказа (20% потока) — с общим массивом идентификаторов через <code>SharedArray</code>, чтобы не гонять один закэшированный ключ по кругу.</p>

      <pre><code>import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';

const checkoutErrors = new Rate('checkout_errors');
const checkoutDuration = new Trend('checkout_duration', true);

// Загружаем пул реальных тестовых ID один раз на процесс, а не на каждый VU
const skus = new SharedArray('skus', () =&gt; JSON.parse(open('./fixtures/skus-10k.json')));

export const options = {
  scenarios: {
    browse_catalog: {
      executor: 'ramping-arrival-rate',
      startRate: 100,
      timeUnit: '1s',
      preAllocatedVUs: 80,
      maxVUs: 400,
      stages: [
        { target: 400, duration: '3m' },  // прогрев кэша и пулов
        { target: 400, duration: '10m' }, // рабочее плато (1× прод)
        { target: 800, duration: '5m' },  // проверка запаса 2×
        { target: 0, duration: '1m' },
      ],
      exec: 'browseCatalog',
    },
    place_order: {
      executor: 'constant-arrival-rate',
      rate: 100,
      timeUnit: '1s',
      duration: '18m',
      preAllocatedVUs: 60,
      maxVUs: 300,
      exec: 'placeOrder',
    },
  },
  thresholds: {
    'http_req_failed{scenario:browse_catalog}': ['rate&lt;0.002'],
    'http_req_duration{scenario:browse_catalog}': ['p(95)&lt;120', 'p(99)&lt;250'],
    checkout_errors: ['rate&lt;0.005'],
    checkout_duration: ['p(95)&lt;280', 'p(99)&lt;600'],
    dropped_iterations: ['count==0'], // если &gt; 0 — генератор сам не вытянул заданный RPS
  },
};

export function browseCatalog() {
  // Распределение с перекосом (горячие + длинный хвост), как в живом каталоге
  const idx = Math.random() &lt; 0.7
    ? Math.floor(Math.random() * 500)
    : Math.floor(Math.random() * skus.length);
  const res = http.get(__ENV.BASE_URL + '/api/v1/items/' + skus[idx], {
    tags: { name: 'GET /items/:id' }, // схлопываем кардинальность URL
    timeout: '2s',
  });
  check(res, { 'catalog 200': (r) =&gt; r.status === 200 });
}

export function placeOrder() {
  const sku = skus[Math.floor(Math.random() * skus.length)];
  const payload = JSON.stringify({
    sku_id: sku,
    qty: 1,
    idempotency_key: 'load-' + __VU + '-' + __ITER,
  });
  const res = http.post(__ENV.BASE_URL + '/api/v1/orders', payload, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + __ENV.LOAD_TOKEN,
    },
    tags: { name: 'POST /orders' },
    timeout: '3s',
  });
  const ok = check(res, { 'order created': (r) =&gt; r.status === 201 });
  checkoutErrors.add(!ok);
  checkoutDuration.add(res.timings.duration);
}</code></pre>

      <p>Обратите внимание на три детали, без которых результаты k6 часто вводят в заблуждение. Во-первых, метрика <code>dropped_iterations</code> в <code>thresholds</code>: если <code>maxVUs</code> или CPU машины-генератора не хватило для удержания заданного <code>rate</code>, k6 начнёт отбрасывать итерации — тест превратится в замаскированный closed-loop. Во-вторых, явный тег <code>tags: { name: 'GET /items/:id' }</code>: без него каждый из 10 000 URL создаст отдельную серию в памяти и быстро уронит сам генератор по OOM. В-третьих, если нужно за 30 секунд проверить простую ручку без сложного сценария, удобен <code>vegeta</code> — он изначально работает в открытой модели:</p>

      <pre><code># 30-секундный open-loop прострел ручки на 600 RPS с контролем p99 через vegeta
echo "GET https://staging.example.com/api/v1/health/deep" | \\
  vegeta attack -rate=600/s -duration=30s -timeout=2s | \\
  vegeta report -type=text</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="load-capacity-lab">Лаборатория: симулятор точки слома, пула БД и закона Литтла</h2>
      <p>Закон Литтла (<code>L = λ × W</code>) связывает входящий поток запросов <code>λ</code>, среднее время удержания ресурса <code>W</code> и число одновременно занятых слотов <code>L</code>. Как только загрузка пула соединений PostgreSQL (<code>ρ = L / PoolSize</code>) подходит к 80–85%, время ожидания в очереди начинает расти гиперболически (формула очереди <code>M/M/c</code>). Покрутите параметры ниже и посмотрите, как быстрая оптимизация SQL на 15 мс или переход на open-loop меняют картину.</p>

      <div class="widget-card" id="loadCapacityWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор точки слома и насыщения пула соединений</div>
            <div class="widget-subtitle">Расчёт утилизации пула PostgreSQL, хвоста p99 и эффекта Coordinated Omission</div>
          </div>
          <span class="badge badge-accent">Little's Law &amp; Queueing Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="loadPresets">
            <button type="button" class="preset-btn active" data-preset="healthy">Спокойный прод (1×)</button>
            <button type="button" class="preset-btn" data-preset="knee">На колене кривой (85% пула)</button>
            <button type="button" class="preset-btn" data-preset="sale-crash">Распродажа 4× без защиты</button>
            <button type="button" class="preset-btn" data-preset="tuned">После тюнинга SQL и пула</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Базовый входящий трафик (RPS)</span>
                <span class="calc-field-val" id="rpsVal">200 RPS</span>
              </span>
              <input type="range" id="rpsInput" min="50" max="2000" step="50" value="200" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Среднее время удержания коннекта БД на запрос</span>
                <span class="calc-field-val" id="dbMsVal">15 мс</span>
              </span>
              <input type="range" id="dbMsInput" min="5" max="120" step="5" value="15" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Размер пула соединений БД (max_open_conns)</span>
                <span class="calc-field-val" id="poolVal">20 коннектов</span>
              </span>
              <input type="range" id="poolInput" min="5" max="100" step="5" value="20" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Коэффициент пикового всплеска (burst)</span>
                <span class="calc-field-val" id="burstVal">1.5×</span>
              </span>
              <input type="range" id="burstInput" min="10" max="50" step="5" value="15" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="openLoopToggle" checked />
              <span>Открытая модель (Arrival Rate, честная очередь)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="warmCacheToggle" checked />
              <span>Кэш прогрет (минус 35% времени на повторных чтениях)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Потолок сервиса (на 100% пула)</div>
              <div class="metric-value" id="maxRpsVal">1333 RPS</div>
              <div class="metric-hint" id="maxRpsHint">Запас по пику достаточный</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Утилизация пула в пике</div>
              <div class="metric-value" id="poolUtilVal">23%</div>
              <div class="metric-hint" id="poolUtilHint">Линейная зона без очередей</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Оценка p99 в пике</div>
              <div class="metric-value" id="p99Val">42 мс</div>
              <div class="metric-hint" id="p99Hint">Укладывается в SLO 250 мс</div>
            </div>
          </div>

          <div class="bar-rows" id="loadSignalBars"></div>
          <div class="calc-verdict" id="loadVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="profiling-under-load">Как читать профили под нагрузкой: Go, PostgreSQL и ОС</h2>
      <p>Нагрузочный тест без телеметрии отвечает только на вопрос «сломалось или нет», но не объясняет причину. Во время плато (особенно в stress- и soak-прогонах) снимают три среза одновременно. Переключите вкладки ниже, чтобы видеть конкретные команды и сигналы, которые показывают реальное узкое место.</p>

      <div class="widget-card" id="profilingTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Диагностика узкого места во время прогона</div>
            <div class="widget-subtitle">Что именно снимать на пике нагрузки в Go-приложении, PostgreSQL и на уровне ОС</div>
          </div>
          <span class="badge badge-violet">pprof · pg_stat · USE</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="go-pprof">Go pprof (CPU / Heap / Mutex)</button>
            <button type="button" class="tab-btn" data-tab="pg-stat">PostgreSQL (БД и пулы)</button>
            <button type="button" class="tab-btn" data-tab="os-net">Контейнер, ОС и генератор</button>
          </div>

          <div class="tab-panel active" data-panel="go-pprof">
            <p>При выходе p99 за порог снимайте 30-секундный CPU-профиль, аллокации памяти и блокировки мьютексов. В Go главные виновники под нагрузкой — <code>encoding/json</code> на крупных ответах, глобальный <code>sync.Mutex</code> и лишние аллокации на каждый запрос.</p>
            <pre><code>go tool pprof -http=:0 "http://staging-pod:6060/debug/pprof/profile?seconds=30"
go tool pprof -top -alloc_space "http://staging-pod:6060/debug/pprof/heap"
go tool pprof -top "http://staging-pod:6060/debug/pprof/mutex"</code></pre>
            <p>В soak-тесте сравнивайте два снимка через <code>pprof -base=heap_1h.pb.gz heap_5h.pb.gz</code> и следите за числом горутин: линейный рост при ровном RPS обычно означает незакрытый <code>resp.Body</code> или зависший канал.</p>
          </div>

          <div class="tab-panel" data-panel="pg-stat">
            <p>Если CPU Go-подов на 25%, а p99 вырос с 40 мс до 900 мс, сервис ждёт БД. Смотрите <code>db.Stats().WaitDuration</code> в Go и события ожидания (<code>wait_event</code>) в PostgreSQL.</p>
            <pre><code>SELECT left(query, 80) AS sql, calls,
       round(total_exec_time::numeric, 1) AS total_ms,
       round(mean_exec_time::numeric, 2) AS mean_ms
FROM pg_stat_statements
ORDER BY total_exec_time DESC LIMIT 10;</code></pre>
            <p>Сессии <code>idle in transaction</code> указывают на внешний HTTP-вызов внутри открытой транзакции, а рост <code>Lock:tuple</code> — на конкуренцию воркеров за одну горячую строку.</p>
          </div>

          <div class="tab-panel" data-panel="os-net">
            <p>По методу USE (Utilization, Saturation, Errors) проверяйте квоты Kubernetes. Частый сюрприз в Go: <code>CPU throttling</code> при низком <code>limits.cpu</code> (500m), пока <code>GOMAXPROCS</code> видит все ядра хоста.</p>
            <ul>
              <li><strong>CPU throttling:</strong> следите за <code>container_cpu_cfs_throttled_periods_total</code> и задавайте <code>automaxprocs</code>.</li>
              <li><strong>Эфемерные порты:</strong> ошибки <code>cannot assign requested address</code> на прокси или k6 лечатся корректным <code>keep-alive</code>.</li>
              <li><strong>Сам генератор:</strong> держите CPU машины с k6 ниже 70%, иначе он меряет собственные тормоза.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="load-traps">Пять ловушек нагрузочного тестирования</h2>
      <p>Раскройте каждый пункт, чтобы сверять свои прогоны по пяти частым ошибкам.</p>

      <div class="accordion-list" id="loadTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Тестировать на пустой базе из 500 строк вместо 50 миллионов</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>На тысяче заказов PostgreSQL держит всю таблицу в <code>shared_buffers</code> и проходит <code>Seq Scan</code> за 0.4 мс. На 50 млн строк тот же запрос без индекса читает диск и кладёт сервис на 30 RPS. Заполняйте стенд объёмом, близким к проду, и прогоняйте <code>ANALYZE</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Гонять один и тот же ID и радоваться 99.9% cache hit</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Миллион запросов к <code>/items/42</code> проверяет Redis, а база отдыхает. В реальности 20–30% потока уходит в длинный хвост каталога и промахивается мимо кэша — именно эта доля нагружает PostgreSQL.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Не учитывать фоновые воркеры, кроны и автовакуум</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Ночью биллинг, консьюмеры Kafka и <code>autovacuum</code> забирают до 40% IOPS базы. Запускайте фоновую запись параллельно или закладывайте минимум 40% запаса от точки слома.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Засчитывать холодный старт в итоговый p99 (или наоборот — не проверять его отдельно)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Первые 60 секунд прогона прогреваются пулы соединений, кэш и JIT/подключения TLS. Если смешать холодный старт с плато, статистика смажется. Правильный подход — выделять отдельную фазу прогрева (warm-up) в начале сценария и проверять холодный старт отдельным spike-тестом после сброса кэша.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 5. Увеличивать max_open_conns в Go до 500 «чтобы не было очереди»</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Слишком большой пул соединений не ускоряет PostgreSQL, а убивает его переключением контекста и борьбой за блокировки. В 10 подах по 100 коннектов — это 1 000 активных бэкендов на 16-ядерной БД. Гораздо эффективнее держать умеренный пул (или PgBouncer в transaction pooling) и быстрее отдавать <code>503</code> по load shedding, чем копить сотни конкурирующих транзакций.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите инженерное решение для каждого сценария. Вопросы проверяют понимание модели нагрузки, метрик хвоста и диагностики узких мест.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: найдите «колено кривой» своего сервиса</div>
        <p>Возьмите ключевой read- и write-эндпоинт своего сервиса на staging. Напишите короткий k6-сценарий с <code>ramping-arrival-rate</code> (от 0.5× до 3× текущего пика с шагом в 2 минуты), добавьте порог <code>dropped_iterations: ['count==0']</code> и тег <code>name</code> для группировки URL. Во время прогона снимите один 30-секундный CPU-профиль через <code>pprof</code> и посмотрите <code>pg_stat_statements</code>. Запишите в заметки точку слома (RPS, на котором p99 вырос в 3 раза) и первый ресурс, который упёрся в потолок.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Grafana k6 Documentation — Load Testing Types &amp; Open vs Closed Models</strong> — официальное руководство по <code>arrival-rate</code> исполнителям, порогам <code>thresholds</code> и проектированию реалистичных сценариев.</li>
        <li><strong>Gil Tene — «How NOT to Measure Latency»</strong> — классический доклад об эффекте Coordinated Omission, ложных средних и правильном измерении высоких перцентилей (p99/p99.9).</li>
        <li><strong>Brendan Gregg — «Systems Performance: Enterprise and the Cloud» (2nd ed.)</strong> — метод USE, диагностика CPU, памяти, I/O и очередей под нагрузкой.</li>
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

    /* 1. Interactive Workload Profiles Diagram */
    const profileNodes = {
      smoke: {
        title: '1. Smoke-тест нагрузки (проверка самого скрипта и базового пути)',
        badge: '5–15 RPS · 1–2 мин · на PR или nightly',
        desc: 'Минимальный прогон перед тяжёлой нагрузкой. Убеждается, что авторизация работает, тестовые данные валидны, нет очевидных 500-х ошибок и сам скрипт k6 не падает с исключениями.',
        leftLabel: 'Что ловит',
        leftVal: 'Сломанные токены, опечатки в URL, паники на базовом сценарии и регрессию конфигурации стенда.',
        rightLabel: 'Чего не покажет',
        rightVal: 'Никогда не выявит исчерпание пулов, деградацию p99 под очередями или утечки памяти.'
      },
      load: {
        title: '2. Load-тест (подтверждение SLO на целевом трафике)',
        badge: '1× пика прода · 15–30 мин',
        desc: 'Сервис держит плановый пиковый трафик продакшена в открытой модели (arrival-rate) с реалистичным соотношением чтений и записей. Подтверждает, что p95/p99 и error rate укладываются в SLO.',
        leftLabel: 'Что ловит',
        leftVal: 'Деградацию p99 после новой миграции, лишний запрос N+1 в новом хендлере, нехватку реплик или CPU.',
        rightLabel: 'Обязательное условие',
        rightVal: 'БД должна иметь сопоставимый с продом объём строк, а кэш — прогреваться в отдельной стартовой фазе.'
      },
      stress: {
        title: '3. Stress / Breakpoint-тест (поиск реальной точки слома)',
        badge: 'Ступени 1× → 2× → 5× до отказа',
        desc: 'Плавный ступенчатый подъём RPS до тех пор, пока p99 не пробьёт потолок или не посыпятся 503. Показывает запас прочности и то, какой компонент сломается первым: Go CPU, пул Postgres, Redis или сеть.',
        leftLabel: 'Главная ценность',
        leftVal: 'Знать заранее: сервис держит 1 100 RPS, первым заканчивается пул БД, а после снижения нагрузки сервис сам восстанавливается за 20 секунд.',
        rightLabel: 'Что проверять после пика',
        rightVal: 'Восстановление (recovery): ушли ли очереди и не зависли ли коннекты после возврата трафика к 1×.'
      },
      spike: {
        title: '4. Spike-тест (мгновенный удар от пуш-рассылки или ТВ-рекламы)',
        badge: '0.5× → 8× за 10–30 сек',
        desc: 'Резкий скачок входящего потока быстрее, чем успевает сработать HPA в Kubernetes (обычно 60–120 секунд). Проверяет rate limiting, load shedding, поведение холодного кэша и отсутствие лавины ретраев.',
        leftLabel: 'Что ловит',
        leftVal: 'Cache stampede (thundering herd), OOMKill до масштабирования подов, обрушение пулов при мгновенном росте очередей.',
        rightLabel: 'Признак здорового сервиса',
        rightVal: 'Лишний трафик вежливо режется 429/503 на входе, а приоритетные запросы продолжают проходить без падения подов.'
      },
      soak: {
        title: '5. Soak / Endurance-тест (прогон на выносливость)',
        badge: '0.7–0.8× пика · 4–12 часов',
        desc: 'Длительный ровный прогон в течение нескольких часов перед крупными релизами. Нужен для дефектов, которые накапливаются медленно и не видны на 15-минутных замерах.',
        leftLabel: 'Что ловит',
        leftVal: 'Утечки памяти и горутин, исчерпание файловых дескрипторов, фрагментацию кучи, разбухание WAL/bloat в PostgreSQL, переполнение дисков логами.',
        rightLabel: 'Как принимать решение',
        rightVal: 'Графики heap inuse, числа горутин и p99 на 1-м и на 6-м часу должны быть плоскими, без устойчивого наклона вверх.'
      },
      gates: {
        title: 'Пороги (Thresholds) и совместное профилирование',
        badge: 'Объективный Pass / Fail',
        desc: 'Каждый прогон обязан завершаться автоматической оценкой порогов и сохранением артефактов: отчёта k6, CPU/heap профилей Go и среза pg_stat_statements. Без артефактов прогон превращается в гадание.',
        leftLabel: 'Базовые гейты',
        leftVal: 'p95/p99 в пределах SLO, error rate ниже бюджета, dropped_iterations == 0 (генератор справился с темпом).',
        rightLabel: 'Сигнал к остановке релиза',
        rightVal: 'Регрессия p99 более чем на 20–30% по сравнению с базовой линией предыдущего релиза на том же железе.'
      }
    };

    const inspectorEl = rootEl.querySelector('#loadProfilesInspector');
    const svgNodes = rootEl.querySelectorAll('#loadProfilesWidget .svg-node');

    function selectProfileNode(key) {
      const d = profileNodes[key] || profileNodes.smoke;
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
      n.addEventListener('click', () => selectProfileNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectProfileNode(n.dataset.node);
        }
      });
    });
    selectProfileNode('smoke');

    /* 2. Interactive Load Capacity & Queueing Simulator */
    const presets = {
      healthy: { rps: 200, dbMs: 15, pool: 20, burst: 15, openLoop: true, warmCache: true },
      knee: { rps: 600, dbMs: 25, pool: 25, burst: 20, openLoop: true, warmCache: true },
      'sale-crash': { rps: 600, dbMs: 45, pool: 20, burst: 40, openLoop: true, warmCache: false },
      tuned: { rps: 1200, dbMs: 15, pool: 60, burst: 25, openLoop: true, warmCache: true }
    };

    const rpsInput = rootEl.querySelector('#rpsInput');
    const dbMsInput = rootEl.querySelector('#dbMsInput');
    const poolInput = rootEl.querySelector('#poolInput');
    const burstInput = rootEl.querySelector('#burstInput');
    const openLoopToggle = rootEl.querySelector('#openLoopToggle');
    const warmCacheToggle = rootEl.querySelector('#warmCacheToggle');

    const rpsVal = rootEl.querySelector('#rpsVal');
    const dbMsVal = rootEl.querySelector('#dbMsVal');
    const poolVal = rootEl.querySelector('#poolVal');
    const burstVal = rootEl.querySelector('#burstVal');

    const maxRpsVal = rootEl.querySelector('#maxRpsVal');
    const maxRpsHint = rootEl.querySelector('#maxRpsHint');
    const poolUtilVal = rootEl.querySelector('#poolUtilVal');
    const poolUtilHint = rootEl.querySelector('#poolUtilHint');
    const p99Val = rootEl.querySelector('#p99Val');
    const p99Hint = rootEl.querySelector('#p99Hint');
    const barsEl = rootEl.querySelector('#loadSignalBars');
    const verdictEl = rootEl.querySelector('#loadVerdict');
    const presetBtns = rootEl.querySelectorAll('#loadPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updateCalc() {
      const baseRps = Number(rpsInput.value);
      const rawDbMs = Number(dbMsInput.value);
      const pool = Number(poolInput.value);
      const burstMult = Number(burstInput.value) / 10;
      const isOpen = openLoopToggle.checked;
      const isWarm = warmCacheToggle.checked;

      rpsVal.textContent = `${baseRps} RPS`;
      dbMsVal.textContent = `${rawDbMs} мс`;
      poolVal.textContent = `${pool} ${pluralRu(pool, ['коннект', 'коннекта', 'коннектов'])}`;
      burstVal.textContent = `${burstMult.toFixed(1)}×`;

      // Effective DB hold time (warm cache trims average DB touch time by 35%)
      const effDbMs = isWarm ? Math.max(3, rawDbMs * 0.65) : rawDbMs;
      const peakRps = Math.round(baseRps * burstMult);

      // Theoretical saturation RPS of DB pool: pool / (effDbMs / 1000)
      const maxRps = Math.max(1, Math.round((pool * 1000) / effDbMs));
      const rawUtil = (peakRps / maxRps) * 100;
      const utilPct = Math.round(rawUtil);

      // Estimate queue delay + service time for p99
      let p99Ms = 0;
      let errRatePct = 0;
      const appOverheadMs = 12;

      if (isOpen) {
        if (rawUtil < 70) {
          const queueFactor = 1 + (rawUtil / 100) * 0.8;
          p99Ms = Math.round(appOverheadMs + effDbMs * 2.1 * queueFactor);
          errRatePct = 0.05;
        } else if (rawUtil < 98) {
          const rho = rawUtil / 100;
          const queueWait = (effDbMs * rho) / Math.max(0.04, 1 - rho);
          p99Ms = Math.round(appOverheadMs + effDbMs * 2.4 + queueWait * 1.4);
          errRatePct = rawUtil > 88 ? Number(((rawUtil - 85) * 0.18).toFixed(1)) : 0.2;
        } else {
          // Saturated: queue grows unbounded until client timeout (3000ms)
          const overload = rawUtil / 100;
          p99Ms = clamp(Math.round(1800 + (overload - 1) * 2400), 1800, 5000);
          errRatePct = clamp(Math.round(((peakRps - maxRps) / Math.max(1, peakRps)) * 100 + 8), 5, 92);
        }
      } else {
        // Closed-loop masks saturation because generator slows down with responses
        const maskedRho = Math.min(0.86, rawUtil / 100);
        p99Ms = Math.round(appOverheadMs + effDbMs * (2.2 + maskedRho * 2.6));
        errRatePct = rawUtil > 120 ? 1.8 : 0.1;
      }

      const headroomPct = clamp(Math.round(((maxRps - peakRps) / maxRps) * 100), -200, 99);

      maxRpsVal.textContent = `${maxRps} RPS`;
      maxRpsHint.textContent =
        peakRps <= maxRps * 0.7
          ? `Пик ${peakRps} RPS — комфортный запас ${headroomPct}%`
          : peakRps <= maxRps
          ? `Пик ${peakRps} RPS — вплотную к потолку`
          : `Пик ${peakRps} RPS выше потолка на ${peakRps - maxRps} RPS`;

      poolUtilVal.textContent = `${Math.min(utilPct, 250)}%`;
      poolUtilHint.textContent =
        utilPct < 65
          ? 'Линейная зона без очередей'
          : utilPct < 88
          ? 'Колено кривой: растёт ожидание пула'
          : 'Насыщение: пул БД забит целиком';

      p99Val.textContent = p99Ms >= 1000 ? `${(p99Ms / 1000).toFixed(2)} с` : `${p99Ms} мс`;
      p99Hint.textContent = !isOpen && rawUtil >= 90
        ? 'Искажено closed-loop (реальный p99 &gt; 2 с!)'
        : p99Ms <= 250
        ? 'Укладывается в типовой SLO 250 мс'
        : p99Ms <= 700
        ? 'Нарушение SLO, заметно пользователям'
        : 'Массовые таймауты и обрывы запросов';

      // Fix entity in textContent (textContent renders raw text, so use > directly)
      if (!isOpen && rawUtil >= 90) {
        p99Hint.textContent = 'Искажено closed-loop (реальный p99 > 2 с!)';
      }

      const poolBarVal = clamp(utilPct, 4, 100);
      const p99Health = clamp(Math.round(100 - Math.max(0, p99Ms - 80) / 14), 5, 98);
      const reliability = clamp(Math.round(100 - errRatePct * 1.4), 5, 100);
      const honestyScore = isOpen ? (isWarm ? 95 : 85) : rawUtil >= 85 ? 22 : 65;

      const rows = [
        { label: 'Загрузка пула БД', val: poolBarVal, invert: true, note: `${utilPct}% в пике` },
        { label: 'Запас по p99 SLO', val: p99Health, invert: false, note: p99Ms >= 1000 ? `${(p99Ms / 1000).toFixed(1)} с` : `${p99Ms} мс` },
        { label: 'Успешность ответов', val: reliability, invert: false, note: `${errRatePct}% ошибок` },
        { label: 'Честность модели', val: honestyScore, invert: false, note: isOpen ? 'Open-loop' : 'Closed-loop' }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          let cls = 'bar-fill-ok';
          if (r.invert) {
            cls = r.val < 65 ? 'bar-fill-ok' : r.val < 85 ? 'bar-fill-warn' : 'bar-fill-bad';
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
      if (!isOpen && rawUtil >= 90) {
        verdict = `<strong>Классический Coordinated Omission:</strong> пик ${peakRps} RPS превышает реальный потолок пула (${maxRps} RPS), но закрытая модель притормозила генератор и рисует спокойные ${p99Ms} мс. Переключите галочку на открытую модель — увидите реальную лавину таймаутов.`;
      } else if (rawUtil >= 98) {
        verdict = `<strong>Точка слома пройдена:</strong> при пике ${peakRps} RPS и удержании коннекта ${effDbMs.toFixed(1)} мс пула из ${pool} ${pluralRu(pool, ['соединения', 'соединений', 'соединений'])} не хватает (потолок ${maxRps} RPS). Очередь растёт без границ, ошибки достигают ~${errRatePct}%. Нужны оптимизация SQL, кэширование чтений или load shedding на входе.`;
      } else if (rawUtil >= 75) {
        verdict = `<strong>Опасная зона «колена кривой» (${utilPct}% пула):</strong> любая задержка автовакуума или всплеск трафика на 20% переведёт сервис в каскад таймаутов. Держите рабочую загрузку пула ниже 65–70% на расчётном пике.`;
      } else {
        verdict = `<strong>Здоровый запас прочности:</strong> на пике ${peakRps} RPS занято ~${utilPct}% пула, расчётный p99 около ${p99Ms} мс. До точки слома (${maxRps} RPS) есть пространство для фонового трафика и ребалансировки.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [rpsInput, dbMsInput, poolInput, burstInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [openLoopToggle, warmCacheToggle].forEach((el) => {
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
        dbMsInput.value = p.dbMs;
        poolInput.value = p.pool;
        burstInput.value = p.burst;
        openLoopToggle.checked = p.openLoop;
        warmCacheToggle.checked = p.warmCache;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Profiling Tabs */
    const tabBtns = rootEl.querySelectorAll('#profilingTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#profilingTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#loadTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 5. Quiz (6 scenario questions, answers across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы запустили k6 с <code>executor: constant-vus</code> (80 VU) против публичного REST API. Во время прогона база данных зависала на 1.5 секунды каждые полминуты, но итоговый p95 остался 190 мс. Что произошло?',
        options: [
          'База данных автоматически кэшировала все запросы и паузы не повлияли на пользователей.',
          'Закрытая модель (closed-loop) вызвала Coordinated Omission: VU остановились в ожидании ответа, сбросили входящий RPS и скрыли реальную очередь.',
          'k6 округляет все паузы длиннее 1 секунды до нуля при расчёте p95.',
          'Для REST API всегда достаточно 80 VU, нужно просто уменьшить sleep до нуля.'
        ],
        answer: 1,
        explanation: 'При фиксированном числе VU замедление сервера снижает темп генерации запросов. Для публичного API нужно использовать arrival-rate (открытую модель), чтобы входящий поток не зависел от тормозов сервера.'
      },
      {
        q: '2. В отчёте k6 после прогона с <code>constant-arrival-rate</code> на 1 000 RPS вы видите <code>p(99)=140ms</code>, <code>http_req_failed=0%</code>, но <code>dropped_iterations=4820</code>. Какой вывод правильный?',
        options: [
          'Прогон невалиден: генератор k6 (нехватка <code>maxVUs</code> или CPU) сам не смог выдержать 1 000 RPS, часть нагрузки не дошла до сервиса.',
          'Сервис справился блестяще — 4 820 итераций были оптимизированы через HTTP/2.',
          'Это нормальное поведение k6, если включён keep-alive.',
          'Нужно просто удалить метрику <code>dropped_iterations</code> из отчёта.'
        ],
        answer: 0,
        explanation: 'Ненулевой dropped_iterations означает, что k6 не хватило свободных VU или ресурсов машины для запуска запросов по расписанию. Такой тест занижает реальную нагрузку и не доказывает готовность к 1 000 RPS.'
      },
      {
        q: '3. Перед Чёрной пятницей нужно проверить две разные гипотезы: не течёт ли память в Go-сервисе за ночь и выдержит ли кэш мгновенный 6-кратный скачок от пуш-уведомления. Какие два профиля выбрать?',
        options: [
          'Два одинаковых Smoke-теста по 2 минуты с разным числом VU.',
          'Один 15-минутный Load-тест на 1× трафика — он закроет обе задачи.',
          'Soak-тест на 6–8 часов для поиска утечек памяти/горутин и Spike-тест с резким прыжком за 15 секунд для проверки всплеска.',
          'Достаточно поднять число подов вдвое без проведения тестов.'
        ],
        answer: 2,
        explanation: 'Утечки памяти и горутин проявляются только на длинном плато (Soak), а thundering herd и неготовность HPA — на мгновенном скачке (Spike). Один 15-минутный прогон обе проблемы пропустит.'
      },
      {
        q: '4. Во время stress-теста p99 у Go-сервиса вырос с 45 мс до 850 мс, но CPU контейнеров держится на 22%, а память ровная. Куда смотреть в первую очередь?',
        options: [
          'Переписать цикл сортировки в Go на ассемблер.',
          'Увеличить <code>limits.memory</code> в манифесте Kubernetes в 4 раза.',
          'Отключить TLS между ingress и приложением.',
          'Проверить время ожидания пула БД (<code>db.Stats().WaitDuration</code>), события ожидания в <code>pg_stat_activity</code> и медленные запросы в <code>pg_stat_statements</code>.'
        ],
        answer: 3,
        explanation: 'Низкий CPU приложения при взрывном росте p99 — классический признак ожидания I/O или блокировок: исчерпанного пула соединений БД, конкуренции за горячую строку или медленного внешнего сервиса.'
      },
      {
        q: '5. Почему в скрипте k6 для ручки <code>/api/v1/items/{id}</code> с 10 000 уникальных товаров обязательно задавать <code>tags: { name: "GET /items/:id" }</code>?',
        options: [
          'Без общего тега каждый уникальный URL порождает отдельную временную серию, что взрывает потребление памяти k6 и Prometheus/InfluxDB.',
          'Без тега k6 не умеет отправлять HTTP-метод GET.',
          'Тег автоматически включает кэширование на стороне PostgreSQL.',
          'Тег ускоряет DNS-резолв целевого хоста в два раза.'
        ],
        answer: 0,
        explanation: 'Высокая кардинальность URL в метриках быстро съедает гигабайты RAM у генератора и хранилища метрик. Агрегация по шаблону маршрута сохраняет читаемость отчёта и стабильность теста.'
      },
      {
        q: '6. На стенде в таблице <code>orders</code> лежит 2 000 строк, и stress-тест показывает потолок 1 500 RPS. Почему этой цифре нельзя верить при планировании продакшена с 40 миллионами строк?',
        options: [
          'Потому что k6 работает медленнее на больших базах данных.',
          'Потому что на 2 000 строк вся таблица помещается в оперативной памяти БД и быстрый <code>Seq Scan</code> маскирует отсутствующие индексы, которые на 40 млн строк положат диск.',
          'Потому что PostgreSQL меняет синтаксис SQL после миллиона строк.',
          'Потому что на 40 миллионах строк перестаёт работать пул соединений Go.'
        ],
        answer: 1,
        explanation: 'Планировщик PostgreSQL выбирает совершенно разные планы на 2 000 и 40 млн строк. Нагрузочный тест без реалистичного объёма данных и свежего ANALYZE проверяет кэш в RAM, а не реальную работу индексов и диска.'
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
