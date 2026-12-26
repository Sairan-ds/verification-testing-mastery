window.QA_LESSONS['20-fighting-flaky-e2e-tests'] = {
  lead: 'Один тест, который падает случайно раз в двадцать прогонов, выглядит безобидной мелочью. Но в сьюте из сорока таких тестов зелёный CI с первой попытки случается реже, чем раз в восемь PR. Команда привыкает нажимать Rerun не читая, и в тот же день пропускает реальный баг. Разбираем семь причин флейков, API-сидинг, page.clock и жёсткий протокол карантина.',
  html: `
    <section class="lesson-section">
      <h2 id="flake-math">Математика флейков: почему 3% нестабильности убивают CI</h2>
      <p>Нестабильные тесты разрушают качество быстрее, чем отсутствие тестов. Пока CI падает только при реальной поломке, инженер открывает лог сразу. Как только команда дважды за неделю перезапустила упавший пайплайн и он «сам позеленел», условный рефлекс меняется: при любом красном крестике человек жмёт Rerun, даже не открывая Trace Viewer.</p>
      <p>У этого эффекта простая арифметика. Если вероятность случайного падения одного E2E-теста равна <code>p</code>, то шанс, что весь сьют из <code>N</code> независимых тестов пройдёт с первой попытки, равен <code>(1 − p)<sup>N</sup></code>. При <code>p = 3%</code> и скромных <code>N = 40</code> тестах вероятность зелёного прогона без перезапусков составляет <code>0.97<sup>40</sup> ≈ 29.6%</code>. Семь из десяти PR падают на ровном месте.</p>
      <p>Первая реакция почти каждой команды — поднять <code>retries: 3</code> в конфиге Playwright. На графиках CI действительно становится зеленее, но проблема не исчезает, а уходит в подполье: реальная гонка в коде начинает проходить со второй попытки и доезжает до продакшена, а общее время пайплайна незаметно раздувается на треть.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Правило нулевой маскировки</div>
        <p>Повторный прогон (<code>retries: 1</code> в CI) допустим только как временный буфер для сбора Trace Viewer и обязательной записи метрики <code>Flaky</code> в отчёт. Если ретраи включены без алерта на Flake Rate и без задачи на починку, вы не лечите флейк, а покупаете себе будущий инцидент.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="flake-anatomy-map">Семь источников нестабильности E2E-тестов</h2>
      <p>По опыту Google (публикация «Flaky Tests at Google») и команд с крупными Playwright-сьютами почти все «мистические» падения сводятся к шести-семи конкретным инженерным дефектам. Никакой магии браузера здесь нет: либо два теста делят один ресурс, либо тест обгоняет асинхронное событие, либо зависит от внешнего времени и железа. Кликните по каждому источнику на схеме.</p>

      <div class="widget-card" id="flakeMapWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Карта причин flaky E2E-тестов и точечное лечение</div>
            <div class="widget-subtitle">Кликните по любому источнику (или выберите клавишей Enter), чтобы увидеть симптом и инженерный фикс</div>
          </div>
          <span class="badge badge-rose">Root Cause Map</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Шесть главных источников флейков в Playwright и способы их устранения">
              <defs>
                <marker id="qa20Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДАННЫЕ, СЕТЬ И ВРЕМЯ</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">UI, РЕСУРСЫ И ПРОЦЕСС</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa20Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa20Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa20Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa20Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa20Arrow)" />
              </g>

              <g class="svg-node active" data-node="shared-data" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Общие данные</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">конфликт параллельных</text>
              </g>

              <g class="svg-node" data-node="network" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Гонки сети</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">клик до ответа API</text>
              </g>

              <g class="svg-node" data-node="clock" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Системное время, таймеры и часовые пояса</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">падения в 23:55 UTC · TTL · дебаунсы</text>
              </g>

              <g class="svg-node" data-node="layout" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Анимации и CLS</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">сдвиг кнопки · тосты</text>
              </g>

              <g class="svg-node" data-node="cpu" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Дефицит CPU CI</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">8 воркеров на 2 vCPU</text>
              </g>

              <g class="svg-node" data-node="quarantine" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Отсутствие карантина и метрики Flake Rate</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">тихое гниение сьюта под retries: 3</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="flakeMapInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="data-and-network-determinism">Изоляция данных через API-сидинг и детерминизм сети</h2>
      <p>Причина номер один в B2B- и SaaS-проектах — общий тестовый заказ, общий склад или один баланс кошелька, с которым параллельно работают четыре воркера Playwright. Пока тесты бегут последовательно на ноутбуке, всё идеально. В CI воркер #2 удаляет заказ ровно за секунду до того, как воркер #1 пытается сменить ему статус.</p>
      <p>Единственное устойчивое решение — <strong>каждый тест создаёт собственные уникальные сущности через API-фикстуру</strong> (<code>APIRequestContext</code>) с уникальным суффиксом и убирает их после себя (или изолируется в собственном тенанте). Тест никогда не полагается на то, что «первая строка в таблице — это наш заказ». Вторая часть детерминизма — явная синхронизация с сетевым запросом через <code>Promise.all([page.waitForResponse(...), action])</code>, когда действие запускает сохранение на сервере.</p>

<pre><code>// fixtures/order.fixture.ts — уникальные данные на каждый тест без конфликтов воркеров
import { test as base, expect } from '@playwright/test';
import crypto from 'node:crypto';

type OrderFixture = { seededOrder: { id: string; code: string } };

export const test = base.extend&lt;OrderFixture&gt;({
  seededOrder: async ({ request }, use) =&gt; {
    const code = 'E2E-' + crypto.randomUUID().slice(0, 8);
    const res = await request.post('/api/v1/orders', {
      data: { code, amountCents: 120_000, currency: 'RUB' }
    });
    expect(res.status()).toBe(201);
    const order = await res.json() as { id: string; code: string };

    await use(order);

    // Аккуратная уборка после теста (не ломаем тест, если он сам удалил сущность)
    await request.delete('/api/v1/orders/' + order.id).catch(() =&gt; {});
  }
});

// order-cancel.spec.ts — детерминированное ожидание сети вместе с кликом
test('менеджер отменяет свой заказ без гонки с фоновой перезагрузкой', async ({ page, seededOrder }) =&gt; {
  await page.goto('/orders/' + seededOrder.id);
  await expect(page.getByRole('heading', { name: seededOrder.code })).toBeVisible();

  const [cancelRes] = await Promise.all([
    page.waitForResponse(
      (r) =&gt; r.url().includes('/orders/' + seededOrder.id + '/cancel') &amp;&amp; r.request().method() === 'POST'
    ),
    page.getByRole('button', { name: 'Отменить заказ' }).click()
  ]);

  expect(cancelRes.status()).toBe(200);
  await expect(page.getByTestId('order-status')).toHaveText('Отменён');
});</code></pre>

      <p>Обратите внимание, почему <code>page.waitForResponse</code> обёрнут в <code>Promise.all</code> <em>до</em> клика. Если сначала сделать <code>await button.click()</code>, а следующей строкой вызвать <code>await page.waitForResponse(...)</code>, быстрый ответ сервера может прилететь ещё до того, как слушатель успеет подписаться — и тест зависнет до таймаута в 30 секунд. Подписка до триггера полностью исключает эту гонку.</p>
    </section>

    <section class="lesson-section">
      <h2 id="clock-animations-and-quarantine">Детерминированное время (<code>page.clock</code>), анимации и карантин</h2>
      <p>Вторая классическая мина — зависимость от живых часов и таймеров. Счётчик обратного отсчёта на 60 секунд, истечение сессии через 15 минут, выбор даты «завтра» около полуночи UTC или автообновление таблицы каждые 10 секунд превращают E2E в лотерею. В Playwright встроен <code>page.clock</code>: он перехватывает <code>Date</code>, <code>setTimeout</code>, <code>setInterval</code> и <code>performance.now</code> прямо в браузере.</p>

<pre><code>// Проверка истечения таймера бронирования за 10 мс вместо 5 минут реального ожидания
test('бронь истекает ровно через 5 минут без реального ожидания', async ({ page }) =&gt; {
  await page.clock.install({ time: new Date('2026-04-15T10:00:00Z') });
  await page.goto('/checkout/hold-77');

  await expect(page.getByText('Бронь истечёт через 05:00')).toBeVisible();

  // Перематываем виртуальные часы браузера на 5 минут и 1 секунду
  await page.clock.fastForward('05:01');

  await expect(page.getByText('Время бронирования истекло')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Оплатить' })).toBeDisabled();
});</code></pre>

      <p>Третий источник случайных срывов — CSS-анимации, плавные скроллы и всплывающие тосты. Если при открытии страницы сверху выезжает уведомление и сдвигает кнопку на 48 пикселей вниз ровно в момент клика, Playwright может попасть в соседний элемент или ждать стабильности до таймаута. В <code>playwright.config.ts</code> задайте <code>reducedMotion: 'reduce'</code>, а в CSS приложения поддержите <code>@media (prefers-reduced-motion: reduce)</code> с мгновенными переходами.</p>
      <p>Наконец, <strong>протокол карантина</strong>. Даже при идеальной гигиене иногда проскакивает флейк (например, из-за внешнего провайдера или редкой гонки гидратации). Без правила карантина команда либо терпит красный CI неделями, либо отключает сьют целиком. Рабочий стандарт для команды без отдельного QA:</p>
      <ol>
        <li><strong>Стресс-проверка новых E2E до мержа:</strong> каждый новый или изменённый Playwright-файл прогоняется локально или в PR-джобе с <code>--repeat-each=10</code>. Если тест хоть раз упал из десяти — в <code>main</code> он не попадает.</li>
        <li><strong>Порог Flake Rate &lt; 1%:</strong> CI собирает статистику повторов из JSON/JUnit-репорта. Тест, который сработал на ретрае больше 2 раз за 7 дней, автоматически помечается тегом <code>@quarantine</code>.</li>
        <li><strong>SLA карантина — 48 часов (или 1 спринт):</strong> карантинный тест продолжает бежать в неблокирующей джобе (чтобы собирать трейсы), но на него заводится задача с владельцем. Если за 5 рабочих дней тест не починили — его либо спускают в Vitest + MSW, либо удаляют. Кладбище из 40 «вечно карантинных» тестов запрещено.</li>
      </ol>
    </section>

    <section class="lesson-section">
      <h2 id="flake-triage-playbook">Протокол разбора флейка по Trace Viewer: от симптома к причине</h2>
      <p>Когда в CI упал тест с пометкой Flaky, не пытайтесь лечить его наугад увеличением таймаута с 5 до 30 секунд. Откройте <code>trace.zip</code> и сопоставьте симптом с таблицей ниже.</p>

      <div class="accordion-list" id="flakePlaybookAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Симптом 1. «Element is not attached to the DOM» во время клика или ввода</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Причина:</strong> компонент размонтировался и перерисовался заново из-за фонового <code>refetch</code>, смены ключа <code>key={index}</code> или гидратации SSR. <strong>Лечение:</strong> найдите в Network-вкладке Trace Viewer запрос, который вызвал перерисовку, дождитесь его завершения до клика или уберите нестабильный <code>key</code> в коде компонента.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Симптом 2. «Target element intercepts pointer events» (клик перехвачен)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Причина:</strong> в момент клика поверх кнопки ещё висит скелетон, спиннер перехода, выезжающий тост или закрывающаяся шторка. <strong>Лечение:</strong> никогда не ставьте <code>force: true</code>. Сначала дождитесь исчезновения оверлея (<code>await expect(page.getByRole('progressbar')).toBeHidden()</code>) и включите <code>reducedMotion: 'reduce'</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Симптом 3. Локально 10/10 зелёных, в CI падает по таймауту</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Причина:</strong> на 12-ядерном MacBook SPA гидратируется за 80 мс, а на 2-ядерном CI-раннере при 4 воркерах — за 1.8 секунды. Тест успевает кликнуть по ещё «мёртвой» HTML-кнопке до навешивания JS-обработчиков. <strong>Лечение:</strong> снизьте число воркеров на слабом раннере до <code>2</code> (по числу vCPU) и ждите признак готовности приложения (например, ответ начального API-запроса или появление интерактивного состояния).</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Симптом 4. Падает только поздно вечером или 31-го числа месяца</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Причина:</strong> разница часовых поясов локальной машины (UTC+3) и CI-раннера (UTC), либо вычисление «следующего дня» через живой <code>new Date()</code>. <strong>Лечение:</strong> зафиксируйте <code>timezoneId: 'UTC'</code> в конфиге Playwright и используйте <code>page.clock.install({ time })</code> для всех дат и дедлайнов.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Симптом 5. Ошибка «expected 3 rows, received 4» в списке заказов</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Причина:</strong> соседний параллельный воркер создал запись в той же таблице того же тестового аккаунта. <strong>Лечение:</strong> никогда не проверяйте абсолютное число строк в общей базе — фильтруйте по уникальному коду, созданному в фикстуре этого теста, либо выделяйте отдельного пользователя/тенанта на воркер.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="flake-probability-lab">Лаборатория: калькулятор «(1 − p)<sup>N</sup>» и цены перезапусков CI</h2>
      <p>Посмотрите, как быстро небольшой процент флейков на одном тесте превращается в хронически красный CI и десятки потерянных инженерных часов в месяц. Проверьте также эффект ложного спокойствия, когда проблему прячут за <code>retries: 3</code>.</p>

      <div class="widget-card" id="flakeCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор доверия к CI и стоимости флейков</div>
            <div class="widget-subtitle">Вероятность зелёного прогона с первой попытки, маскировка реальных багов и потери времени команды</div>
          </div>
          <span class="badge badge-accent">Flake Math Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="flakePresets">
            <button type="button" class="preset-btn active" data-preset="toxic-suite">Токсичный сьют (120 E2E)</button>
            <button type="button" class="preset-btn" data-preset="masked-by-retries">Спрятано под retries: 3</button>
            <button type="button" class="preset-btn" data-preset="stabilizing">После API-сидинга</button>
            <button type="button" class="preset-btn" data-preset="zero-flake">Чистый Smoke + карантин</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество E2E-тестов в PR-гейте (N)</span>
                <span class="calc-field-val" id="testsVal">120 тестов</span>
              </span>
              <input type="range" id="testsInput" min="5" max="150" step="5" value="120" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Средний flake rate на один тест (p)</span>
                <span class="calc-field-val" id="flakePctVal">5.0%</span>
              </span>
              <input type="range" id="flakePctInput" min="0" max="10" step="0.5" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Число авто-ретраев в CI (retries)</span>
                <span class="calc-field-val" id="retriesVal">0 ретраев</span>
              </span>
              <input type="range" id="retriesInput" min="0" max="3" step="1" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>PR-прогонов команды в неделю</span>
                <span class="calc-field-val" id="prsWeekVal">50 прогонов</span>
              </span>
              <input type="range" id="prsWeekInput" min="5" max="100" step="5" value="50" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="apiSeedingToggle" />
              <span>Изолированный API-сидинг данных на каждый тест</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="quarantineToggle" />
              <span>Жёсткий карантин SLA 48ч и алерт на Flake Rate</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Зелёный CI с 1-й попытки</div>
              <div class="metric-value" id="firstTryVal">0.2%</div>
              <div class="metric-hint" id="firstTryHint">Почти каждый PR падает</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Зелёный после авто-ретраев</div>
              <div class="metric-value" id="afterRetryVal">0.2%</div>
              <div class="metric-hint" id="afterRetryHint">Без ретраев боль видна сразу</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Потери команды на флейки</div>
              <div class="metric-value" id="lostHrsVal">38.4 ч/мес</div>
              <div class="metric-hint" id="lostHrsHint">Перезапуски и переключение контекста</div>
            </div>
          </div>

          <div class="bar-rows" id="flakeSignalBars"></div>
          <div class="calc-verdict" id="flakeVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте умение находить истинные причины флейков и выстраивать процесс, в котором CI снова можно доверять.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: стресс-тест <code>--repeat-each=10</code></div>
        <p>Выберите один самый подозрительный Playwright-файл в проекте и запустите его локально с <code>npx playwright test path/to/spec.ts --repeat-each=10 --workers=4</code>. Если тест упал хотя бы 1 раз из 10 — откройте <code>trace.zip</code>, найдите точную корневую причину (общие данные, нежданный ответ сети, анимация или время) и запишите в заметки, какой фикс сделал прогон 10/10 стабильным без <code>waitForTimeout</code>.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Google Testing Blog — «Flaky Tests at Google and How We Mitigate Them»</strong> — статистика флейков в масштабе Google, влияние размера теста и автоматический карантин.</li>
        <li><strong>Playwright Official Documentation — «Clock API» &amp; «Retries / Debugging Flaky Tests»</strong> — управление виртуальным временем браузера, <code>repeat-each</code> и диагностика по Trace Viewer.</li>
        <li><strong>Martin Fowler — «Eradicating Non-Determinism in Tests»</strong> — классический разбор изоляции данных, асинхронного ожидания, часов и карантина нестабильных тестов.</li>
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

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    /* 1. Interactive Flake Root Cause Map */
    const flakeNodes = {
      'shared-data': {
        title: '1. Общие тестовые данные и общий аккаунт',
        badge: '~40% всех флейков в B2B',
        desc: 'Два параллельных воркера меняют один и тот же заказ, очищают одну корзину или исчерпывают один баланс. На одном воркере тест зелёный, в параллельном CI — стабильная лотерея.',
        leftLabel: 'Как лечить навсегда',
        leftVal: 'Создавать уникальные сущности через APIRequestContext в фикстуре каждого теста и привязывать локаторы к уникальному ID.',
        rightLabel: 'Чего не делать',
        rightVal: 'Не снижать число воркеров до 1 ради обхода конфликта — это замедлит CI в 4 раза и оставит скрытую связанность тестов.'
      },
      network: {
        title: '2. Гонка с фоновым или мутирующим сетевым запросом',
        badge: 'Обгон ответа API',
        desc: 'Тест кликает по кнопке или читает таблицу до того, как завершился POST/PATCH или перезагрузка данных, либо подписывается на waitForResponse уже после клика.',
        leftLabel: 'Как лечить навсегда',
        leftVal: 'Использовать Promise.all([page.waitForResponse(...), btn.click()]) и web-first assertions await expect(locator).toHaveText(...).',
        rightLabel: 'Почему networkidle плох',
        rightVal: 'waitForLoadState("networkidle") сам по себе флейкает на вебсокетах, поллинге и аналитике — ждите конкретный URL или DOM-эффект.'
      },
      clock: {
        title: '3. Системное время, таймеры и разные часовые пояса',
        badge: 'Ловушка 23:55 UTC',
        desc: 'Тест опирается на текущую дату, дедлайны «через 5 минут» или локальный часовой пояс ноутбука. В 23:55 UTC на CI-раннере дата «завтра» перестаёт совпадать с ожидаемой.',
        leftLabel: 'Как лечить навсегда',
        leftVal: 'Фиксировать timezoneId и locale в конфиге Playwright, а таймеры и даты замораживать через page.clock.install({ time }).',
        rightLabel: 'Бонус скорости',
        rightVal: 'С page.clock.fastForward("05:01") проверка 5-минутного таймаута сессии выполняется за миллисекунды.'
      },
      layout: {
        title: '4. CSS-анимации, перерисовки и Layout Shift (CLS)',
        badge: 'Движущаяся цель',
        desc: 'Выезжающий баннер, загрузившаяся картинка без width/height или плавная шторка сдвигают кнопку ровно в момент клика. Элемент перехватывается другим слоем или уходит из-под курсора.',
        leftLabel: 'Как лечить навсегда',
        leftVal: 'Задать reducedMotion: "reduce" в контексте Playwright и ждать исчезновения спиннеров/скелетонов до действия.',
        rightLabel: 'Полезный побочный эффект',
        rightVal: 'Если кнопка реально прыгает при загрузке — вы поймали настоящий UX-баг CLS, который бесит и живых пользователей.'
      },
      cpu: {
        title: '5. Перегрузка CPU на CI-раннере',
        badge: 'Голодание браузера',
        desc: 'Запуск 6–8 экземпляров Chromium на дешёвом 2-ядерном раннере приводит к тому, что рендер JS и гидратация замедляются в 5–8 раз и стандартные таймауты начинают рваться случайно.',
        leftLabel: 'Как лечить навсегда',
        leftVal: 'Ставить workers: 2 на 2-ядерном раннере и масштабироваться горизонтально через --shard=1/4 .. 4/4.',
        rightLabel: 'Как подтвердить',
        rightVal: 'В Trace Viewer на таймлайне видны секундные паузы между нажатием кнопки и началом сетевого запроса.'
      },
      quarantine: {
        title: '6. Отсутствие карантина и метрики Flake Rate',
        badge: 'Системная гигиена',
        desc: 'Без учёта ретраев и SLA на починку флейки накапливаются по одному в месяц. Через полгода сьют превращается в белый шум, которому никто не верит.',
        leftLabel: 'Рабочий протокол',
        leftVal: 'Отслеживать Flake Rate по каждому тесту, прогонять новые E2E через --repeat-each=10 и чинить карантинные тесты за 48 часов.',
        rightLabel: 'Жёсткое правило',
        rightVal: 'Если тест висит в карантине больше спринта — спустите проверку в Vitest/MSW или удалите. Неработающий тест вреднее его отсутствия.'
      }
    };

    const inspectorEl = rootEl.querySelector('#flakeMapInspector');
    const svgNodes = rootEl.querySelectorAll('#flakeMapWidget .svg-node');

    function selectFlakeNode(key) {
      const d = flakeNodes[key] || flakeNodes['shared-data'];
      svgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      inspectorEl.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${d.title}</div>
          <span class="badge badge-rose">${d.badge}</span>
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
      n.addEventListener('click', () => selectFlakeNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectFlakeNode(n.dataset.node);
        }
      });
    });
    selectFlakeNode('shared-data');

    /* 2. Accordion */
    rootEl.querySelectorAll('#flakePlaybookAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 3. Flake Probability Calculator */
    const presets = {
      'toxic-suite': { tests: 120, flakePct: 5, retries: 0, prsWeek: 50, seeding: false, quarantine: false },
      'masked-by-retries': { tests: 60, flakePct: 3, retries: 3, prsWeek: 40, seeding: false, quarantine: false },
      stabilizing: { tests: 25, flakePct: 1, retries: 1, prsWeek: 40, seeding: true, quarantine: false },
      'zero-flake': { tests: 15, flakePct: 0.5, retries: 1, prsWeek: 50, seeding: true, quarantine: true }
    };

    const testsInput = rootEl.querySelector('#testsInput');
    const flakePctInput = rootEl.querySelector('#flakePctInput');
    const retriesInput = rootEl.querySelector('#retriesInput');
    const prsWeekInput = rootEl.querySelector('#prsWeekInput');
    const apiSeedingToggle = rootEl.querySelector('#apiSeedingToggle');
    const quarantineToggle = rootEl.querySelector('#quarantineToggle');

    const testsVal = rootEl.querySelector('#testsVal');
    const flakePctVal = rootEl.querySelector('#flakePctVal');
    const retriesVal = rootEl.querySelector('#retriesVal');
    const prsWeekVal = rootEl.querySelector('#prsWeekVal');

    const firstTryVal = rootEl.querySelector('#firstTryVal');
    const firstTryHint = rootEl.querySelector('#firstTryHint');
    const afterRetryVal = rootEl.querySelector('#afterRetryVal');
    const afterRetryHint = rootEl.querySelector('#afterRetryHint');
    const lostHrsVal = rootEl.querySelector('#lostHrsVal');
    const lostHrsHint = rootEl.querySelector('#lostHrsHint');
    const flakeSignalBars = rootEl.querySelector('#flakeSignalBars');
    const flakeVerdict = rootEl.querySelector('#flakeVerdict');
    const presetBtns = rootEl.querySelectorAll('#flakePresets .preset-btn');

    function updateFlakeCalc() {
      const n = Number(testsInput.value);
      const rawP = Number(flakePctInput.value) / 100;
      const retries = Number(retriesInput.value);
      const prsWeek = Number(prsWeekInput.value);
      const hasSeeding = apiSeedingToggle.checked;
      const hasQuarantine = quarantineToggle.checked;

      testsVal.textContent = `${n} ${pluralRu(n, ['тест', 'теста', 'тестов'])}`;
      flakePctVal.textContent = `${(rawP * 100).toFixed(1)}%`;
      retriesVal.textContent = `${retries} ${pluralRu(retries, ['ретрай', 'ретрая', 'ретраев'])}`;
      prsWeekVal.textContent = `${prsWeek} ${pluralRu(prsWeek, ['прогон', 'прогона', 'прогонов'])}`;

      // Effective per-test flake rate adjusted slightly if hygiene toggles enabled
      const hygieneFactor = (hasSeeding ? 0.65 : 1.0) * (hasQuarantine ? 0.7 : 1.0);
      const effP = clamp(rawP * hygieneFactor, 0, 0.25);

      const firstTryGreen = Math.pow(1 - effP, n) * 100;
      const failAllAttemptsPerTest = Math.pow(effP, retries + 1);
      const afterRetryGreen = Math.pow(1 - failAllAttemptsPerTest, n) * 100;

      // Real-bug masking risk: high retries without quarantine hide genuine non-deterministic bugs
      const maskRisk = clamp(
        Math.round(retries * 22 + (effP * 100) * 4.5 - (hasQuarantine ? 28 : 0)),
        0,
        96
      );

      // Wasted engineering hours per month (manual reruns + context switch + investigation)
      const failedRunsPerMonth = prsWeek * 4.3 * (1 - afterRetryGreen / 100);
      const retryNoiseRunsPerMonth = prsWeek * 4.3 * Math.max(0, (afterRetryGreen - firstTryGreen) / 100);
      const wastedHours = Math.max(0, failedRunsPerMonth * 0.25 + retryNoiseRunsPerMonth * 0.06);

      const trustScore = clamp(
        Math.round(firstTryGreen * 0.65 + afterRetryGreen * 0.25 + (hasQuarantine ? 12 : -8) - (retries >= 2 && !hasQuarantine ? 15 : 0)),
        4,
        98
      );

      firstTryVal.textContent = firstTryGreen < 1 ? `${firstTryGreen.toFixed(1)}%` : `${Math.round(firstTryGreen)}%`;
      firstTryHint.textContent =
        firstTryGreen >= 85
          ? 'Чистый прогон почти на каждом PR'
          : firstTryGreen >= 55
          ? 'Заметный шум — частые авто-повторы'
          : 'Систематические падения на ровном месте';

      afterRetryVal.textContent = afterRetryGreen < 1 ? `${afterRetryGreen.toFixed(1)}%` : `${Math.round(afterRetryGreen)}%`;
      afterRetryHint.textContent =
        retries >= 2 && !hasQuarantine
          ? `Иллюзия зелени: риск скрыть реальный баг ${maskRisk}%`
          : afterRetryGreen >= 92
          ? 'Низкий уровень ручных перезапусков'
          : 'Инженеры постоянно жмут Rerun руками';

      lostHrsVal.textContent = `${wastedHours.toFixed(1)} ч/мес`;
      lostHrsHint.textContent =
        wastedHours <= 3
          ? 'Накладные расходы под контролем'
          : wastedHours <= 12
          ? 'Почти два рабочих дня в месяц на шум'
          : 'Критическая потеря скорости команды';

      const rows = [
        { label: 'Зелёный с 1-й попытки', val: Math.round(firstTryGreen), note: `${firstTryGreen.toFixed(1)}%` },
        { label: 'Доверие команды к CI', val: trustScore, note: `${trustScore}/100` },
        { label: 'Риск маскировки багов', val: 100 - maskRisk, note: `риск ${maskRisk}%` }
      ];

      flakeSignalBars.innerHTML = rows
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

      if (retries >= 2 && !hasQuarantine && rawP >= 0.02) {
        flakeVerdict.innerHTML = `<strong>Опасная маскировка:</strong> <code>retries: ${retries}</code> поднимают «зелень» с ${firstTryGreen.toFixed(1)}% до ${afterRetryGreen.toFixed(1)}%, но риск пропустить настоящую гонку в прод вырос до ${maskRisk}%. Снизьте <code>retries</code> до 1, включите алерт на Flake Rate и заведите карантин на 48 часов.`;
      } else if (firstTryGreen < 60) {
        flakeVerdict.innerHTML = `<strong>Доверие к CI потеряно:</strong> при ${n} ${pluralRu(n, ['тесте', 'тестах', 'тестах'])} и ${(effP * 100).toFixed(1)}% флейков команда теряет ~${wastedHours.toFixed(1)} ч/мес. Сократите PR-набор до 10–15 путей и переведите тесты на изолированный API-сидинг.`;
      } else if (trustScore >= 80 && wastedHours <= 3) {
        flakeVerdict.innerHTML = `<strong>Здоровый безфлейковый контур:</strong> ${firstTryGreen.toFixed(1)}% прогонов зеленеют с первой попытки, потери команды минимальны (${wastedHours.toFixed(1)} ч/мес), а карантин не даёт флейкам накапливаться.`;
      } else {
        flakeVerdict.innerHTML = `<strong>Рабочее состояние с резервом:</strong> ${!hasSeeding ? 'добавьте API-сидинг уникальных данных — это уберёт главную причину параллельных конфликтов.' : !hasQuarantine ? 'включите отслеживание Flake Rate и 48-часовой карантин, чтобы сьют не деградировал через месяц.' : 'держите число PR-тестов в пределах 10–20 и прогоняйте новые спеки через --repeat-each=10.'}`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [testsInput, flakePctInput, retriesInput, prsWeekInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateFlakeCalc();
      });
    });
    [apiSeedingToggle, quarantineToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateFlakeCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        testsInput.value = p.tests;
        flakePctInput.value = p.flakePct;
        retriesInput.value = p.retries;
        prsWeekInput.value = p.prsWeek;
        apiSeedingToggle.checked = p.seeding;
        quarantineToggle.checked = p.quarantine;
        updateFlakeCalc();
      });
    });
    updateFlakeCalc();

    /* 4. Quiz (6 questions, answers spread: 3, 1, 2, 0, 3, 1 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. В PR-сьюте 50 E2E-тестов, каждый случайно падает в 3% прогонов. Команда поставила <code>retries: 3</code> без трекинга Flake Rate, и CI позеленел. Какой скрытый риск появился сразу же?',
        options: [
          'Playwright перестал запускать тесты в параллельных воркерах.',
          'Тесты начали запускаться только на локальной машине разработчика.',
          'Флейки навсегда исчезли из кодовой базы.',
          'Настоящие недетерминированные баги приложения (гонки, редкие 500) начали «проскакивать» со второй попытки в прод, а общее время CI выросло.'
        ],
        answer: 3,
        explanation: 'Слепые ретраи без алерта на Flake Rate превращают CI в глушитель: реальные плавающие баги продукта начинают проходить со 2–3 попытки.'
      },
      {
        q: '2. Тест отменяет заказ по кнопке «Отменить», но иногда зависает на ожидании ответа API. В коде написано: <code>await btn.click(); await page.waitForResponse(...);</code>. Почему возникает флейк?',
        options: [
          'Потому что <code>page.waitForResponse</code> не работает для POST-запросов.',
          'Если сервер ответил быстрее, чем выполнился следующий оператор после <code>click()</code>, слушатель не успевает поймать уже завершившийся ответ — подписку нужно ставить через <code>Promise.all</code> до клика.',
          'Потому что <code>click()</code> автоматически отменяет все сетевые запросы страницы.',
          'Потому что нужно сначала вызвать <code>page.waitForTimeout(2000)</code>.'
        ],
        answer: 1,
        explanation: 'Регистрация <code>waitForResponse</code> внутри <code>Promise.all</code> гарантирует, что Playwright начнёт слушать сеть до того, как клик инициирует запрос.'
      },
      {
        q: '3. При запуске на 4 воркерах тест «удалить первый заказ в таблице» начал падать со случайной ошибкой «404 Not Found». На 1 воркере он всегда зелёный. Какое решение правильное?',
        options: [
          'Навсегда зафиксировать <code>workers: 1</code> в CI.',
          'Добавить проверку <code>if (rows.count() &gt; 0)</code> перед удалением.',
          'Создавать в фикстуре этого теста собственный уникальный заказ через API (<code>APIRequestContext</code>) и удалять конкретную строку по её уникальному коду.',
          'Поставить <code>retries: 4</code> специально для этого файла.'
        ],
        answer: 2,
        explanation: 'Конфликт параллельных воркеров лечится изоляцией данных, а не отказом от параллелизма. Собственная сущность на тест гарантирует полную независимость.'
      },
      {
        q: '4. В интерфейсе бронирования нужно проверить, что через 10 минут бездействия кнопка «Оплатить» блокируется. Как сделать этот тест быстрым и стабильным?',
        options: [
          'Зафиксировать виртуальное время через <code>await page.clock.install({ time })</code> и промотать его командой <code>await page.clock.fastForward("10:01")</code>.',
          'Поставить <code>await page.waitForTimeout(601_000)</code> и увеличить таймаут CI-джобы до 15 минут.',
          'Отключить проверку таймера в браузере и не тестировать её вовсе.',
          'Менять системные часы Linux-контейнера CI командой <code>date -s</code> во время теста.'
        ],
        answer: 0,
        explanation: '<code>page.clock</code> управляет таймерами внутри браузера детерминированно и мгновенно, без десятиминутного простоя раннера и без влияния на соседние тесты.'
      },
      {
        q: '5. Какая локальная проверка перед мержем лучше всего отсеивает новый флейковый E2E-тест ещё до попадания в <code>main</code>?',
        options: [
          'Один успешный прогон в headed-режиме на одном воркере.',
          'Проверка, что файл проходит ESLint по отступам.',
          'Увеличение глобального <code>timeout</code> в конфиге до 120 секунд.',
          'Стресс-прогон нового файла командой <code>--repeat-each=10</code> при параллельных воркерах.'
        ],
        answer: 3,
        explanation: 'Десять параллельных повторов нового спека занимают пару минут, но сразу вскрывают скрытые гонки данных, таймингов и анимаций до мержа.'
      },
      {
        q: '6. Один E2E-тест начал стабильно флейкать 15% времени и блокировать релизы. Как правильно применить политику карантина?',
        options: [
          'Навсегда перенести тест в папку <code>quarantine/</code> и больше к нему не возвращаться.',
          'Временно снять его с блокирующего PR-гейта (оставив прогон со сбором трейсов), назначить владельца с жёстким SLA 48 часов: либо починить, либо спустить проверку ниже / удалить.',
          'Закомментировать падающий <code>expect</code>, чтобы тест снова стал зелёным.',
          'Отключить весь E2E-гейт для команды до конца месяца.'
        ],
        answer: 1,
        explanation: 'Карантин нужен для защиты потока доставки команды, но работает только с жёстким сроком жизни: иначе он быстро превращается в свалку мёртвых тестов.'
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
