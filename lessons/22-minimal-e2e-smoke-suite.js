window.QA_LESSONS['22-minimal-e2e-smoke-suite'] = {
  lead: 'Попытка перенести всю регрессию ручного QA в браузерный Playwright заканчивается одинаково: 300–500 тестов, 45 минут ожидания в CI и вечно красная очередь мержа. Собираем финальную систему Модуля 04: как отобрать 8–15 Critical User Journeys, ускорить каждый тест вдвое за счёт гибридного API-сетапа, спустить детали в Vitest/Go и уложить весь PR-гейт в 3 минуты.',
  html: `
    <section class="lesson-section">
      <h2 id="why-500-e2e-fail">Почему 500 E2E-тестов разрушают скорость команды</h2>
      <p>Когда команда отказывается от ручного регрессионного прокликивания перед релизом, возникает соблазн «автоматизировать каждый тест-кейс из TestOps в Playwright». Инженер с ИИ-агентом действительно способен нагенерить 200 браузерных сценариев за пару недель. Через два месяца этот набор становится главным тормозом продукта.</p>
      <p>У гигантского E2E-сьюта три несовместимых с быстрой разработкой свойства. Во-первых, <strong>латентность обратной связи</strong>: 200 тестов по 25 секунд даже на 4 воркерах занимают больше 20 минут, поэтому разработчики перестают запускать их до пуша и копят конфликты в ветках. Во-вторых, <strong>хрупкость от чужих изменений</strong>: поломка одного шага в корзине роняет сразу 60 тестов, которые просто проходили через корзину по дороге к другому экрану. В-третьих, <strong>математика флейков</strong> из прошлого урока: на сотнях браузерных тестов даже 0.5% нестабильности превращаются в постоянные ручные перезапуски.</p>
      <p>Инженерная цель E2E-слоя в 2026 году — не доказать, что в системе работает каждая из 500 веток логики. Цель E2E — за <strong>2–3 минуты на каждый PR</strong> доказать, что реальный пользовательский бандл, роутинг, куки, API-шлюз и база данных склеиваются вместе на главных путях выручки и ядра продукта.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Правило 3-минутного бюджета PR</div>
        <p>Каждый новый Playwright-тест платит налог из общего бюджета PR-гейта. Если добавление сценария выбивает CI за 3–4 минуты, у вас есть ровно два честных варианта: ускорить существующий тест (убрать UI-подготовку в API) или спустить менее критическую проверку в Vitest + MSW либо Go-интеграцию.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="three-minute-e2e-arch">Архитектура 3-минутного E2E-контура в CI</h2>
      <p>Быстрый E2E-гейт держится на шести опорах: жёстком отборе критических путей, гибридной подготовке данных через API, прямом переходе на целевой экран, кэшировании браузера, горизонтальном шардировании и выносе редких матриц (кросс-браузер, тяжёлые сценарии) в ночной прогон. Кликните по каждому блоку схемы ниже.</p>

      <div class="widget-card" id="smokeArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конвейер 3-минутного Playwright Smoke в PR</div>
            <div class="widget-subtitle">Кликните по любому слою (или выберите клавишей Enter), чтобы увидеть его вклад в бюджет времени и надёжность</div>
          </div>
          <span class="badge badge-cobalt">CUJ → Hybrid → 4 Shards</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Архитектура 3-минутного E2E-гейта: отбор CUJ, гибридный API-сетап, UI-проверка, шардирование на 4 раннера и ночной сьют">
              <defs>
                <marker id="qa22Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДИЗАЙН СЦЕНАРИЕВ (ЧТО ТЕСТИРУЕМ)</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ИСПОЛНЕНИЕ В CI (БЮДЖЕТ 3 МИН)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa22Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa22Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa22Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa22Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa22Arrow)" />
              </g>

              <g class="svg-node active" data-node="filter" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Фильтр CUJ</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">8–15 путей ядра</text>
              </g>

              <g class="svg-node" data-node="hybrid" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. API-подготовка</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">setup за 80 мс</text>
              </g>

              <g class="svg-node" data-node="ui-slice" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Фокусный UI-проход + проверка состояния в API</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">deep-link на шаг · 1 ключевое действие · 6–12 сек</text>
              </g>

              <g class="svg-node" data-node="shards" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Шардирование</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">--shard=1/4 .. 4/4</text>
              </g>

              <g class="svg-node" data-node="cache" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Docker и кэш</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">готовый образ · 0 скачек</text>
              </g>

              <g class="svg-node" data-node="nightly" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Разделение PR Smoke (Chromium) и Nightly</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">PR: 2–3 мин · Ночью: WebKit/Firefox + длинные потоки</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="smokeArchInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="selecting-cujs">Отбор 8–15 Critical User Journeys: тест-фильтр для любого кандидата</h2>
      <p>Чтобы E2E-папка не превращалась в свалку, каждый новый сценарий проходит через простой фильтр из трёх вопросов. Если ответ «да» на все три — он попадает в Playwright PR Smoke. Если нет — спускаем ниже.</p>
      <ol>
        <li><strong>Цена отказа:</strong> если этот путь сломается в проде, компания потеряет деньги, встанет ключевая операция бизнеса или пользователи не смогут войти?</li>
        <li><strong>Незаменимость браузером:</strong> нужен ли реальный браузер с живым бэкендом (куки, CORS, редиректы, склейка бандла и API), или ту же ошибку дешевле поймать в Vitest + MSW / Go?</li>
        <li><strong>Уникальность покрытия:</strong> не дублирует ли этот тест уже существующий путь (например, десятая вариация той же формы заказа)?</li>
      </ol>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Тип продукта</th>
              <th>Что входит в 8–12 путей Playwright PR Smoke</th>
              <th>Что НЕ пускаем в PR Smoke</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>E-commerce / Биллинг</strong></td>
              <td>Вход (1 тест), поиск и карточка товара, добавление в корзину, чекаут с промокодом и оплатой (тестовый шлюз), отмена заказа, скачивание чека.</td>
              <td>20 вариантов невалидной карты, все коды ошибок купонов, пагинация 50 страниц каталога, проверка всех фильтров сортировки.</td>
            </tr>
            <tr>
              <td><strong>B2B Админка / TMS</strong></td>
              <td>Логин через SSO/Keycloak (1 тест), создание и назначение рейса, смена статуса и загрузка ЭТрН/документа, экспорт отчёта, блокировка закрытого раздела для чужой роли.</td>
              <td>Все 30 правил валидации полей формы рейса, матрица из 40 комбинаций прав доступа (её место — в Go <code>httptest</code>).</td>
            </tr>
            <tr>
              <td><strong>SaaS / Командный сервис</strong></td>
              <td>Регистрация и онбординг, создание рабочего пространства, приглашение участника, ключевое действие продукта, смена тарифа.</td>
              <td>Все настройки профиля, загрузка 10 форматов аватара, тексты всех писем, все 15 состояний пустых виджетов.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hybrid-e2e-pattern">Гибридный E2E: API setup + UI assert вместо кликов через пять экранов</h2>
      <p>Самый быстрый способ ускорить существующий Playwright-сьют в 2–3 раза без потери покрытия — <strong>убрать лишние клики подготовки</strong>. Представьте тест «менеджер отменяет подтверждённый заказ и видит возврат в истории». В наивном варианте тест тратит 38 секунд: открывает страницу логина, создаёт клиента через форму, создаёт заказ через три шага визарда, подтверждает его и только на 35-й секунде нажимает кнопку «Отменить».</p>
      <p>В гибридном варианте всё, что происходит <em>до</em> проверяемого шага, подготавливается двумя HTTP-вызовами через <code>request.post</code> за 90 миллисекунд. Браузер сразу открывает нужный URL, выполняет целевое действие в интерфейсе, проверяет визуальный результат и подтверждает изменение состояния на сервере.</p>

<pre><code>// Гибридный E2E: 8 секунд вместо 42 секунд, нулевая зависимость от других форм
import { test, expect } from '@playwright/test';

test('подтверждённый заказ отменяется в UI и фиксирует возврат на бэкенде', async ({ page, request }) =&gt; {
  // 1. Быстрый API-сетап: создаём и подтверждаем заказ за ~80 мс
  const createRes = await request.post('/api/v1/orders', {
    data: { customerId: 'cust-e2e', amountCents: 250_000, currency: 'RUB' }
  });
  expect(createRes.status()).toBe(201);
  const { id, code } = await createRes.json() as { id: string; code: string };

  const confirmRes = await request.post('/api/v1/orders/' + id + '/confirm');
  expect(confirmRes.ok()).toBeTruthy();

  try {
    // 2. Прямой переход на целевой экран (deep-link, storageState уже загружен)
    await page.goto('/orders/' + id);
    await expect(page.getByRole('heading', { name: code })).toBeVisible();

    // 3. Целевое пользовательское действие через реальный браузер
    await page.getByRole('button', { name: 'Отменить заказ' }).click();
    const dialog = page.getByRole('dialog', { name: /подтверждение отмены/i });
    await dialog.getByLabel('Причина отмены').fill('Клиент перенёс доставку');

    const [cancelRes] = await Promise.all([
      page.waitForResponse((r) =&gt; r.url().endsWith('/orders/' + id + '/cancel') &amp;&amp; r.request().method() === 'POST'),
      dialog.getByRole('button', { name: 'Подтвердить отмену' }).click()
    ]);
    expect(cancelRes.status()).toBe(200);

    // 4. Проверка UI после перезагрузки + проверка инварианта через API
    await expect(page.getByTestId('order-status')).toHaveText('Отменён');
    await page.reload();
    await expect(page.getByTestId('order-status')).toHaveText('Отменён');

    const checkRes = await request.get('/api/v1/orders/' + id);
    const updated = await checkRes.json() as { status: string; refundStatus: string };
    expect(updated.status).toBe('cancelled');
    expect(updated.refundStatus).toBe('queued');
  } finally {
    await request.delete('/api/v1/orders/' + id).catch(() =&gt; {});
  }
});</code></pre>

      <p>Обратите внимание на строчку <code>await page.reload()</code> перед финальной проверкой. Это короткая проверка склейки: она доказывает, что статус «Отменён» реально записался в PostgreSQL и корректно прочитался обратно при свежей загрузке страницы, а не остался только в локальном стейте React или Vue.</p>
    </section>

    <section class="lesson-section">
      <h2 id="push-down-refactoring">Куда спускать сценарии из E2E: разбор 5 реальных кейсов</h2>
      <p>Когда команда режет раздутый E2E-сьют со 150 тестов до 15, всегда возникает страх: «а не потеряем ли мы покрытие?». Покрытие не удаляется — оно переезжает на тот слой, где выполняется в 50–200 раз быстрее и без флейков. Раскройте каждый из пяти кейсов ниже.</p>

      <div class="accordion-list" id="pushDownAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Кейс 1. Проверка 18 правил валидации полей формы заказа</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Было:</strong> 18 браузерных тестов в Playwright (4 минуты CI). <strong>Куда спускаем:</strong> чистая TS-функция валидации в Vitest (18 кейсов за 4 мс) + 1 тест формы в Vitest + Testing Library, проверяющий отображение ошибки под полем. В Playwright не остаётся ни одного из этих 18 тестов.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Кейс 2. Поведение интерфейса при ошибках 401, 422, 429, 500 и обрыве сети</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Было:</strong> сложные прокси и мок-руты в Playwright с флейками. <strong>Куда спускаем:</strong> Vitest + MSW (урок 18). За 150 мс проверяются все 5 состояний экрана, разблокировка кнопки и повторная отправка без запуска Chromium.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Кейс 3. Матрица прав доступа (5 ролей × 12 эндпоинтов = 60 проверок)</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Было:</strong> перелогин под пятью ролями в браузере на каждом экране. <strong>Куда спускаем:</strong> table-driven тесты Go через <code>httptest</code> с реальным middleware авторизации (урок 12) — все 60 комбинаций пробегают за 300 мс. В Playwright остаётся 1–2 smoke-проверки скрытия запрещённого раздела меню.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Кейс 4. Конкурентное списание промокода двумя пользователями</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Было:</strong> попытка синхронизировать две вкладки браузера в Playwright (постоянные флейки). <strong>Куда спускаем:</strong> барьерный тест из 20 горутин против реального PostgreSQL в Testcontainers (урок 10) — бьёт в транзакцию с точностью до микросекунд.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Кейс 5. Сквозной чекаут: выбор товара → промокод → оплата → запись заказа</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p><strong>Вердикт: ОСТАЁТСЯ в Playwright PR Smoke.</strong> Здесь задействован реальный бандл, куки сессии, редирект платёжного виджета, CORS и реальная запись в БД. Ни один нижний слой не заменит эту сквозную проверку.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="sharding-budget-lab">Лаборатория: планировщик 3-минутного E2E-контура и шардирования</h2>
      <p>Шардирование в Playwright делит набор тестов между несколькими параллельными CI-машинами с помощью флага <code>--shard=k/M</code>. Каждый шард запускается в готовом Docker-образе без скачивания Chromium и сохраняет компактный бинарный отчёт <code>blob</code>. Финальная лёгкая джоба за пять секунд склеивает их в один общий HTML-отчёт с трассировками.</p>

<pre><code># В каждом параллельном CI-шарде (matrix: shardIndex 1..4)
npx playwright test --project=chromium --grep @smoke \
  --shard="$SHARD_INDEX/4" --reporter=blob

# Финальный шаг после всех шардов: единый HTML-отчёт с Trace Viewer
npx playwright merge-reports --reporter=html ./all-blob-reports</code></pre>

      <p>Выберите профиль или настройте ползунки ниже, чтобы подобрать конфигурацию, которая честно укладывается в 3-минутный SLA на PR и не сжигает лишние минуты раннеров на холодный старт.</p>

      <div class="widget-card" id="shardBudgetWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор бюджета 3-минутного E2E-гейта</div>
            <div class="widget-subtitle">Wall-clock время PR, доля накладных расходов CI, вычислительные минуты раннеров и соответствие SLA</div>
          </div>
          <span class="badge badge-accent">3-Minute CI Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="shardPresets">
            <button type="button" class="preset-btn active" data-preset="legacy-monolith">Legacy-регрессия (140 E2E)</button>
            <button type="button" class="preset-btn" data-preset="bloated-pr">Раздутый PR (60 E2E)</button>
            <button type="button" class="preset-btn" data-preset="three-min-smoke">Боевой Smoke (15 CUJ)</button>
            <button type="button" class="preset-btn" data-preset="high-velocity-ci">Ультра-быстрый PR (10 CUJ)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество E2E-тестов в PR-гейте</span>
                <span class="calc-field-val" id="e2eCountVal">140 тестов</span>
              </span>
              <input type="range" id="e2eCountInput" min="5" max="150" step="5" value="140" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Базовая длительность одного UI-теста (без API-сетапа)</span>
                <span class="calc-field-val" id="durSecVal">36 сек</span>
              </span>
              <input type="range" id="durSecInput" min="6" max="45" step="3" value="36" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество CI-шардов (--shard=k/M)</span>
                <span class="calc-field-val" id="shardsVal">1 шард</span>
              </span>
              <input type="range" id="shardsInput" min="1" max="8" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Воркеров Playwright внутри каждого шарда</span>
                <span class="calc-field-val" id="workersShardVal">1 воркер</span>
              </span>
              <input type="range" id="workersShardInput" min="1" max="4" step="1" value="1" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="hybridSetupToggle" />
              <span>Гибридный API-сетап и <code>storageState</code> (−50% длительности теста)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="dockerCacheToggle" />
              <span>Готовый Docker-образ Playwright + кэш зависимостей (−45 сек старта)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время ожидания PR (wall-clock)</div>
              <div class="metric-value" id="prWallVal">85.4 мин</div>
              <div class="metric-hint" id="prWallHint">Критический перебор SLA (3 мин)</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Тестов на один шард</div>
              <div class="metric-value" id="perShardVal">140 тестов</div>
              <div class="metric-hint" id="perShardHint">Балансировка нагрузки по раннерам</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Суммарные минуты раннеров</div>
              <div class="metric-value" id="computeMinVal">85.4 мин</div>
              <div class="metric-hint" id="computeMinHint">Цена одного PR в CI-минутах</div>
            </div>
          </div>

          <div class="bar-rows" id="shardSignalBars"></div>
          <div class="calc-verdict" id="shardVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Закрепим правила проектирования 3-минутного E2E-контура, гибридного сетапа и спуска проверок по слоям.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: составьте список своих 10 CUJ</div>
        <p>Откройте заметки и выпишите для вашего текущего продукта ровно <strong>10 Critical User Journeys</strong>, которые обязаны бежать в Playwright на каждый PR. Рядом с каждым пунктом напишите одной строкой: что подготавливается через API-фикстуру, какое единственное действие выполняется в браузере и какой финальный инвариант проверяется после <code>page.reload()</code>. Всё, что не попало в десятку, распределите по колонкам «Vitest + MSW» и «Go Integration».</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Google Testing Blog — «Testing on the Toilet: Keep E2E Tests Focused»</strong> — почему один длинный «тест всего приложения» ломает отладку и как держать сценарии узкими.</li>
        <li><strong>Playwright Official Documentation — «Sharding» &amp; «Setting up CI»</strong> — разделение прогона на <code>--shard=k/N</code>, склейка отчётов <code>merge-reports</code> и запуск в готовых Docker-образах.</li>
        <li><strong>Google Testing Blog — «Just Say No to More End-to-End Tests»</strong> — инженерное обоснование, почему рост числа E2E даёт убывающую отдачу и разрушает цикл обратной связи.</li>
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

    /* 1. Interactive 3-Minute Smoke Architecture Diagram */
    const smokeNodes = {
      filter: {
        title: '1. Жёсткий фильтр Critical User Journeys (8–15 путей)',
        badge: 'Охрана бюджета PR',
        desc: 'В блокирующий PR-гейт попадают только пути, поломка которых останавливает выручку или базовую работу продукта: вход, главная форма, оплата, ключевой B2B-переход.',
        leftLabel: 'Что отсекаем',
        leftVal: 'Комбинации валидаций, второстепенные настройки, все коды ошибок и матрицу 40 ролей — их место в Vitest/MSW и Go.',
        rightLabel: 'Сигнал тревоги',
        rightVal: 'Если PR-папка Playwright выросла выше 25 тестов, пора провести аудит и спустить лишнее вниз.'
      },
      hybrid: {
        title: '2. Гибридная API-подготовка данных (setup за 80 мс)',
        badge: '−50% длительности теста',
        desc: 'Вместо прокликивания трёх подготовительных форм в браузере фикстура создаёт клиента, товар или подтверждённый заказ прямыми вызовами APIRequestContext.',
        leftLabel: 'Двойная выгода',
        leftVal: 'Тест бежит в 2–4 раза быстрее и не падает от случайного редизайна соседней формы создания сущности.',
        rightLabel: 'Где тестируем саму форму создания',
        rightVal: 'В одном отдельном CUJ-сценарии «создание сущности с нуля» — один раз, а не в каждом тесте сьюта.'
      },
      'ui-slice': {
        title: '3. Фокусный UI-проход + проверка сохранения после reload',
        badge: '6–12 сек на сценарий',
        desc: 'Браузер открывает целевой экран по прямому URL с готовым storageState, делает ключевое пользовательское действие, обновляет страницу и проверяет запись через API.',
        leftLabel: 'Зачем нужен page.reload()',
        leftVal: 'Доказывает, что данные реально сохранились в БД и пережили свежую загрузку SPA, а не остались только в памяти клиента.',
        rightLabel: 'Чистота падения',
        rightVal: 'Один тест проверяет одну сквозную операцию — по имени упавшего файла сразу понятно, что сломалось.'
      },
      shards: {
        title: '4. Горизонтальное шардирование (--shard=1/4 .. 4/4)',
        badge: 'Линейное ускорение CI',
        desc: 'Playwright делит список тестов равномерно между 2–4 независимыми CI-машинами. В отличие от раздувания воркеров на одном слабом раннере, шарды не душат друг друга по CPU.',
        leftLabel: 'Сборка отчёта',
        leftVal: 'Каждый шард выгружает blob-report, а финальный лёгкий шаг за 5 секунд собирает единый HTML-отчёт через merge-reports.',
        rightLabel: 'Когда шард лишний',
        rightVal: 'При 8–10 коротких тестах больше 2–3 шардов бессмысленно: время старта контейнера съест больше, чем сами тесты.'
      },
      cache: {
        title: '5. Готовый Docker-образ и кэш зависимостей',
        badge: 'Экономия 45–90 сек на PR',
        desc: 'Скачивать бинарники Chromium (400+ МБ) на каждом запуске PR — пустая трата минуты. Запускайте джобу сразу в официальном образе mcr.microsoft.com/playwright нужной версии.',
        leftLabel: 'Дополнительное ускорение',
        leftVal: 'Кэшируйте node_modules и храните trace: on-first-retry, чтобы не тратить I/O на архивы зелёных прогонов.',
        rightLabel: 'Дисциплина версий',
        rightVal: 'Версия пакета @playwright/test в package.json обязана точно совпадать с тегом Docker-образа.'
      },
      nightly: {
        title: '6. Разделение PR Smoke и Nightly-сьюта',
        badge: 'Chromium в PR · Матрица ночью',
        desc: 'На каждый PR бежит быстрый Chromium Smoke за 2–3 минуты. Расширенные сценарии, Firefox/WebKit и тяжёлые мультишаговые отчёты уходят в ночной прогон по расписанию.',
        leftLabel: 'Почему Chromium хватает в PR',
        leftVal: 'Он ловит ~95% всех сквозных багов склейки, API и логики. Браузерно-специфичные регрессии WebKit/Safari безопасно ловить раз в сутки.',
        rightLabel: 'Реакция на ночной сбой',
        rightVal: 'Падение Nightly прилетает алертом утром в командный канал до начала нового рабочего дня.'
      }
    };

    const inspectorEl = rootEl.querySelector('#smokeArchInspector');
    const svgNodes = rootEl.querySelectorAll('#smokeArchWidget .svg-node');

    function selectSmokeNode(key) {
      const d = smokeNodes[key] || smokeNodes.filter;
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
      n.addEventListener('click', () => selectSmokeNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectSmokeNode(n.dataset.node);
        }
      });
    });
    selectSmokeNode('filter');

    /* 2. Accordion */
    rootEl.querySelectorAll('#pushDownAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 3. Sharding & 3-Minute SLA Budget Calculator */
    const presets = {
      'legacy-monolith': { count: 140, dur: 36, shards: 1, workers: 1, hybrid: false, cache: false },
      'bloated-pr': { count: 60, dur: 27, shards: 2, workers: 2, hybrid: false, cache: true },
      'three-min-smoke': { count: 15, dur: 15, shards: 4, workers: 2, hybrid: true, cache: true },
      'high-velocity-ci': { count: 10, dur: 12, shards: 4, workers: 3, hybrid: true, cache: true }
    };

    const e2eCountInput = rootEl.querySelector('#e2eCountInput');
    const durSecInput = rootEl.querySelector('#durSecInput');
    const shardsInput = rootEl.querySelector('#shardsInput');
    const workersShardInput = rootEl.querySelector('#workersShardInput');
    const hybridSetupToggle = rootEl.querySelector('#hybridSetupToggle');
    const dockerCacheToggle = rootEl.querySelector('#dockerCacheToggle');

    const e2eCountVal = rootEl.querySelector('#e2eCountVal');
    const durSecVal = rootEl.querySelector('#durSecVal');
    const shardsVal = rootEl.querySelector('#shardsVal');
    const workersShardVal = rootEl.querySelector('#workersShardVal');

    const prWallVal = rootEl.querySelector('#prWallVal');
    const prWallHint = rootEl.querySelector('#prWallHint');
    const perShardVal = rootEl.querySelector('#perShardVal');
    const perShardHint = rootEl.querySelector('#perShardHint');
    const computeMinVal = rootEl.querySelector('#computeMinVal');
    const computeMinHint = rootEl.querySelector('#computeMinHint');
    const shardSignalBars = rootEl.querySelector('#shardSignalBars');
    const shardVerdict = rootEl.querySelector('#shardVerdict');
    const presetBtns = rootEl.querySelectorAll('#shardPresets .preset-btn');

    function updateShardCalc() {
      const count = Number(e2eCountInput.value);
      const rawDur = Number(durSecInput.value);
      const shards = Number(shardsInput.value);
      const workers = Number(workersShardInput.value);
      const isHybrid = hybridSetupToggle.checked;
      const hasCache = dockerCacheToggle.checked;

      e2eCountVal.textContent = `${count} ${pluralRu(count, ['тест', 'теста', 'тестов'])}`;
      durSecVal.textContent = `${rawDur} сек`;
      shardsVal.textContent = `${shards} ${pluralRu(shards, ['шард', 'шарда', 'шардов'])}`;
      workersShardVal.textContent = `${workers} ${pluralRu(workers, ['воркер', 'воркера', 'воркеров'])}`;

      const effDur = isHybrid ? Math.max(5, rawDur * 0.5) : rawDur;
      const bootSec = hasCache ? 28 : 78;
      const mergeSec = shards > 1 ? 10 : 0;

      // Worst-case shard carries ceil(count / shards) tests with slight variance (+10% tail)
      const testsPerShard = Math.ceil(count / shards);
      const effectiveWorkers = Math.min(workers, Math.max(1, testsPerShard));
      const execSec = (testsPerShard * effDur * 1.1) / (1 + (effectiveWorkers - 1) * 0.85);

      const wallSec = bootSec + execSec + mergeSec;
      const wallMin = wallSec / 60;
      const computeMin = (shards * (bootSec + execSec) + mergeSec) / 60;
      const overheadShare = clamp(Math.round(((bootSec + mergeSec) / wallSec) * 100), 2, 95);

      const slaScore = clamp(Math.round(100 - Math.max(0, wallMin - 3.0) * 14), 5, 99);
      const efficiencyScore = clamp(Math.round(100 - Math.max(0, overheadShare - 35) * 1.1 - Math.max(0, computeMin - 12) * 1.6), 10, 96);
      const focusScore = clamp(Math.round(100 - Math.max(0, count - 20) * 0.75 + (isHybrid ? 10 : -12)), 8, 98);

      prWallVal.textContent = `${wallMin.toFixed(1)} мин`;
      prWallHint.textContent =
        wallMin <= 3.0
          ? 'Укладывается в жёсткий SLA 3 минуты'
          : wallMin <= 5.5
          ? 'Чуть выше цели: ускорьте сетап или добавьте шард'
          : 'Слишком долго для блокирующего PR-гейта';

      perShardVal.textContent = `${testsPerShard} ${pluralRu(testsPerShard, ['тест', 'теста', 'тестов'])}`;
      perShardHint.textContent =
        overheadShare >= 65
          ? `Внимание: ${overheadShare}% времени — старт раннера`
          : `Доля старта CI: ${overheadShare}% от прогона`;

      computeMinVal.textContent = `${computeMin.toFixed(1)} мин`;
      computeMinHint.textContent =
        computeMin <= 10
          ? 'Экономное потребление CI-раннеров'
          : computeMin <= 22
          ? 'Умеренный расход CI-минут'
          : 'Высокий счёт за CI при активных PR';

      const rows = [
        { label: 'Соответствие 3-мин SLA', val: slaScore, note: `${wallMin.toFixed(1)} / 3.0 мин` },
        { label: 'Фокусность CUJ-набора', val: focusScore, note: `${count} ${pluralRu(count, ['путь', 'пути', 'путей'])}` },
        { label: 'КПД CI-раннеров', val: efficiencyScore, note: `${computeMin.toFixed(1)} мин CPU` }
      ];

      shardSignalBars.innerHTML = rows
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

      if (count >= 50) {
        shardVerdict.innerHTML = `<strong>Перегруженный PR-гейт:</strong> ${count} ${pluralRu(count, ['тест', 'теста', 'тестов'])} раздувают ожидание до ${wallMin.toFixed(1)} мин и сжигают ${computeMin.toFixed(1)} CI-минут на каждый PR. Спустите комбинации валидаций, ошибок и ролей в Vitest + MSW и Go-интеграцию, оставив 8–15 CUJ.`;
      } else if (wallMin <= 3.0 && overheadShare < 65) {
        shardVerdict.innerHTML = `<strong>Идеальный 3-минутный E2E-контур:</strong> ${count} ${pluralRu(count, ['критический путь', 'критических пути', 'критических путей'])} проходят за ${wallMin.toFixed(1)} мин на ${shards} ${pluralRu(shards, ['шарде', 'шардах', 'шардах'])} (${computeMin.toFixed(1)} раннер-минут). Такой гейт можно безболезненно держать обязательным на каждом PR.`;
      } else if (overheadShare >= 65 && shards >= 4) {
        shardVerdict.innerHTML = `<strong>Избыточное шардирование:</strong> ${overheadShare}% времени съедает запуск контейнера, а сами тесты бегут быстрее старта. Уменьшите число шардов до 2–3 — время PR почти не вырастет, а расход CI-минут упадёт вдвое.`;
      } else {
        shardVerdict.innerHTML = `<strong>Близко к цели (сейчас ${wallMin.toFixed(1)} мин):</strong> ${!isHybrid ? 'переведите подготовку данных на гибридный API-сетап — это сразу срежет длительность тестов вдвое.' : !hasCache ? 'перейдите на готовый Docker-образ Playwright с кэшем — сэкономите ~50 секунд старта.' : 'добавьте ещё один шард или вынесите второстепенные сценарии в Nightly.'}`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [e2eCountInput, durSecInput, shardsInput, workersShardInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateShardCalc();
      });
    });
    [hybridSetupToggle, dockerCacheToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateShardCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        e2eCountInput.value = p.count;
        durSecInput.value = p.dur;
        shardsInput.value = p.shards;
        workersShardInput.value = p.workers;
        hybridSetupToggle.checked = p.hybrid;
        dockerCacheToggle.checked = p.cache;
        updateShardCalc();
      });
    });
    updateShardCalc();

    /* 4. Quiz (6 questions, answers spread: 2, 0, 1, 3, 2, 3 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Команда добавила 25 новых правил валидации ИНН, КПП и расчётного счёта в форму контрагента. Сколько новых Playwright E2E-тестов нужно добавить в блокирующий PR-гейт?',
        options: [
          '25 отдельных Playwright-тестов — по одному на каждое правило валидации.',
          '50 тестов: 25 на десктопе и 25 на мобильном вьюпорте.',
          'Ноль новых E2E (достаточно существующего smoke создания контрагента); все 25 правил проверить в чистых unit-тестах Vitest + 1–2 поведенческих тестах формы с RTL.',
          'Заменить все unit-тесты на 1 гигантский E2E-тест на 8 минут.'
        ],
        answer: 2,
        explanation: 'Перебор комбинаций валидаций в браузере медленный и не даёт новой ценности. Чистые unit-тесты Vitest проверяют 25 правил за миллисекунды.'
      },
      {
        q: '2. В чём главная выгода гибридного паттерна «API setup + UI action + API/reload assert» в Playwright?',
        options: [
          'Тест выполняется в 2–4 раза быстрее, не зависит от поломок соседних подготовительных форм и доказывает, что изменение реально дошло до базы данных.',
          'Он позволяет полностью не запускать браузер во время E2E-тестов.',
          'Он отменяет необходимость в авторизации и проверке прав на сервере.',
          'Он автоматически исправляет баги вёрстки в CSS.'
        ],
        answer: 0,
        explanation: 'API-сетап убирает десятки секунд лишних кликов и изолирует сценарий от чужих экранов, а <code>page.reload()</code> и проверка API подтверждают сквозное сохранение.'
      },
      {
        q: '3. Почему в тесте отмены заказа полезно сделать <code>await page.reload()</code> и снова проверить статус, даже если сразу после клика текст на экране уже поменялся на «Отменён»?',
        options: [
          'Чтобы искусственно увеличить время теста до 15 секунд.',
          'Чтобы убедиться, что изменение реально сохранилось на бэкенде и корректно подгружается с сервера, а не нарисовалось только в локальном стейте фронтенда.',
          'Потому что Playwright не умеет проверять текст без перезагрузки страницы.',
          'Чтобы очистить cookies пользователя.'
        ],
        answer: 1,
        explanation: 'Фронтенд может оптимистично поменять статус на экране, даже если запрос упал или не записался в БД. Перезагрузка страницы ловит эту рассинхронизацию мгновенно.'
      },
      {
        q: '4. У команды 10 быстрых E2E-тестов (по 10 секунд каждый). Инженер предлагает расшардить их на 8 CI-раннеров, где старт каждого контейнера занимает 50 секунд. Что произойдёт?',
        options: [
          'Общее время PR упадёт до 5 секунд.',
          'Расход CI-минут сократится в 8 раз.',
          'Playwright автоматически отключит все ретраи.',
          'Стендовое время почти не улучшится (около минуты за счёт старта контейнеров), а расход CI-минут вырастет в разы — для 10 коротких тестов достаточно 2 шардов.'
        ],
        answer: 3,
        explanation: 'Шардирование подчиняется закону Амдала: когда время старта раннера превышает время самих тестов, лишние шарды лишь сжигают бюджет CI.'
      },
      {
        q: '5. Как лучше распределить кросс-браузерную матрицу (Chromium, Firefox, WebKit) при 3-минутном бюджете на PR?',
        options: [
          'Гонять все 3 движка последовательно на каждом коммите в PR, даже если CI займёт 15 минут.',
          'Вообще никогда не запускать Firefox и WebKit.',
          'В блокирующем PR Smoke держать быстрый Chromium за 2–3 минуты, а полную матрицу (WebKit/Firefox и длинные сценарии) запускать в ночном Nightly-прогоне.',
          'Запускать только WebKit на каждом PR и не проверять Chromium.'
        ],
        answer: 2,
        explanation: 'Chromium в PR мгновенно ловит почти все ошибки склейки и бизнес-логики, а ночной матричный прогон страхует от специфичных багов Safari/Firefox без торможения команды.'
      },
      {
        q: '6. После миграции с ручного QA в PR накопилось 90 E2E-тестов, и CI идёт 18 минут. Какие три сценария нужно спустить из Playwright в нижние слои в первую очередь?',
        options: [
          'Оплату в чекауте, вход через SSO и создание главного заказа.',
          'Загрузку ключевого документа и скачивание чека.',
          'Критическую смену статуса рейса и проверку склейки API после перезагрузки.',
          'Матрицу из 30 проверок ролей (→ Go <code>httptest</code>), 25 вариантов невалидных полей (→ Vitest) и 15 сценариев ответа 422/500 (→ Vitest + MSW).'
        ],
        answer: 3,
        explanation: 'Валидации, коды HTTP-ошибок и комбинации прав проверяются в сотни раз быстрее и стабильнее в нижних слоях, освобождая Playwright исключительно для 8–15 CUJ.'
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
