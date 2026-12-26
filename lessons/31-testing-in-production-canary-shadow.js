window.QA_LESSONS['31-testing-in-production-canary-shadow'] = {
  lead: 'Ни один staging-стенд не воспроизводит реальную энтропию продакшена: битые заголовки старых мобильных клиентов, живое распределение горячих ключей и одновременные пики партнёров. Разбираем, как безопасно проверять код на реальном трафике — разделяя деплой и релиз через фича-флаги, Shadow Traffic, Canary с автооткатом и круглосуточную синтетику.',
  html: `
    <section class="lesson-section">
      <h2 id="deploy-vs-release">Почему staging врёт и зачем разделять Deploy и Release</h2>
      <p>Фраза «тестировать в продакшене» когда-то звучала как признание в халатности. Сегодня в зрелых командах это обязательный слой верификации поверх автоматических тестов. Причина простая: staging по определению отличается от продакшена объёмом данных, сетевой топологией, кешами, внешними шлюзами и непредсказуемым поведением живых пользователей. Отказываться от проверок в проде — значит узнавать о редких багах сразу от 100% клиентов.</p>
      <p>Фундамент безопасного тестирования в продакшене — жёсткое разделение двух событий:</p>
      <ul>
        <li><strong>Deploy (доставка кода):</strong> новый бинарник Go или бандл фронтенда выкатан на серверы, но новая бизнес-логика выключена для пользователей. Это чисто техническая операция, которую можно делать десять раз в день.</li>
        <li><strong>Release (включение фичи):</strong> постепенная подача реального трафика на новый путь — сначала для сотрудников компании, потом на 1% пользователей, затем на 10%, 50% и 100%. Если метрики поплыли, фича выключается за секунду без повторной сборки и долгого отката контейнеров.</li>
      </ul>

      <div class="callout callout-accent">
        <div class="callout-title">Тестирование в проде дополняет CI, а не заменяет его</div>
        <p>Canary и фича-флаги никогда не оправдывают отсутствие интеграционных тестов или проверок контрактов. Они работают как контролируемый ограничитель радиуса поражения (blast radius) для того класса дефектов, который физически проявляется только на реальных данных и живой нагрузке.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="prod-rollout-pipeline">Конвейер безопасной выкатки: от тёмного запуска до 100%</h2>
      <p>Критичные изменения (новый движок расчёта цены, миграция поиска, переписывание хендлера чекаута) проходят через последовательные ворота. Нажмите на любой этап на схеме ниже, чтобы увидеть цель проверки, радиус поражения и условие перехода к следующему шагу.</p>

      <div class="widget-card" id="prodRolloutWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Пять этапов проверки изменений на живом трафике</div>
            <div class="widget-subtitle">Кликните по этапу (или нажмите Enter), чтобы разобрать механику и критерии безопасности</div>
          </div>
          <span class="badge badge-cobalt">Dark → Shadow → Canary → 100%</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Конвейер тестирования в продакшене: Feature Flags, Shadow Traffic, Canary, Progressive Rollout и Synthetic Probes">
              <defs>
                <marker id="qa31Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ОГРАНИЧЕНИЕ РАДИУСА ПОРАЖЕНИЯ ОТ 0% ДО 100% ТРАФИКА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="170" y1="88" x2="196" y2="88" marker-end="url(#qa31Arrow)" />
                <line class="svg-arrow" x1="354" y1="88" x2="380" y2="88" marker-end="url(#qa31Arrow)" />
                <line class="svg-arrow" x1="538" y1="88" x2="564" y2="88" marker-end="url(#qa31Arrow)" />
                <line class="svg-arrow" x1="658" y1="124" x2="658" y2="152" marker-end="url(#qa31Arrow)" />
                <line class="svg-arrow" x1="564" y1="184" x2="384" y2="184" marker-end="url(#qa31Arrow)" />
              </g>

              <g class="svg-node active" data-node="flags" tabindex="0">
                <rect x="26" y="54" width="144" height="70" rx="10" />
                <text class="node-label" x="98" y="83" text-anchor="middle">1. Feature Flags</text>
                <text class="node-sub" x="98" y="102" text-anchor="middle">0% · dogfooding</text>
              </g>

              <g class="svg-node" data-node="shadow" tabindex="0">
                <rect x="198" y="54" width="156" height="70" rx="10" />
                <text class="node-label" x="276" y="83" text-anchor="middle">2. Shadow / Dark</text>
                <text class="node-sub" x="276" y="102" text-anchor="middle">зеркало · parity diff</text>
              </g>

              <g class="svg-node" data-node="canary" tabindex="0">
                <rect x="382" y="54" width="156" height="70" rx="10" />
                <text class="node-label" x="460" y="83" text-anchor="middle">3. Canary 1–10%</text>
                <text class="node-sub" x="460" y="102" text-anchor="middle">автооткат по SLO</text>
              </g>

              <g class="svg-node" data-node="progressive" tabindex="0">
                <rect x="566" y="54" width="186" height="70" rx="10" />
                <text class="node-label" x="659" y="83" text-anchor="middle">4. Раскатка 25 → 100%</text>
                <text class="node-sub" x="659" y="102" text-anchor="middle">окна 15–30 мин</text>
              </g>

              <g class="svg-node" data-node="synthetics" tabindex="0">
                <rect x="26" y="154" width="356" height="58" rx="10" />
                <text class="node-label" x="204" y="179" text-anchor="middle">5. Синтетический мониторинг 24/7 (HTTP / Playwright)</text>
                <text class="node-sub" x="204" y="197" text-anchor="middle">непрерывные пробы ключевых путей · изоляция аналитики</text>
              </g>

              <g class="svg-node" data-node="rollback" tabindex="0">
                <rect x="566" y="154" width="186" height="58" rx="10" />
                <text class="node-label" x="659" y="179" text-anchor="middle">Kill-switch &amp; Rollback</text>
                <text class="node-sub" x="659" y="197" text-anchor="middle">возврат &lt; 60 сек · N-1 схема</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="prodRolloutInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="shadow-and-canary-code">Практика: Shadow-компаратор на Go и автоматический Canary-гейт</h2>
      <p>Когда команда переписывает критичный расчёт (например, новый тарифный движок или переезд с монолита на Go-микросервис), самый надёжный способ проверки — <strong>Shadow Traffic (Dark Launch)</strong>. Основной путь отвечает клиенту как раньше, а копия входного запроса асинхронно уходит в новую реализацию, после чего сравниваются результаты (parity check).</p>
      <p>Главная инженерная дисциплина здесь — <strong>абсолютная изоляция от основного потока</strong>: теневой вызов обязан иметь жёсткий таймаут, ограниченный буфер (если тень тормозит, запросы молча отбрасываются), перехват паник и строгий запрет на побочные эффекты (никаких списаний и писем из тени).</p>

      <pre><code>type ShadowComparator struct {
    sem      chan struct{} // bulkhead: не более 32 теневых вызовов одновременно
    shadowFn func(context.Context, QuoteReq) (QuoteResp, error)
    logger   *slog.Logger
}

func (s *ShadowComparator) CompareAsync(req QuoteReq, primary QuoteResp) {
    select {
    case s.sem &lt;- struct{}{}: // есть свободный слот — запускаем тень
    default:
        shadowDroppedTotal.Inc() // тень перегружена: отбрасываем, не мешая основному трафику
        return
    }

    go func() {
        defer func() {
            if r := recover(); r != nil {
                s.logger.Error("shadow panic recovered", "panic", r)
            }
            &lt;-s.sem
        }()

        // Независимый контекст: отмена клиентского запроса не должна рвать замер,
        // но жёсткий таймаут защищает от зависания горутин
        ctx, cancel := context.WithTimeout(context.Background(), 250*time.Millisecond)
        defer cancel()

        shadowResp, err := s.shadowFn(ctx, req)
        if err != nil {
            shadowErrorsTotal.Inc()
            return
        }
        if !primary.EqualPrice(shadowResp) {
            shadowMismatchTotal.Inc()
            s.logger.Warn("shadow parity mismatch",
                "order_id", req.OrderID,
                "primary_cents", primary.TotalCents,
                "shadow_cents", shadowResp.TotalCents,
            )
        }
    }()
}</code></pre>

      <p>После того как теневой прогон показал 0.00% расхождений на миллионе реальных запросов, трафик переводят на <strong>Canary Rollout</strong> с автоматическим анализом (например, Argo Rollouts или Flagger). Вместо ручного наблюдения за графиками контроллер каждые 2 минуты опрашивает Prometheus и откатывает канарейку сам, если доля ошибок выросла выше порога:</p>

      <pre><code>apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: checkout-canary-gate
spec:
  metrics:
    - name: canary-error-rate
      interval: 2m
      failureLimit: 2
      successCondition: result[0] &lt;= 0.005
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{app="checkout",role="canary",status=~"5.."}[5m]))
            /
            clamp_min(sum(rate(http_requests_total{app="checkout",role="canary"}[5m])), 1)</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="canary-blast-lab">Лаборатория: симулятор радиуса поражения и мощности Canary</h2>
      <p>Типичная ошибка при настройке канарейки — задать «1% трафика на 5 минут» для сервиса с 40 RPS. За 5 минут через канарейку пройдёт всего 120 запросов: на такой выборке невозможно статистически отличить реальный рост ошибок на 1% от случайного шума. Покрутите параметры ниже, чтобы подобрать процент канарейки и длительность окна под реальный трафик вашего сервиса.</p>

      <div class="widget-card" id="canaryCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор статистической мощности и риска Canary</div>
            <div class="widget-subtitle">Баланс между минимальным радиусом поражения и способностью поймать баг до 100% раскатки</div>
          </div>
          <span class="badge badge-accent">Canary Power Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="canaryPresets">
            <button type="button" class="preset-btn active" data-preset="low-rps-trap">Малый трафик + 1% (слепая канарейка)</button>
            <button type="button" class="preset-btn" data-preset="healthy-b2c">Боевой B2C (5% · 15 мин)</button>
            <button type="button" class="preset-btn" data-preset="subtle-bug">Тонкий баг +0.6% на 1 000 RPS</button>
            <button type="button" class="preset-btn" data-preset="aggressive">Агрессивный шаг 25% с крупным багом</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Суммарный трафик сервиса (RPS)</span>
                <span class="calc-field-val" id="pRpsVal">40 RPS</span>
              </span>
              <input type="range" id="pRpsInput" min="20" max="2000" step="20" value="40" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля трафика на Canary</span>
                <span class="calc-field-val" id="pCanaryVal">1%</span>
              </span>
              <input type="range" id="pCanaryInput" min="1" max="50" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Базовый уровень ошибок в стабильной версии</span>
                <span class="calc-field-val" id="pBaseErrVal">0.2%</span>
              </span>
              <input type="range" id="pBaseErrInput" min="1" max="20" step="1" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Скрытый баг в релизе (добавочные ошибки)</span>
                <span class="calc-field-val" id="pBugLiftVal">+1.0 п.п.</span>
              </span>
              <input type="range" id="pBugLiftInput" min="2" max="50" step="2" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Окно наблюдения на шаге канарейки</span>
                <span class="calc-field-val" id="pWindowVal">10 минут</span>
              </span>
              <input type="range" id="pWindowInput" min="5" max="60" step="5" value="10" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="autoRollbackToggle" checked />
              <span>Автоматический откат по PromQL (без ожидания человека)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="flagKillToggle" checked />
              <span>Фича-флаг с kill-switch поверх канарейки</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Запросов через Canary за окно</div>
              <div class="metric-value" id="pSampleVal">240</div>
              <div class="metric-hint" id="pSampleHint">Слишком малая выборка</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Уверенность детекции бага</div>
              <div class="metric-value" id="pDetectVal">46%</div>
              <div class="metric-hint" id="pDetectHint">Высокий риск пропустить баг</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Затронуто ошибками до отката</div>
              <div class="metric-value" id="pBlastVal">3 запроса</div>
              <div class="metric-hint" id="pBlastHint">Низкий радиус поражения</div>
            </div>
          </div>

          <div class="bar-rows" id="canaryBars"></div>
          <div class="calc-verdict" id="canaryVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="prod-techniques-compare">Выбор техники под риск: флаги, Canary, Blue/Green, Shadow и синтетика</h2>
      <p>Не нужно применять все пять техник к каждому мелкому изменению текста кнопки. Переключите вкладки, чтобы выбрать минимально достаточный инструмент под тип задачи.</p>

      <div class="widget-card" id="prodCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Матрица выбора продакшен-верификации</div>
            <div class="widget-subtitle">Когда окупаются Feature Flags, Shadow Traffic, Canary/Blue-Green и Synthetic Probes</div>
          </div>
          <span class="badge badge-violet">Rollout Strategy</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="flags-tab">Feature Flags</button>
            <button type="button" class="tab-btn" data-tab="shadow-tab">Shadow Traffic</button>
            <button type="button" class="tab-btn" data-tab="canary-bg-tab">Canary vs Blue/Green</button>
            <button type="button" class="tab-btn" data-tab="synth-tab">Синтетика 24/7</button>
          </div>

          <div class="tab-panel active" data-panel="flags-tab">
            <p><strong>Лучше всего подходит для:</strong> продуктовых фич, постепенного открытия по сегментам (сотрудники → бета-клиенты → регион → все), быстрых рубильников отключения тяжёлых блоков.</p>
            <p><strong>Главное правило гигиены:</strong> у каждого релизного флага при создании должна быть дата истечения (TTL, например 30 дней) и задача на удаление мёртвой ветки после 100% раскатки. Иначе через год в коде накопятся 40 переплетённых <code>if flag.Enabled()</code>, комбинации которых никто не способен протестировать.</p>
          </div>

          <div class="tab-panel" data-panel="shadow-tab">
            <p><strong>Лучше всего подходит для:</strong> переписывания алгоритмов ранжирования, расчёта цен, поиска, миграции чтения на новую БД или переезда сервиса на другой стек.</p>
            <p><strong>Жёсткое ограничение:</strong> идеально работает на идемпотентных операциях чтения и вычислений. Для мутирующих операций (списание денег, отправка SMS) теневой путь обязан писать либо в изолированное теневое хранилище, либо использовать dry-run адаптер — иначе каждый заказ сдублируется.</p>
          </div>

          <div class="tab-panel" data-panel="canary-bg-tab">
            <p><strong>Blue/Green</strong> держит два полных комплекта среды и переключает 100% трафика одним щелчком. Откат мгновенный, но если в новой версии баг, он задевает сразу всех пользователей на те минуты, пока вы реагируете. <strong>Canary</strong> отдаёт новой версии 2–10% трафика, позволяя сравнить метрики новой и старой версий бок о бок на одном и том же живом потоке.</p>
            <p>Для обоих подходов обязательно правило обратной совместимости схемы БД (Expand-Contract из урока 16): откат бинарника невозможен, если новая версия уже удалила колонку или поменяла формат записи в Redis.</p>
          </div>

          <div class="tab-panel" data-panel="synth-tab">
            <p><strong>Синтетический мониторинг</strong> (Synthetic Probes) — это 3–5 лёгких скриптов (HTTP или Playwright), которые каждые 1–5 минут снаружи, с точки зрения реального пользователя, проверяют главные пути: логин, поиск, открытие карточки, создание тестового черновика заказа. Они особенно ценны ночью и на низкотрафиковых регионах, где живых пользователей слишком мало, чтобы быстро поднять алерт по error rate.</p>
            <p>Обязательно помечайте синтетические аккаунты и запросы (заголовок <code>X-Synthetic: true</code>, отдельный тестовый тенант), чтобы они не портили продуктовую аналитику, биллинг и реальные склады.</p>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Техника</th>
              <th>Радиус поражения</th>
              <th>Что ловит лучше всего</th>
              <th>Главное требование</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Feature Flags</strong></td>
              <td class="mono">0% → сотрудники → сегмент</td>
              <td>Логика новых фич, UX, быстрый рубильник отключения.</td>
              <td>Жёсткий TTL и чистка старых веток в следующем спринте.</td>
            </tr>
            <tr>
              <td><strong>Shadow Traffic</strong></td>
              <td class="mono">0% клиентских ответов</td>
              <td>Расхождения расчётов (parity) и p99 на живых входах.</td>
              <td>Отсутствие побочных эффектов и семафор (bulkhead) в тени.</td>
            </tr>
            <tr>
              <td><strong>Canary Rollout</strong></td>
              <td class="mono">1–10% живого трафика</td>
              <td>Регрессии 5xx/4xx, p99 и конверсии на реальном потоке.</td>
              <td>Достаточная выборка, N-1 совместимость БД и автооткат.</td>
            </tr>
            <tr>
              <td><strong>Blue/Green</strong></td>
              <td class="mono">100% (откат за секунды)</td>
              <td>Быстрое переключение окружения при простом откате.</td>
              <td>Двойной запас ресурсов и полная совместимость схемы БД.</td>
            </tr>
            <tr>
              <td><strong>Синтетика 24/7</strong></td>
              <td class="mono">0% живых клиентов</td>
              <td>Падения CDN/WAF, TLS и логина ночью при нулевом трафике.</td>
              <td>Изолированный тестовый тенант, скрытый от аналитики.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="prod-testing-traps">Пять ловушек тестирования в продакшене</h2>
      <p>Неудачная настройка канарейки или теневого трафика способна сама стать причиной инцидента. Проверьте свой процесс по пяти типичным ошибкам.</p>

      <div class="accordion-list" id="prodTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Теневой трафик вызывает реальные побочные эффекты</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Классическая авария: команда зеркалирует HTTP-трафик на уровне Nginx/Envoy в новый сервис, забыв, что сервис отправляет пуш-уведомления, письма или события в общую Kafka. Клиенты получают по два письма, а аналитика удваивает выручку. В теневом режиме внешние клиенты и продюсеры событий должны подменяться на no-op/dry-run реализации по явному режиму запуска.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Сравнивать канарейку со вчерашним днём вместо текущего baseline</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Трафик в 10:00 вторника и 10:00 понедельника различается. Сила канарейки — в одновременном сравнении (canary vs baseline) на одном и том же 5-минутном окне. Чтобы сравнение было честным, baseline-под должен иметь такой же «возраст» прогрева кэша, как и канареечный, иначе холодный кэш канарейки вызовет ложный откат по p99.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Бессмертное кладбище фича-флагов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Когда флаг остаётся в коде на год, старую ветку перестают поддерживать. Однажды кто-то случайно выключает древний флаг в админке, и код прыгает в давно сломанную ветку, несовместимую с текущей схемой БД (история падения Knight Capital на $440 млн — самый известный урок переиспользования старых флагов). Удаляйте релизный флаг в следующем спринте после 100% выкатки.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Канарейка без липких сессий ломает пользовательский опыт</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если на 10% канарейки поменялся UI или формат пагинации, а балансировщик раскидывает каждый отдельный HTTP-запрос случайно, один пользователь на первом клике видит новую версию, а на втором — старую. Для пользовательских фич привязывайте попадание в когорту к стабильному хэшу <code>hash(user_id + flag_key) % 100</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 5. Сделать автоматический откат, который никогда не проверяли</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Команда настраивает Argo Rollouts, но ни разу не проверяет, срабатывает ли автооткат на реальном сбое. В критический момент выясняется, что PromQL-запрос вернул пустой вектор из-за опечатки в лейбле <code>role="canary"</code>, и сломанный релиз спокойно доехал до 100%. Раз в квартал проверяйте откат канарейки на преднамеренно сломанной заглушке на staging.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите безопасное инженерное решение для шести сценариев тестирования на живом трафике.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: план безопасной выкатки для следующей крупной фичи</div>
        <p>Выберите ближайшую рискованную задачу из вашего бэклога (изменение расчёта, новая интеграция, рефакторинг горячего пути). Опишите в заметках четырьмя пунктами: 1) нужен ли фича-флаг и какой у него TTL на удаление; 2) можно ли прогнать новую логику в Shadow-режиме без побочных эффектов; 3) какой процент и длительность окна канарейки дадут минимум 5 000 запросов выборки; 4) по какой конкретной метрике произойдёт автоматический откат.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Cindy Sridharan — «Testing in Production, the Safe Way»</strong> — фундаментальная статья о том, почему staging недостаточен и как сочетать Shadow Traffic, Canary, Feature Flags и мониторинг.</li>
        <li><strong>Pete Hodgson / Martin Fowler — «Feature Toggles (aka Feature Flags)»</strong> — классификация флагов (Release, Experiment, Ops, Permission) и правила борьбы с техническим долгом флагов.</li>
        <li><strong>Argo Rollouts Documentation — Canary &amp; Analysis Concepts</strong> — практическая модель автоматической оценки канареек по метрикам Prometheus.</li>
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

    /* 1. Interactive Rollout Pipeline SVG */
    const rolloutNodes = {
      flags: {
        title: '1. Feature Flags и Dogfooding (0% внешних пользователей)',
        badge: 'Deploy ≠ Release',
        desc: 'Код доставляется в продакшен выключенным. Сначала флаг включают для разработчиков и внутренних аккаунтов компании: проверяется работа на реальных данных и прод-инфраструктуре без риска для клиентов.',
        leftLabel: 'Что проверяет',
        leftVal: 'Реальные секреты, конфиги, сетевые маршруты, совместимость с живыми данными в БД и UX в браузере на настоящей среде.',
        rightLabel: 'Обязательная дисциплина',
        rightVal: 'У релизного флага сразу задаётся срок жизни (2–4 недели) и тикет на вычистку после 100% раскатки.'
      },
      shadow: {
        title: '2. Shadow Traffic / Dark Launch (зеркалирование без влияния на ответ)',
        badge: '0% видимого риска · 100% реальных входов',
        desc: 'Копия живого запроса асинхронно отправляется в новую реализацию. Ответ пользователю отдаёт проверенный старый путь, а компаратор логирует любые расхождения (parity diff) и замеряет реальный p99 новинки.',
        leftLabel: 'Что ловит лучше всего',
        leftVal: 'Скрытые расхождения в округлении, редкие комбинации входных параметров и неожиданный рост CPU на реальных данных.',
        rightLabel: 'Главное ограничение',
        rightVal: 'Строгий запрет на реальные побочные эффекты из тени (платежи, письма, запись в общие таблицы) и жёсткий bulkhead по слотам.'
      },
      canary: {
        title: '3. Canary Rollout (1–10% живого трафика)',
        badge: 'Автоматическая оценка по метрикам',
        desc: 'Небольшая доля реального трафика переключается на новую версию. Контроллер сравнивает 5xx, 4xx, p99 и ключевую бизнес-метрику канарейки против стабильного baseline в том же временном окне.',
        leftLabel: 'Когда переходить дальше',
        leftVal: 'Когда через канарейку прошло достаточно запросов для статистической значимости, а отклонение от baseline в пределах нормы.',
        rightLabel: 'Когда откатываться',
        rightVal: 'Автоматически при пробое порога ошибок, росте p99 или аномальном падении бизнес-конверсии.'
      },
      progressive: {
        title: '4. Ступенчатая раскатка (25% → 50% → 100%)',
        badge: 'Контроль масштабирования и пулов',
        desc: 'Некоторые проблемы не видны на 5% трафика — например, нехватка соединений к БД, переполнение Redis или узкое место в общем консьюмере. Промежуточные ступени с паузами 15–30 минут выявляют нагрузочные эффекты до 100%.',
        leftLabel: 'Что смотреть на 25–50%',
        leftVal: 'Нагрузку на общие ресурсы: CPU/IOPS PostgreSQL, длину очередей Kafka, потребление памяти и квоты внешних API.',
        rightLabel: 'Чего не делать',
        rightVal: 'Не оставлять незавершённую раскатку на 50% на выходные — старая и новая версии должны свестись к одному состоянию.'
      },
      synthetics: {
        title: '5. Синтетический мониторинг 24/7 (Synthetic Probes)',
        badge: 'Проверка снаружи каждые 1–5 мин',
        desc: 'Автоматические пробы (HTTP-скрипты и тонкий Playwright) непрерывно проходят ключевые пользовательские маршруты через реальный DNS, CDN и балансировщик, даже когда в 4 утра нет живых клиентов.',
        leftLabel: 'Что ловит быстрее всех',
        leftVal: 'Истёкшие TLS-сертификаты, сломанные правила WAF/CDN, поломку логина и недоступность отдельных регионов.',
        rightLabel: 'Как не сломать аналитику',
        rightVal: 'Используйте выделенные тестовые аккаунты, маркер X-Synthetic и очистку/изоляцию тестовых сущностей.'
      },
      rollback: {
        title: 'Kill-switch и быстрый откат (< 60 секунд)',
        badge: 'Обратная совместимость N-1',
        desc: 'Последняя страховка: возможность выключить флаг за секунду или откатить образ контейнера на предыдущую версию без ожидания новой сборки CI.',
        leftLabel: 'Необходимое условие',
        leftVal: 'Миграции БД и форматы кэша обязаны быть обратно совместимы со старым бинарником (Expand-Contract).',
        rightLabel: 'Проверка готовности',
        rightVal: 'План отката проверяется заранее, а не придумывается в момент, когда 500-е сыпятся на главную страницу.'
      }
    };

    const inspectorEl = rootEl.querySelector('#prodRolloutInspector');
    const svgNodes = rootEl.querySelectorAll('#prodRolloutWidget .svg-node');

    function selectRolloutNode(key) {
      const d = rolloutNodes[key] || rolloutNodes.flags;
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
      n.addEventListener('click', () => selectRolloutNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRolloutNode(n.dataset.node);
        }
      });
    });
    selectRolloutNode('flags');

    /* 2. Interactive Canary Statistical Power & Blast Radius Calculator */
    const presets = {
      'low-rps-trap': { rps: 40, canaryPct: 1, baseErr: 2, bugLift: 10, windowMin: 10, autoRollback: true, flagKill: true },
      'healthy-b2c': { rps: 400, canaryPct: 5, baseErr: 3, bugLift: 16, windowMin: 15, autoRollback: true, flagKill: true },
      'subtle-bug': { rps: 1000, canaryPct: 10, baseErr: 5, bugLift: 6, windowMin: 30, autoRollback: true, flagKill: true },
      aggressive: { rps: 1600, canaryPct: 25, baseErr: 2, bugLift: 30, windowMin: 20, autoRollback: false, flagKill: false }
    };

    const rpsInput = rootEl.querySelector('#pRpsInput');
    const canaryInput = rootEl.querySelector('#pCanaryInput');
    const baseErrInput = rootEl.querySelector('#pBaseErrInput');
    const bugLiftInput = rootEl.querySelector('#pBugLiftInput');
    const windowInput = rootEl.querySelector('#pWindowInput');
    const autoRollbackToggle = rootEl.querySelector('#autoRollbackToggle');
    const flagKillToggle = rootEl.querySelector('#flagKillToggle');

    const rpsVal = rootEl.querySelector('#pRpsVal');
    const canaryVal = rootEl.querySelector('#pCanaryVal');
    const baseErrVal = rootEl.querySelector('#pBaseErrVal');
    const bugLiftVal = rootEl.querySelector('#pBugLiftVal');
    const windowVal = rootEl.querySelector('#pWindowVal');

    const sampleVal = rootEl.querySelector('#pSampleVal');
    const sampleHint = rootEl.querySelector('#pSampleHint');
    const detectVal = rootEl.querySelector('#pDetectVal');
    const detectHint = rootEl.querySelector('#pDetectHint');
    const blastVal = rootEl.querySelector('#pBlastVal');
    const blastHint = rootEl.querySelector('#pBlastHint');
    const barsEl = rootEl.querySelector('#canaryBars');
    const verdictEl = rootEl.querySelector('#canaryVerdict');
    const presetBtns = rootEl.querySelectorAll('#canaryPresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    // Approximate standard normal CDF (Abramowitz & Stegun) for statistical power estimate
    function normalCdf(z) {
      const t = 1 / (1 + 0.2316419 * Math.abs(z));
      const d = 0.39894228 * Math.exp(-0.5 * z * z);
      const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
      return z >= 0 ? 1 - p : p;
    }

    function updateCalc() {
      const totalRps = Number(rpsInput.value);
      const canaryPct = Number(canaryInput.value);
      const baseErrPct = Number(baseErrInput.value) / 10;
      const bugLiftPct = Number(bugLiftInput.value) / 10;
      const windowMin = Number(windowInput.value);
      const hasAutoRollback = autoRollbackToggle.checked;
      const hasFlagKill = flagKillToggle.checked;

      rpsVal.textContent = `${totalRps} RPS`;
      canaryVal.textContent = `${canaryPct}%`;
      baseErrVal.textContent = `${baseErrPct.toFixed(1)}%`;
      bugLiftVal.textContent = `+${bugLiftPct.toFixed(1)} п.п.`;
      windowVal.textContent = `${windowMin} ${pluralRu(windowMin, ['минута', 'минуты', 'минут'])}`;

      const canaryRps = (totalRps * canaryPct) / 100;
      const sampleCount = Math.max(1, Math.round(canaryRps * windowMin * 60));

      const p0 = baseErrPct / 100;
      const p1 = Math.min(0.95, (baseErrPct + bugLiftPct) / 100);
      const se = Math.sqrt((p0 * (1 - p0) + p1 * (1 - p1)) / sampleCount);
      const zScore = se > 0 ? (p1 - p0) / se : 10;
      // Power at alpha=0.05 one-sided (z_crit = 1.645)
      const rawPower = normalCdf(zScore - 1.645) * 100;
      const detectProb = clamp(Math.round(rawPower), 5, 99);

      // Expected buggy requests before rollback triggers
      const reactionFactor = hasAutoRollback ? 0.35 : 1.0;
      const effectiveWindowSec = hasAutoRollback ? Math.min(windowMin * 60, 300) : windowMin * 60;
      const affectedErrors = Math.max(
        1,
        Math.round(canaryRps * effectiveWindowSec * (bugLiftPct / 100) * (hasFlagKill ? 0.8 : 1.0) * (detectProb >= 75 ? reactionFactor + 0.35 : 1.0))
      );

      // Blast radius score (higher = safer)
      const totalWindowReq = totalRps * windowMin * 60;
      const affectedSharePct = (affectedErrors / Math.max(1, totalWindowReq)) * 100;
      const blastSafety = clamp(Math.round(100 - canaryPct * 1.4 - (hasAutoRollback ? 0 : 18) - (hasFlagKill ? 0 : 10)), 10, 96);
      const rollbackSpeed = hasFlagKill ? 96 : hasAutoRollback ? 84 : 38;

      sampleVal.textContent = sampleCount.toLocaleString('ru-RU');
      sampleHint.textContent =
        sampleCount < 1000
          ? 'Слишком малая выборка для тонких сбоев'
          : sampleCount < 10000
          ? 'Хватит для заметных регрессий'
          : 'Мощная выборка: видны даже малые отклонения';

      detectVal.textContent = `${detectProb}%`;
      detectHint.textContent =
        detectProb >= 85
          ? 'Сигнал чётко отделим от шума'
          : detectProb >= 60
          ? 'Пограничная чувствительность'
          : 'Высокий шанс пропустить баг на 100%';

      blastVal.textContent = `${affectedErrors.toLocaleString('ru-RU')} ${pluralRu(affectedErrors, ['ошибка', 'ошибки', 'ошибок'])}`;
      blastHint.textContent =
        affectedSharePct < 0.1
          ? `Менее 0.1% от общего трафика (${canaryPct}% когорта)`
          : `~${affectedSharePct.toFixed(2)}% от общего трафика за окно`;

      const rows = [
        { label: 'Мощность детекции', val: detectProb, note: `${detectProb}% шанс поймать` },
        { label: 'Сдерживание радиуса', val: blastSafety, note: `${canaryPct}% трафика` },
        { label: 'Скорость отката', val: rollbackSpeed, note: hasFlagKill ? '< 5 сек (флаг)' : hasAutoRollback ? '~1–2 мин' : 'ручной 10+ мин' }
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

      let verdict = '';
      if (detectProb < 65) {
        verdict = `<strong>«Слепая» канарейка:</strong> за ${windowMin} ${pluralRu(windowMin, ['минуту', 'минуты', 'минут'])} через ${canaryPct}% пройдёт всего ${sampleCount.toLocaleString('ru-RU')} ${pluralRu(sampleCount, ['запрос', 'запроса', 'запросов'])} — шанс отличить баг +${bugLiftPct.toFixed(1)} п.п. от шума лишь ${detectProb}%. Поднимите долю канарейки до 5–10%, увеличьте окно или добавьте синтетические пробы.`;
      } else if (canaryPct >= 20 && !hasAutoRollback) {
        verdict = `<strong>Слишком широкий радиус без страховки:</strong> ${canaryPct}% трафика без автоотката отдадут ~${affectedErrors.toLocaleString('ru-RU')} ${pluralRu(affectedErrors, ['клиентскую ошибку', 'клиентские ошибки', 'клиентских ошибок'])}, прежде чем дежурный успеет среагировать. Снизьте стартовый шаг до 5% и подключите автоматический PromQL-гейт.`;
      } else {
        verdict = `<strong>Сбалансированный Canary-гейт:</strong> выборка ${sampleCount.toLocaleString('ru-RU')} ${pluralRu(sampleCount, ['запрос', 'запроса', 'запросов'])} даёт ${detectProb}% вероятности поймать регрессию +${bugLiftPct.toFixed(1)} п.п. до выхода на 100%, ограничивая удар до ~${affectedErrors.toLocaleString('ru-RU')} ${pluralRu(affectedErrors, ['ошибки', 'ошибок', 'ошибок'])}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [rpsInput, canaryInput, baseErrInput, bugLiftInput, windowInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [autoRollbackToggle, flagKillToggle].forEach((el) => {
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
        canaryInput.value = p.canaryPct;
        baseErrInput.value = p.baseErr;
        bugLiftInput.value = p.bugLift;
        windowInput.value = p.windowMin;
        autoRollbackToggle.checked = p.autoRollback;
        flagKillToggle.checked = p.flagKill;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Comparison Tabs */
    const tabBtns = rootEl.querySelectorAll('#prodCompareWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#prodCompareWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#prodTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Вы переписали сервис расчёта стоимости доставки с PHP на Go и хотите проверить 100% совпадение расчётов на реальных корзинах до переключения пользователей. Какая техника подойдёт лучше всего?',
        options: [
          'Мгновенный Blue/Green на 100% пользователей в час пик.',
          'Shadow Traffic (Dark Launch) с асинхронным компаратором ответов (parity check), жёстким таймаутом и лимитом слотов.',
          'Отключение всех unit-тестов и ручная проверка 5 корзин.',
          'Увеличение числа реплик старого PHP-сервиса вдвое.'
        ],
        answer: 1,
        explanation: 'Shadow Traffic прогоняет новый Go-сервис по реальным входным данным без влияния на клиентские ответы и фиксирует каждое расхождение в копейках до переключения живого трафика.'
      },
      {
        q: '2. Внедряя Shadow Traffic для ручки создания заказа <code>POST /orders</code>, команда просто включила зеркалирование трафика в Nginx на новый сервис. Какой инцидент почти гарантированно произойдёт?',
        options: [
          'Новый сервис выполнит реальные побочные эффекты — дубли списаний, повторные письма, лишние события в Kafka или конфликт записей в БД.',
          'Nginx перестанет поддерживать HTTPS.',
          'Старый сервис ускорится в два раза.',
          'Браузеры пользователей начнут показывать два окна одновременно.'
        ],
        answer: 0,
        explanation: 'Слепое зеркалирование мутирующих запросов без dry-run режима и изоляции внешних адаптеров запускает реальные побочные эффекты повторно.'
      },
      {
        q: '3. У B2B-сервиса пиковый трафик составляет 30 RPS. Команда настроила Canary на 1% трафика длительностью 5 минут и надеется ловить регрессию +0.5% ошибок. Почему этот гейт не сработает?',
        options: [
          'Потому что PromQL не умеет считать проценты на B2B-трафике.',
          'Потому что 30 RPS слишком много для одного пода Go.',
          'За 5 минут через 1% пройдёт около 90 запросов — статистической мощности не хватит, чтобы отличить +0.5% ошибок от нуля.',
          'Потому что канарейка работает только для фронтенда, а не для API.'
        ],
        answer: 2,
        explanation: 'На 90 запросах ожидаемое число дополнительных ошибок меньше единицы (0.45). Для сервисов с низким RPS нужны более широкий шаг канарейки, более длинное окно и синтетические пробы.'
      },
      {
        q: '4. Зачем релизным фича-флагам назначать срок жизни (TTL) и задачу на удаление сразу при создании?',
        options: [
          'Потому что сервисы фича-флагов удаляют аккаунт через 30 дней.',
          'Чтобы код компилировался без флага <code>-race</code>.',
          'Чтобы не писать интеграционные тесты для новых веток.',
          'Чтобы не копить мёртвые ветки и взрыв комбинаций флагов, которые невозможно тестировать и опасно случайно переключить спустя год.'
        ],
        answer: 3,
        explanation: 'Неубранные флаги превращаются в скрытый технический долг и источник тяжёлых аварий при случайном переключении устаревшего рубильника.'
      },
      {
        q: '5. Почему при оценке Canary важно сравнивать новую версию с параллельно работающим baseline в том же 5-минутном окне, а не со средним значением за прошлую неделю?',
        options: [
          'Внешние факторы (всплеск ботов, тормоза платёжного шлюза, время суток) одинаково влияют на оба потока в одном окне, позволяя выделить именно эффект нового релиза.',
          'Prometheus хранит метрики только 5 минут и удаляет прошлую неделю.',
          'Baseline-поды никогда не получают ошибок 5xx.',
          'Сравнение в одном окне отменяет необходимость в логировании.'
        ],
        answer: 0,
        explanation: 'Параллельное сравнение (canary vs baseline) отсекает внешний шум и суточные колебания трафика, снижая долю ложных откатов.'
      },
      {
        q: '6. Ночью в 03:30 после обновления правил WAF перестал открываться экран оплаты, но живых покупателей в этот час почти нет, и алерт по error rate молчит до утра. Что закрывает эту слепую зону?',
        options: [
          'Поднятие line coverage в unit-тестах до 98%.',
          'Замена всех интеграционных тестов на снапшоты.',
          'Синтетический мониторинг (Synthetic Probes): регулярные внешние пробы критических маршрутов каждые 2–5 минут с изоляцией тестовых данных.',
          'Запрет на любые деплои по вторникам.'
        ],
        answer: 2,
        explanation: 'Синтетические пробы создают постоянный контролируемый сигнал снаружи системы и обнаруживают падение критических путей даже при нулевом пользовательском трафике.'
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
