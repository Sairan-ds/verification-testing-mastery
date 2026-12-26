window.QA_LESSONS['24-spec-first-and-independent-audit'] = {
  lead: 'Если один агент в одной сессии пишет код и сам же сочиняет тесты, он проверяет собственные допущения, а не требования бизнеса. Разбираем рабочий цикл «Спека → Красные тесты → Код → Независимый агент-аудитор», который превращает ИИ из генератора иллюзий в реальную замену ручного QA.',
  html: `
    <section class="lesson-section">
      <h2 id="shared-context-bias">Ловушка общего контекста: почему автор не должен проверять себя сам</h2>
      <p>В классической разработке причина отделения QA от автора кода была простой: человек, который четыре часа писал функцию, видит в ней то, что <em>хотел</em> написать, а не то, что реально получилось. С кодинг-агентами этот эффект ещё жёстче — его усиливает сама механика окна контекста.</p>
      <p>Пока агент реализует задачу, его контекст заполняется промежуточными компромиссами: «тут я пропустил проверку валюты, потому что в структуре её нет», «тут добавил ранний <code>return nil</code>, чтобы не падало». Когда в следующем сообщении вы просите того же агента написать тесты, вся история этих упрощений уже лежит в его внимании. Он автоматически обходит острые углы и проверяет только ту модель мира, которую сам построил.</p>
      <p>Решение опирается на два приёма: <strong>сдвиг тестов до кода (Spec-First / Red Tests)</strong> и <strong>изоляция контекста аудитора (Dual-Agent Adversarial Review)</strong>. Первый лишает агента возможности подогнать ожидания под готовую реализацию; второй запускает проверку глазами «враждебного» ревьюера, который видит только требования и итоговый diff.</p>

      <div class="widget-card" id="dualAgentWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конвейер Spec-First + Независимый агент-аудитор</div>
            <div class="widget-subtitle">Кликните по любому этапу (или нажмите Enter), чтобы увидеть вход, выход и жёсткий гейт перехода</div>
          </div>
          <span class="badge badge-cobalt">Spec → Red → Green → Audit</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Шесть шагов агентной верификации от спецификации до независимого аудита и мержа">
              <defs>
                <marker id="qa24Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">КОНТРАКТ И КРАСНЫЕ ТЕСТЫ ДО КОДА</text>

              <rect x="396" y="14" width="370" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">РЕАЛИЗАЦИЯ И ЧИСТЫЙ КОНТЕКСТ АУДИТА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa24Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa24Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="86" marker-end="url(#qa24Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa24Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa24Arrow)" />
              </g>

              <g class="svg-node active" data-node="spec" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Исполнимая спека</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">инварианты · права · API</text>
              </g>

              <g class="svg-node" data-node="red" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Красные тесты</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">падают по нужной причине</text>
              </g>

              <g class="svg-node" data-node="lock" tabindex="0">
                <rect x="28" y="146" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="174" text-anchor="middle">3. Заморозка ассертов (Read-Only Spec Tests)</text>
                <text class="node-sub" x="196" y="193" text-anchor="middle">git diff tests == 0 во время реализации</text>
              </g>

              <g class="svg-node" data-node="impl" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Код под зелёный CI</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">go test -race + lint</text>
              </g>

              <g class="svg-node" data-node="auditor" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Агент-аудитор</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">чистый контекст · поиск дыр</text>
              </g>

              <g class="svg-node" data-node="human" tabindex="0">
                <rect x="414" y="146" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="174" text-anchor="middle">6. 5 минут человека и финальный Merge Gate</text>
                <text class="node-sub" x="583" y="193" text-anchor="middle">разбор находок аудитора + ручной дым</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="dualAgentInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="executable-spec">Спецификация без двусмысленностей: топливо для агента</h2>
      <p>Размытая задача вроде «сделай отмену бронирования с возвратом денег» гарантирует сбой: агент сам придумает правила округления, таймзону дедлайна и поведение при повторном клике. Хорошая спецификация занимает 15–25 строк, но убирает 90% пространства для фантазии.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Размытое требование</th>
              <th>Проверяемый инвариант для теста</th>
              <th>Коды / состояния</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>«Пользователь может отменить заказ до отгрузки»</td>
              <td>Отмена разрешена только в статусах <code>created</code> и <code>paid</code>; при <code>shipped</code> или <code>delivered</code> возвращается конфликт, статус не меняется.</td>
              <td class="mono">200 OK / 409 Conflict</td>
            </tr>
            <tr>
              <td>«Повторная отмена не должна ломать систему»</td>
              <td>Повторный <code>POST /orders/{id}/cancel</code> на уже отменённый заказ идемпотентен: не создаёт второй возврат в таблице <code>refunds</code>.</td>
              <td class="mono">200 OK · refunds count == 1</td>
            </tr>
            <tr>
              <td>«Только владелец отменяет свой заказ»</td>
              <td>Запрос с токеном другого пользователя того же или чужого тенанта не меняет заказ и не раскрывает его детали.</td>
              <td class="mono">404 Not Found (или 403)</td>
            </tr>
            <tr>
              <td>«Промокод возвращается пользователю»</td>
              <td>Если заказ отменён до отгрузки, счётчик использований промокода уменьшается на 1 в той же транзакции БД.</td>
              <td class="mono">atomic TX · rollback on fail</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Удобно хранить короткий файл <code>SPEC.md</code> прямо в ветке (или в описании задачи) до старта кодирования. Вот компактный шаблон, по которому агент безошибочно строит падающие тесты:</p>
      <pre><code># SPEC: POST /api/v1/orders/{id}/cancel
## Invariants
1. Allowed source states: created, paid. Any other state -&gt; 409 ERR_ORDER_NOT_CANCELLABLE.
2. AuthZ: actor.ID == order.UserID OR actor.Role == "support_admin". Otherwise -&gt; 404.
3. Idempotency: cancelling an already cancelled order returns 200 with existing refund_id;
   table refunds MUST still have exactly 1 row for order_id.
4. Atomicity: order status update, refund outbox event, and promo release run in 1 SQL TX.
5. Concurrency: 10 parallel cancel requests for 1 paid order produce exactly 1 refund event.</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="red-test-first">Красный тест до реализации: как зафиксировать контракт в Go</h2>
      <p>Первый агент получает только <code>SPEC.md</code> и существующие интерфейсы/роутер, после чего пишет интеграционные тесты. Ключевой шаг — запустить <code>go test</code> <em>до реализации</em> и убедиться, что тесты падают по делу (например, <code>got 404/501, want 200</code> или <code>refunds count 0, want 1</code>), а не из-за синтаксической ошибки.</p>

      <pre><code>func TestCancelOrder_SpecContract(t *testing.T) {
    env := newTestEnv(t) // реальный HTTP-роутер + Testcontainers Postgres

    t.Run("rejects foreign user without leaking or mutating order", func(t *testing.T) {
        orderID := env.SeedPaidOrder(t, "user-alice", 4500)

        resp := env.DoCancel(t, "user-bob", orderID)
        require.Equal(t, http.StatusNotFound, resp.StatusCode)
        assert.Equal(t, "paid", env.OrderStatus(t, orderID))
        assert.Equal(t, 0, env.RefundCount(t, orderID))
    })

    t.Run("ten concurrent cancels create exactly one refund", func(t *testing.T) {
        orderID := env.SeedPaidOrder(t, "user-alice", 4500)

        start := make(chan struct{})
        var wg sync.WaitGroup
        codes := make([]int, 10)

        for i := 0; i &lt; 10; i++ {
            wg.Add(1)
            go func(idx int) {
                defer wg.Done()
                &lt;-start
                codes[idx] = env.DoCancel(t, "user-alice", orderID).StatusCode
            }(i)
        }
        close(start)
        wg.Wait()

        for _, code := range codes {
            assert.Equal(t, http.StatusOK, code)
        }
        assert.Equal(t, "cancelled", env.OrderStatus(t, orderID))
        assert.Equal(t, 1, env.RefundCount(t, orderID))
    })
}</code></pre>

      <div class="callout callout-accent">
        <div class="callout-title">Правило замороженного теста</div>
        <p>После того как человек просмотрел красные тесты и коммитнул их (<code>git commit -m "test: spec contract for order cancel"</code>), второй агент получает чёткое ограничение: <strong>править файлы <code>*_spec_test.go</code> запрещено</strong>. Если тест кажется неверным, агент обязан остановиться и объяснить противоречие человеку, а не молча подкручивать ассерт.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="pipeline-calc">Калькулятор качества агентного конвейера</h2>
      <p>Сравните четыре режима работы с ИИ: от «напиши фичу и тесты за один промпт» до полного контура со спецификацией, замороженными тестами и независимым аудитором. Калькулятор оценивает вероятность поймать логический дефект до мержа и накладные расходы по времени на одну среднюю историю.</p>

      <div class="widget-card" id="agentPipelineCalc">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор «Один агент против Dual-Agent Spec-First»</div>
            <div class="widget-subtitle">Влияние порядка шагов, заморозки ассертов и независимого аудитора на пропуск дефектов</div>
          </div>
          <span class="badge badge-accent">Workflow Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="pipelinePresets">
            <button type="button" class="preset-btn active" data-preset="one-shot">Один чат: код + тесты</button>
            <button type="button" class="preset-btn" data-preset="spec-only">Спека без красных тестов</button>
            <button type="button" class="preset-btn" data-preset="spec-tdd">Spec-First + заморозка тестов</button>
            <button type="button" class="preset-btn" data-preset="dual-full">Полный Dual-Agent + аудит</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Явных инвариантов в спеке до старта</span>
                <span class="calc-field-val" id="invVal">2 инварианта</span>
              </span>
              <input type="range" id="invInput" min="0" max="12" step="1" value="2" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля тестов, написанных ДО кода (Red-First)</span>
                <span class="calc-field-val" id="redVal">0%</span>
              </span>
              <input type="range" id="redInput" min="0" max="100" step="10" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Сложность истории (файлы / стыки сервисов)</span>
                <span class="calc-field-val" id="compVal">6 файлов</span>
              </span>
              <input type="range" id="compInput" min="2" max="20" step="2" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Время человека на приёмку и ревью спеки</span>
                <span class="calc-field-val" id="humanVal">5 мин</span>
              </span>
              <input type="range" id="humanInput" min="0" max="25" step="5" value="5" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="lockTestsToggle" />
              <span>Заморозка спецификационных тестов (агент не правит ассерты)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="auditorToggle" />
              <span>Второй агент-аудитор в чистом контексте (diff + spec)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Отлов багов до PR</div>
              <div class="metric-value" id="catchRateVal">38%</div>
              <div class="metric-hint" id="catchRateHint">Много тихих логических дыр</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Риск «подгонки» тестов</div>
              <div class="metric-value" id="gamingRiskVal">74%</div>
              <div class="metric-hint" id="gamingRiskHint">Высокий соблазн ослабить ассерт</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Доп. время на верификацию</div>
              <div class="metric-value" id="overheadVal">7 мин</div>
              <div class="metric-hint" id="overheadHint">Быстро, но дорого в проде</div>
            </div>
          </div>

          <div class="bar-rows" id="pipelineBars"></div>
          <div class="calc-verdict" id="pipelineVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="adversarial-auditor">Независимый агент-аудитор: как настроить «враждебное» ревью</h2>
      <p>Второй агент запускается в новой сессии с нулевой памятью о том, как писался код. Ему отдают ровно три артефакта: исходную спецификацию, <code>git diff main...HEAD</code> и результат прогона локальных тестов. Его роль — не хвалить стиль, а найти конкретный сценарий, который сломает код.</p>

      <pre><code># Промпт независимого агента-аудитора (чистая сессия)
Ты — независимый аудитор качества. Ты НЕ писал этот код и не доверяешь его тестам.
Вход: SPEC.md и git diff main...HEAD.

Проверь строго 5 вещей и верни только подтверждённые находки с путём к файлу и строкой:
1. Какой инвариант из SPEC.md не покрыт реальным ассертом или покрыт тавтологией?
2. Где возможен IDOR / обход авторизации / утечка чужого тенанта?
3. Что сломается при 10 параллельных запросах или повторной доставке сообщения?
4. Не ослаблены ли существующие тесты в diff (удалённые ассерты, t.Skip, мягкие проверки)?
5. Назови 2 конкретных мутанта (строка кода -&gt; правка), которые оставят текущий сьют зелёным.</code></pre>

      <p>Сравните зоны ответственности трёх ролей в этом конвейере — переключите вкладки ниже.</p>

      <div class="widget-card" id="auditRolesTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Разделение ролей в Dual-Agent процессе</div>
            <div class="widget-subtitle">Почему смешивать эти три задачи в одном окне контекста — плохая идея</div>
          </div>
          <span class="badge badge-violet">Separation of Concerns</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="spec-agent">1. Автор спеки и красных тестов</button>
            <button type="button" class="tab-btn" data-tab="impl-agent">2. Исполнитель реализации</button>
            <button type="button" class="tab-btn" data-tab="audit-agent">3. Независимый аудитор</button>
          </div>

          <div class="tab-panel active" data-panel="spec-agent">
            <p><strong>Что видит:</strong> бизнес-требования, схемы БД, OpenAPI/Protobuf-контракты и существующие хелперы тестового окружения.</p>
            <p><strong>Что делает:</strong> переводит требования в список проверяемых инвариантов и пишет падающие тесты на публичный контракт. Не оптимизирует под удобство будущей реализации.</p>
            <p><strong>Критерий готовности:</strong> все новые тесты компилируются и падают ровно на отсутствующем поведении, а человек за 3 минуты подтвердил, что критерии верны.</p>
          </div>

          <div class="tab-panel" data-panel="impl-agent">
            <p><strong>Что видит:</strong> замороженные тесты, кодовую базу сервиса и правила репозитория (линтеры, миграции, запреты).</p>
            <p><strong>Что делает:</strong> реализует фичу, прогоняет <code>go test -race</code>, линтеры и доводит сьют до зелёного состояния, не трогая файлы спецификационных тестов.</p>
            <p><strong>Критерий готовности:</strong> зелёный локальный прогон, чистый diff, ноль правок в замороженных ассертах.</p>
          </div>

          <div class="tab-panel" data-panel="audit-agent">
            <p><strong>Что видит:</strong> только <code>SPEC.md</code> и финальный <code>git diff</code> в чистом контексте (при возможности — на другой модели или с более высоким бюджетом рассуждений).</p>
            <p><strong>Что делает:</strong> ищет пропущенные границы, гонки, дыры в правах, ослабленные тесты и предлагает конкретные падающие регрессионные кейсы.</p>
            <p><strong>Критерий готовности:</strong> короткий отчёт по фактам без воды; подтверждённые находки возвращаются исполнителю в виде новых красных тестов.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="workflow-traps">Пять сбоев Spec-First с агентами и как их лечить</h2>
      <p>Даже хороший процесс ломается, если не встроить предохранители. Раскройте типовые сбои, с которыми команды сталкиваются в первый месяц работы по схеме Dual-Agent.</p>

      <div class="accordion-list" id="specFirstTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Сбой 1. Тест завязан на внутренние функции, которых ещё нет</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Если писать красные тесты на внутренние приватные хелперы, исполнитель упрётся в жёсткую сигнатуру и начнёт подгонять архитектуру под неудачное имя метода. Пишите спецификационные тесты только против <strong>публичной границы</strong> — HTTP-ручки, gRPC-метода, Kafka-процессора или публичного метода доменного сервиса.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Сбой 2. Аудитор заливает отчёт 30 придирками к стилю</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Без жёсткой рубрики второй агент начинает советовать «вынесите константу» и «добавьте комментарий к функции». Стиль оставьте <code>golangci-lint</code> и ESLint, а аудитору запретите стилистические советы: принимайте только находки, для которых он может сформулировать конкретный сценарий отказа или нарушения спеки.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Сбой 3. Ошибки в самой спецификации зацементированы тестом</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Заморозка тестов не означает, что спека непогрешима. Она означает, что <em>агент</em> не может менять контракт втихую. Если во время реализации обнаружилось реальное противоречие (например, конфликт с ограничением внешней платёжки), агент останавливается, человек обновляет <code>SPEC.md</code> и явно правит тест отдельным коммитом.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Сбой 4. Бесконечный пинг-понг между исполнителем и аудитором</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если настроить автоматический цикл без лимита итераций, агенты могут 6 раундов подряд спорить о краевых кейсах. Ограничьте контур жёстко: 1 основной аудит + 1 повторная проверка правок. Всё, что осталось спорным после двух раундов, за минуту решает инженер.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Сбой 5. Тяжёлый Spec-First на однострочной правке</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Полный Dual-Agent контур окупается на бизнес-логике, правах, миграциях, деньгах и асинхронных потоках. Для правки текста на кнопке или переименования метрики достаточно локального линтера и взгляда глазами — не превращайте процесс в бюрократию.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, как вы выстроите агентный контур верификации в реальных рабочих ситуациях.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: прогон Dual-Agent на реальной задаче</div>
        <p>Возьмите ближайшую небольшую бэкенд- или full-stack задачу. До написания кода запишите 5 проверяемых инвариантов (включая 1 на права доступа и 1 на повторный запрос), сгенерируйте по ним падающие тесты и сделайте коммит. Затем отдайте реализацию агенту с запретом менять этот тестовый файл, а после зелёного прогона запустите в <em>новой</em> сессии независимого аудитора с шаблоном из урока. Сравните в заметках, сколько реальных дыр он нашёл.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Anthropic Engineering — «Building Effective Agents» &amp; «Demystifying Agentic Verification Workflows» (2025)</strong> — паттерны разделения генератора и оценщика (Evaluator-Optimizer) и работа с проверяемыми гейтами.</li>
        <li><strong>Kent Beck — «Test Driven Development: By Example»</strong> — исходный принцип Red → Green → Refactor, который в эпоху кодинг-агентов стал главным способом не дать ИИ подгонять тесты под баги.</li>
        <li><strong>Martin Fowler — «Specification by Example»</strong> — как переводить размытые бизнес-требования в конкретные проверяемые примеры до реализации.</li>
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

    /* 1. Interactive Dual-Agent Pipeline SVG */
    const pipeNodes = {
      spec: {
        title: '1. Короткая исполнимая спека (SPEC.md)',
        badge: '5–10 мин человека',
        desc: 'До запуска кодинг-агента инженер фиксирует 5–10 проверяемых инвариантов: разрешённые переходы статусов, права доступа, идемпотентность, форматы ошибок и транзакционные границы.',
        leftLabel: 'Что даёт этот шаг',
        leftVal: 'Снимает 90% двусмысленностей до того, как агент напишет сотни строк неверного кода.',
        rightLabel: 'Гейт перехода',
        rightVal: 'Каждый пункт спеки можно однозначно проверить кодом — без слов «корректно» и «удобно».'
      },
      red: {
        title: '2. Красные тесты на публичный контракт',
        badge: 'Red Phase · до реализации',
        desc: 'По спеке пишутся тесты против реального API, роутера и тестовой БД. Тесты обязаны скомпилироваться и упасть именно из-за отсутствия требуемого поведения.',
        leftLabel: 'Почему важно видеть красное падение',
        leftVal: 'Если тест прошёл зелёным ещё до написания кода, он либо ничего не проверяет, либо тестирует не ту ветку.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не привязывать красные тесты к приватным методам — тестируйте только внешнюю границу.'
      },
      lock: {
        title: '3. Заморозка ассертов на время реализации',
        badge: 'Защита от подгонки',
        desc: 'Спецификационные тесты фиксируются коммитом. Агент-исполнитель получает правило: менять файлы *_spec_test.go запрещено. При противоречии он останавливается и спрашивает человека.',
        leftLabel: 'Какую проблему закрывает',
        leftVal: 'Полностью отрезает привычку LLM «чинить» падающий тест изменением ожидаемого результата.',
        rightLabel: 'Как проверить в CI/локально',
        rightVal: 'Сравнить git diff commit_red..HEAD по путям *_spec_test.go перед аудитом.'
      },
      impl: {
        title: '4. Реализация под зелёный локальный гейт',
        badge: 'Green Phase',
        desc: 'Агент-исполнитель пишет код и доводит до зелёного состояния все красные тесты, существующую регрессию, линтеры и go test -race.',
        leftLabel: 'Сигнал готовности',
        leftVal: 'Быстрая итерация агента по конкретному фидбеку падающих тестов вместо гадания на промптах.',
        rightLabel: 'Чего здесь ещё нет',
        rightVal: 'Агент всё ещё может закрыть спеку «в лоб», пропустив гонку или неучтённый крайний случай.'
      },
      auditor: {
        title: '5. Независимый агент-аудитор в чистом контексте',
        badge: 'Adversarial Review',
        desc: 'Новая сессия агента без истории реализации получает только SPEC.md и git diff. Задача — найти дыры в правах, незакрытые инварианты, гонки и слабые ассерты.',
        leftLabel: 'Зачем чистый контекст',
        leftVal: 'У аудитора нет предвзятости автора: он не оправдывает «удобные» упрощения в коде.',
        rightLabel: 'Выход этапа',
        rightVal: 'Короткий список подтверждённых дефектов со строками кода и конкретными мутантами.'
      },
      human: {
        title: '6. 5 минут человека и финальный Merge Gate',
        badge: 'Ответственность владельца',
        desc: 'Инженер разбирает 2–3 находки аудитора (спорные отсекает, реальные превращает в новые тесты), проверяет миграции и 3–5 минут смотрит фичу глазами пользователя на превью-стенде.',
        leftLabel: 'На что уходит внимание человека',
        leftVal: 'На архитектуру, бизнес-риски и спорные места, а не на вычитывание 500 строк шаблонного кода.',
        rightLabel: 'Результат',
        rightVal: 'Стабильное качество на уровне старшего QA без торможения скорости доставки.'
      }
    };

    const inspectorEl = rootEl.querySelector('#dualAgentInspector');
    const svgNodes = rootEl.querySelectorAll('#dualAgentWidget .svg-node');

    function selectPipeNode(key) {
      const d = pipeNodes[key] || pipeNodes.spec;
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
      n.addEventListener('click', () => selectPipeNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPipeNode(n.dataset.node);
        }
      });
    });
    selectPipeNode('spec');

    /* 2. Interactive Agent Pipeline Calculator */
    const presets = {
      'one-shot': { inv: 2, red: 0, comp: 6, human: 5, lock: false, auditor: false },
      'spec-only': { inv: 7, red: 20, comp: 8, human: 10, lock: false, auditor: false },
      'spec-tdd': { inv: 8, red: 80, comp: 8, human: 10, lock: true, auditor: false },
      'dual-full': { inv: 9, red: 90, comp: 10, human: 15, lock: true, auditor: true }
    };

    const invInput = rootEl.querySelector('#invInput');
    const redInput = rootEl.querySelector('#redInput');
    const compInput = rootEl.querySelector('#compInput');
    const humanInput = rootEl.querySelector('#humanInput');
    const lockTestsToggle = rootEl.querySelector('#lockTestsToggle');
    const auditorToggle = rootEl.querySelector('#auditorToggle');

    const invVal = rootEl.querySelector('#invVal');
    const redVal = rootEl.querySelector('#redVal');
    const compVal = rootEl.querySelector('#compVal');
    const humanVal = rootEl.querySelector('#humanVal');

    const catchRateVal = rootEl.querySelector('#catchRateVal');
    const catchRateHint = rootEl.querySelector('#catchRateHint');
    const gamingRiskVal = rootEl.querySelector('#gamingRiskVal');
    const gamingRiskHint = rootEl.querySelector('#gamingRiskHint');
    const overheadVal = rootEl.querySelector('#overheadVal');
    const overheadHint = rootEl.querySelector('#overheadHint');
    const barsEl = rootEl.querySelector('#pipelineBars');
    const verdictEl = rootEl.querySelector('#pipelineVerdict');
    const presetBtns = rootEl.querySelectorAll('#pipelinePresets .preset-btn');

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function updatePipeCalc() {
      const inv = Number(invInput.value);
      const redPct = Number(redInput.value);
      const comp = Number(compInput.value);
      const humanMin = Number(humanInput.value);
      const locked = lockTestsToggle.checked;
      const hasAuditor = auditorToggle.checked;

      invVal.textContent = `${inv} ${pluralRu(inv, ['инвариант', 'инварианта', 'инвариантов'])}`;
      redVal.textContent = `${redPct}%`;
      compVal.textContent = `${comp} ${pluralRu(comp, ['файл', 'файла', 'файлов'])}`;
      humanVal.textContent = `${humanMin} мин`;

      const complexityPenalty = Math.max(0, (comp - 4) * 1.4);
      const specClarity = clamp(Math.round(18 + inv * 6.8 + (humanMin >= 5 ? 8 : 0)), 12, 96);
      const independence = clamp(
        Math.round(16 + redPct * 0.38 + (locked ? 20 : 0) + (hasAuditor ? 26 : 0)),
        12,
        96
      );
      const catchRate = clamp(
        Math.round(specClarity * 0.34 + independence * 0.56 + Math.min(12, humanMin * 0.7) - complexityPenalty),
        14,
        95
      );
      const gamingRisk = clamp(
        Math.round(86 - redPct * 0.36 - (locked ? 28 : 0) - (hasAuditor ? 18 : 0) - Math.min(10, humanMin * 0.5)),
        5,
        92
      );
      const overheadMin = Math.round(humanMin + (redPct > 0 ? 3 : 1) + (hasAuditor ? 4 : 0) + (inv >= 6 ? 2 : 0));

      catchRateVal.textContent = `${catchRate}%`;
      catchRateHint.textContent =
        catchRate >= 78
          ? 'Высокая надёжность до мержа'
          : catchRate >= 55
          ? 'Ловит базу, но пропускает стыки'
          : 'Высокий шанс унести баг в прод';

      gamingRiskVal.textContent = `${gamingRisk}%`;
      gamingRiskHint.textContent =
        gamingRisk <= 22
          ? 'Ассерты надёжно защищены'
          : gamingRisk <= 50
          ? 'Возможна частичная подгонка'
          : 'Агент легко ослабит тесты под баг';

      overheadVal.textContent = `${overheadMin} мин`;
      overheadHint.textContent =
        overheadMin <= 22
          ? 'Дешевле одного отката в 10 раз'
          : 'Подходит для крупных историй Tier-0';

      const rows = [
        { label: 'Ясность спецификации', val: specClarity, note: `${specClarity}/100` },
        { label: 'Независимость проверки', val: independence, note: `${independence}/100` },
        { label: 'Отлов дефектов до PR', val: catchRate, note: `${catchRate}%` },
        { label: 'Защита от подгонки', val: 100 - gamingRisk, note: `${100 - gamingRisk}/100` }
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
      if (catchRate >= 78 && gamingRisk <= 25) {
        verdict = `<strong>Зрелый Dual-Agent контур:</strong> ${inv} ${pluralRu(inv, ['инвариант', 'инварианта', 'инвариантов'])}, замороженные красные тесты и независимый аудит дают ~${catchRate}% отлова дефектов при затратах всего ${overheadMin} мин. Такой процесс заменяет ручное тестирование на сложных задачах из ${comp} ${pluralRu(comp, ['файла', 'файлов', 'файлов'])}.`;
      } else if (!locked && !hasAuditor) {
        verdict = `<strong>Опасная связка одного контекста:</strong> риск подгонки тестов ~${gamingRisk}%, отлов дефектов лишь ~${catchRate}%. Включите заморозку спецификационных тестов или добавьте второго агента-аудитора в чистом контексте.`;
      } else {
        verdict = `<strong>Рабочий промежуточный вариант (${catchRate}% отлова):</strong> самый быстрый прирост надёжности сейчас даст ${inv < 5 ? 'детализация инвариантов в SPEC.md до 6–8 пунктов' : !hasAuditor ? 'подключение независимого агента-аудитора в чистой сессии' : !locked ? 'заморозка красных тестов на время реализации' : 'поднятие доли Red-First тестов выше 70%'}.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [invInput, redInput, compInput, humanInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updatePipeCalc();
      });
    });
    [lockTestsToggle, auditorToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updatePipeCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        invInput.value = p.inv;
        redInput.value = p.red;
        compInput.value = p.comp;
        humanInput.value = p.human;
        lockTestsToggle.checked = p.lock;
        auditorToggle.checked = p.auditor;
        updatePipeCalc();
      });
    });
    updatePipeCalc();

    /* 3. Role Separation Tabs */
    const tabBtns = rootEl.querySelectorAll('#auditRolesTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#auditRolesTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Traps Accordion */
    rootEl.querySelectorAll('#specFirstTrapsAccordion .accordion-item').forEach((item) => {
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
        q: '1. Почему просьба «напиши тесты к этому PR» в той же чат-сессии, где агент только что писал реализацию, систематически даёт слабую проверку?',
        options: [
          'Контекст уже заполнен промежуточными упрощениями автора, поэтому агент проверяет собственную модель реализации вместо исходных бизнес-инвариантов.',
          'Агент теряет доступ к файлам тестов после первого запуска компилятора.',
          'Второй запуск в той же сессии всегда отключает флаг <code>-race</code>.',
          'LLM не умеет писать тесты на Go без перезапуска терминала.'
        ],
        answer: 0,
        explanation: 'Общий контекст порождает предвзятость подтверждения: агент обходит те же углы, которые сам не учёл при написании кода.'
      },
      {
        q: '2. Вы зафиксировали <code>SPEC.md</code> и сгенерировали красные тесты до кода. Во время реализации агент-исполнитель обнаруживает, что тест на статус <code>409</code> падает. Что он обязан сделать при правильно настроенном процессе?',
        options: [
          'Заменить в тесте ожидание <code>409</code> на <code>200</code>, чтобы пайплайн позеленел.',
          'Поставить <code>t.Skip()</code> и оставить комментарий <code>TODO</code>.',
          'Не трогать замороженный тест: либо исправить реализацию под контракт, либо остановиться и эскалировать человеку реальное противоречие в спеке.',
          'Удалить тестовый файл и написать новый по готовому коду.'
        ],
        answer: 2,
        explanation: 'Заморозка спецификационных тестов гарантирует, что контракт меняется только осознанным решением человека, а не тихой правкой агента.'
      },
      {
        q: '3. Какую границу лучше всего выбирать для красных тестов на этапе Spec-First, чтобы не сковать архитектуру исполнителя?',
        options: [
          'Приватные вспомогательные функции внутри пакета.',
          'Публичный контракт: HTTP/gRPC-ручку, Kafka-процессор или публичный интерфейс сервиса с реальной БД.',
          'Точный текст каждого внутреннего SQL-запроса через <code>go-sqlmock</code>.',
          'Внутреннее состояние приватных полей структур через пакет <code>reflect</code>.'
        ],
        answer: 1,
        explanation: 'Тесты на публичный контракт проверяют наблюдаемое поведение и позволяют исполнителю свободно выбирать внутреннюю декомпозицию.'
      },
      {
        q: '4. Независимый агент-аудитор вернул отчёт из 28 пунктов, из которых 24 — советы переименовать переменные и добавить комментарии. Как наладить его сигнал?',
        options: [
          'Отказаться от агента-аудитора совсем и вернуться к проверке тем же чатом.',
          'Увеличить лимит вывода до 100 пунктов, чтобы среди них точно попался баг.',
          'Переложить форматирование на аудитора, а линтеры отключить.',
          'Оставить стиль линтерам, а аудитору разрешить возвращать только дефекты с конкретным сценарием нарушения спеки, IDOR, гонки или мутантом.'
        ],
        answer: 3,
        explanation: 'Чёткая рубрика отсекает вкусовщину и заставляет аудитора искать реальные сценарии отказа и пропущенные инварианты.'
      },
      {
        q: '5. Что обязано произойти сразу после написания красных тестов и ДО начала написания бизнес-кода?',
        options: [
          'Нужно запустить тесты и убедиться, что они компилируются и падают ровно по причине отсутствующего поведения.',
          'Нужно добиться 100% зелёного прогона через заглушки.',
          'Нужно прогнать нагрузочный тест k6 на продакшене.',
          'Нужно слить ветку в <code>main</code>, чтобы проверить CI.'
        ],
        answer: 0,
        explanation: 'Если тест прошёл зелёным до реализации или упал из-за кривого сетапа окружения, он не гарантирует проверку целевого требования.'
      },
      {
        q: '6. Для какой задачи полный контур «SPEC.md → Красные тесты → Заморозка → Независимый аудитор» будет избыточным?',
        options: [
          'Перевод списаний на идемпотентный ключ и транзакции PostgreSQL.',
          'Добавление новой роли доступа в B2B-кабинете с ограничениями по тенанту.',
          'Изменение текста подсказки в тултипе на странице настроек.',
          'Новый Kafka-консьюмер, обновляющий статус доставки и баланс.'
        ],
        answer: 2,
        explanation: 'Уровень строгости контура должен соответствовать риску задачи. Для правки текста хватит линтера и визуального взгляда, а для денег, прав и асинхронности Dual-Agent окупается многократно.'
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
