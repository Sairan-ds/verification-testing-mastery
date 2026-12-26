window.QA_LESSONS['19-playwright-architecture-and-locators'] = {
  lead: 'У многих бэкенд-инженеров к E2E стойкая аллергия со времён Selenium: медленно, хрупкие XPath-цепочки и вечные sleep(3000). Playwright устроен принципиально иначе — он работает напрямую по протоколу браузера, создаёт изолированные контексты за миллисекунды и сам проверяет готовность элемента к действию. Разбираем механику изнутри и правила чистых локаторов без тяжёлых абстракций.',
  html: `
    <section class="lesson-section">
      <h2 id="why-playwright-won">Почему Playwright стал стандартом сквозного тестирования</h2>
      <p>Старые браузерные тесты страдали от двух архитектурных болезней. Selenium отправлял каждую команду поверх HTTP через WebDriver-прокси, тратил секунды на запуск свежего браузера и почти не знал о том, что происходит внутри страницы между командами. Cypress жил внутри самого браузера, из-за чего упирался в ограничения одной вкладки, кросс-доменных редиректов (OAuth/Keycloak) и платного параллельного запуска.</p>
      <p>Playwright держит постоянное WebSocket-соединение напрямую с движками Chromium, Firefox и WebKit. Один процесс браузера обслуживает десятки полностью изолированных профилей (<code>BrowserContext</code>) — со своими куками, <code>localStorage</code> и сессиями, но без стоимости холодного старта браузера на каждый тест. На практике это означает, что 12 сквозных тестов спокойно укладываются в 1–2 минуты на обычном CI-раннере.</p>
      <p>Однако сам инструмент не спасает от плохого кода тестов. Если кодинг-агент пишет в Playwright привычные CSS-цепочки вроде <code>.card &gt; div:nth-child(2) button</code>, расставляет <code>page.waitForTimeout(2000)</code> и логинится через форму авторизации в каждом тесте, вы получите тот же самый хрупкий Selenium, только с другим логотипом.</p>
    </section>

    <section class="lesson-section">
      <h2 id="playwright-architecture">Архитектура Playwright: контексты, протокол и Trace Viewer</h2>
      <p>Чтобы писать быстрые и предсказуемые тесты, полезно видеть, как команды проходят от тест-раннера до пикселей в браузере и обратно в артефакт трассировки. Кликните по любому элементу схемы ниже.</p>

      <div class="widget-card" id="pwArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Внутреннее устройство прогона Playwright</div>
            <div class="widget-subtitle">Кликните по узлу (или выберите клавишей Enter), чтобы увидеть его роль в скорости и отладке</div>
          </div>
          <span class="badge badge-cobalt">Runner → CDP → Trace</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Архитектура Playwright: воркеры, протокол браузера, изолированный BrowserContext, движок actionability и Trace Viewer">
              <defs>
                <marker id="qa19Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">TEST RUNNER И ИЗОЛЯЦИЯ</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ИСПОЛНЕНИЕ И ДИАГНОСТИКА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa19Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa19Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa19Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa19Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa19Arrow)" />
              </g>

              <g class="svg-node active" data-node="workers" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Test Workers</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">параллельные процессы</text>
              </g>

              <g class="svg-node" data-node="protocol" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. WebSocket / CDP</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">двусторонняя шина</text>
              </g>

              <g class="svg-node" data-node="context" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Изолированный BrowserContext (~15 мс)</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">свои cookies · storageState · multi-tab · OAuth</text>
              </g>

              <g class="svg-node" data-node="actionability" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Auto-waiting</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">6 проверок перед кликом</text>
              </g>

              <g class="svg-node" data-node="assertions" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Web-First Expect</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">ретрай до таймаута</text>
              </g>

              <g class="svg-node" data-node="trace" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Trace Viewer (trace: on-first-retry)</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">DOM-снимки · сеть · консоль · таймлайн за 30 сек</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="pwArchInspector"></div>
        </div>
      </div>

      <p>Отдельно оцените <strong>Trace Viewer</strong>. Вместо того чтобы гадать по статичному скриншоту «почему кнопка не нажалась на CI-раннере в 3 ночи», вы скачиваете один <code>trace.zip</code> и открываете его локально. Внутри — покадровая лента действий, интерактивный DOM-снимок «до / во время / после» клика, все сетевые запросы с телами ответов и ошибки консоли браузера. Диагностика падения в CI сокращается с получаса до тридцати секунд.</p>
    </section>

    <section class="lesson-section">
      <h2 id="actionability-and-web-first">Auto-waiting и web-first assertions: почему <code>isVisible()</code> врёт</h2>
      <p>Перед тем как выполнить <code>await locator.click()</code>, Playwright автоматически прогоняет шесть проверок готовности элемента (actionability). Если хоть одна не выполняется, он не падает мгновенно, а перепроверяет DOM до истечения таймаута:</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Проверка</th>
              <th>Что именно ждёт Playwright</th>
              <th>От какого бага / флейка защищает</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">Attached</td>
              <td>Элемент присутствует в DOM.</td>
              <td>Ранний клик до окончания рендера или гидратации SPA.</td>
            </tr>
            <tr>
              <td class="mono">Visible</td>
              <td>Ненулевые размеры и нет <code>visibility: hidden</code> / <code>display: none</code>.</td>
              <td>Попытка кликнуть по скрытому табу или свернутому меню.</td>
            </tr>
            <tr>
              <td class="mono">Stable</td>
              <td>Координаты элемента не меняются два кадра анимации подряд.</td>
              <td>Промах клика по кнопке, выезжающей из шторки или сдвинутой баннером.</td>
            </tr>
            <tr>
              <td class="mono">Receives Events</td>
              <td>Элемент в точке клика не перекрыт другим узлом (модалкой, спиннером, оверлеем).</td>
              <td>Настоящие CSS-баги перекрытия, невидимые в jsdom.</td>
            </tr>
            <tr>
              <td class="mono">Enabled</td>
              <td>Нет атрибута <code>disabled</code> или <code>aria-disabled="true"</code>.</td>
              <td>Клик по форме, которая ещё валидируется или ждёт ответа сервера.</td>
            </tr>
            <tr>
              <td class="mono">Strict Mode</td>
              <td>Локатор находит ровно один элемент, а не три похожих кнопки.</td>
              <td>Тихий клик не по той кнопке «Удалить» в таблице.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Главная ошибка, которую постоянно допускают и люди, и ИИ-агенты — <strong>императивные ассерты вместо web-first assertions</strong>. Вызов <code>expect(await btn.isVisible()).toBe(true)</code> снимает мгновенный срез в текущую миллисекунду и не ждёт ни одного ререндера. Запись <code>await expect(btn).toBeVisible()</code> будет аккуратно повторять проверку, пока браузер не дорисует элемент.</p>

<pre><code>// ПЛОХО: мгновенный снимок без ожидания — гарантированный флейк в CI
const text = await page.locator('.order-status').textContent();
expect(text).toBe('Оплачен');
expect(await page.getByRole('button', { name: 'Скачать чек' }).isVisible()).toBe(true);

// ХОРОШО: web-first assertions с авто-ретраем и точным локатором
await expect(page.getByTestId('order-status')).toHaveText('Оплачен');
await expect(page.getByRole('button', { name: 'Скачать чек' })).toBeVisible();</code></pre>
    </section>

    <section class="lesson-section">
      <h2 id="locator-hierarchy-and-pom">Устойчивые локаторы, <code>storageState</code> и прагматичный Page Object</h2>
      <p>В Playwright действует та же иерархия локаторов, что и в Testing Library: сначала семантика (<code>getByRole</code>, <code>getByLabel</code>, <code>getByPlaceholder</code>), затем видимый текст (<code>getByText</code>) и точечный <code>getByTestId</code> там, где роль и текст неуникальны. Для сложных таблиц и списков комбинируйте фильтрацию: <code>page.getByRole('row', { name: 'ORD-1042' }).getByRole('button', { name: 'Отменить' })</code>. Такой локатор читается как фраза на русском и не сломается при добавлении новой колонки.</p>
      <p>Вторая критическая оптимизация — <strong>авторизация один раз через <code>storageState</code></strong>. Логиниться через UI-форму перед каждым тестом — это лишние 3–5 секунд на тест и лишняя точка отказа. Выделите один setup-проект: он входит через API-ручку (или один раз через форму входа), сохраняет куки и <code>localStorage</code> в JSON-файл, а все остальные тесты стартуют уже авторизованными. Сам сценарий логина проверяется одним отдельным тестом в пустом контексте.</p>

<pre><code>// auth.setup.ts — логин через API один раз за прогон
import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/manager.json';

setup('аутентификация менеджера через API', async ({ request, page }) =&gt; {
  const res = await request.post('/api/v1/auth/login', {
    data: { email: process.env.E2E_MANAGER_EMAIL, password: process.env.E2E_MANAGER_PASS }
  });
  expect(res.ok()).toBeTruthy();

  // Если сессия в HttpOnly cookies, request и context делят хранилище через storageState
  await request.storageState({ path: authFile });
  await page.goto('/orders');
  await expect(page.getByRole('heading', { name: 'Заказы' })).toBeVisible();
});

// checkout.page.ts — тонкий Page Object без наследования и лишних слоёв
import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly promoInput: Locator;
  readonly applyPromoBtn: Locator;
  readonly payBtn: Locator;
  readonly totalBadge: Locator;

  constructor(private readonly page: Page) {
    this.promoInput = page.getByLabel('Промокод');
    this.applyPromoBtn = page.getByRole('button', { name: 'Применить' });
    this.payBtn = page.getByRole('button', { name: 'Оплатить заказ' });
    this.totalBadge = page.getByTestId('checkout-total');
  }

  async applyPromo(code: string) {
    await this.promoInput.fill(code);
    await this.applyPromoBtn.click();
  }
}</code></pre>

      <p>Обратите внимание на размер класса <code>CheckoutPage</code>: 18 строк. В нём нет <code>BasePage</code>, нет обёрток над <code>click()</code> и нет ассертов, спрятанных внутри методов. Правило простое: <strong>Page Object хранит локаторы и составные действия, а <code>expect(...)</code> остаётся в теле самого теста</strong>. Тогда при чтении теста за 5 секунд понятно, что именно он проверяет, без прыжков по четырём файлам.</p>

      <h3>Композиция фикстур и два пользователя в одном тесте</h3>
      <p>Вместо глобальных хуков <code>beforeEach</code>, которые со временем превращаются в непрозрачный клубок зависимостей, Playwright предлагает декларативные фикстуры через <code>test.extend</code>. Каждая фикстура сама создаёт ресурс до теста и гарантированно убирает его в хвосте после <code>await use(...)</code> — даже если тест упал по таймауту.</p>
      <p>На той же механике <code>BrowserContext</code> легко проверять ролевые B2B-сценарии: вы открываете в одном тесте два независимых контекста с разными <code>storageState</code> (например, логиста и перевозчика), совершаете действие в первом окне и без единого перелогина проверяете реакцию системы во втором.</p>

<pre><code>// Две роли одновременно в одном тесте без перелогина и гонок сессий
test('перевозчик сразу видит рейс, назначенный логистом', async ({ browser }) =&gt; {
  const dispatcherCtx = await browser.newContext({ storageState: 'playwright/.auth/dispatcher.json' });
  const carrierCtx = await browser.newContext({ storageState: 'playwright/.auth/carrier.json' });

  const dispatcherPage = await dispatcherCtx.newPage();
  const carrierPage = await carrierCtx.newPage();

  await dispatcherPage.goto('/trips/TR-901');
  await dispatcherPage.getByRole('button', { name: 'Назначить перевозчику' }).click();
  await expect(dispatcherPage.getByText('Ожидает подтверждения')).toBeVisible();

  await carrierPage.goto('/incoming-trips');
  await expect(carrierPage.getByRole('row', { name: 'TR-901' })).toBeVisible();

  await Promise.all([dispatcherCtx.close(), carrierCtx.close()]);
});</code></pre>

      <p>Наконец, закрепите в <code>playwright.config.ts</code> базовую гигиену на весь репозиторий: <code>fullyParallel: true</code>, <code>forbidOnly: Boolean(process.env.CI)</code> (защита от случайно забытого <code>test.only</code>), <code>trace: 'on-first-retry'</code> и <code>screenshot: 'only-on-failure'</code>. Эти четыре строки экономят часы разбора каждую неделю.</p>
    </section>

    <section class="lesson-section">
      <h2 id="playwright-antipatterns">Пять антипаттернов Playwright, которые ИИ генерирует по умолчанию</h2>
      <p>Если дать агенту промпт «напиши Playwright-тест для страницы заказов» без явных правил репозитория, в diff почти наверняка окажется один из этих пяти антипаттернов. Раскройте каждый пункт.</p>

      <div class="accordion-list" id="pwAntiAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>1. Хрупкие CSS/XPath-цепочки и <code>.first()</code> вслепую</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Когда локатор <code>getByRole('button', { name: 'Удалить' })</code> падает из-за strict mode (на странице три такие кнопки), агент часто дописывает <code>.first()</code>. Тест перестаёт падать, но начинает молча удалять первую попавшуюся строку чужого заказа. Вместо <code>.first()</code> сужайте область поиска до конкретной строки или карточки: <code>row.getByRole('button', { name: 'Удалить' })</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>2. Ручные задержки <code>page.waitForTimeout(3000)</code></span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Любой <code>waitForTimeout</code> одновременно замедляет быстрый прогон (ждёт лишние секунды, когда экран уже готов) и роняет медленный прогон в CI (3 секунд не хватило на холодном раннере). Запрещайте его ESLint-правилом <code>playwright/no-wait-for-timeout</code> и ждите конкретное событие: ответ сети <code>waitForResponse</code> или состояние локатора <code>expect(locator).toBeVisible()</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>3. Условная логика <code>if (await banner.isVisible())</code> внутри теста</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Ветвление <code>if</code> в автотесте означает, что вы не контролируете начальное состояние стенда. Если баннер куки или онбординг появляется «иногда», тест начинает проходить двумя разными путями и может пропустить баг. Зафиксируйте начальное состояние через <code>storageState</code>, фича-флаг или cookie до открытия страницы.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>4. Авторизация через форму логина в <code>beforeEach</code> каждого файла</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Если 30 тестов каждый раз открывают страницу логина, вводят пароль и ждут редиректа из Keycloak, вы сжигаете 2 минуты CI впустую и при малейшей задержке IdP теряете весь сьют. Вынесите вход в <code>setup</code>-проект с <code>storageState</code>, а форму логина тестируйте ровно одним выделенным файлом.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>5. Трёхэтажный Page Object с <code>BasePage</code> и скрытыми ассертами</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Попытка построить «фреймворк поверх Playwright» с обёртками <code>safeClick()</code>, <code>verifyPageLoaded()</code> и иерархией из четырёх базовых классов прячет стек-трейсы, мешает читать тест и превращает обновление одного экрана в археологию. Лучше использовать встроенные фикстуры <code>test.extend</code> и плоские классы страниц на 15–30 строк.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="e2e-runtime-lab">Лаборатория: профилировщик скорости и хрупкости Playwright</h2>
      <p>Выберите стиль написания E2E-набора или измените параметры ниже. Симулятор посчитает реальное время прогона, долю тестов, которые сломаются при рефакторинге вёрстки, и среднее время на разбор одного падения в CI.</p>

      <div class="widget-card" id="pwProfWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор здоровья Playwright-сьюта</div>
            <div class="widget-subtitle">Влияние воркеров, <code>storageState</code>, <code>waitForTimeout</code> и качества локаторов на время и хрупкость</div>
          </div>
          <span class="badge badge-accent">Playwright Profiler</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="pwPresets">
            <button type="button" class="preset-btn active" data-preset="selenium-style">Стиль Selenium (sleep + XPath)</button>
            <button type="button" class="preset-btn" data-preset="ai-generated">Сгенерировано ИИ без правил</button>
            <button type="button" class="preset-btn" data-preset="pragmatic-pw">Прагматичный Playwright</button>
            <button type="button" class="preset-btn" data-preset="staff-grade">Эталонный Smoke (Staff+)</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Количество E2E-сценариев в прогоне</span>
                <span class="calc-field-val" id="specsVal">60 тестов</span>
              </span>
              <input type="range" id="specsInput" min="5" max="80" step="5" value="60" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Параллельных воркеров на раннере</span>
                <span class="calc-field-val" id="workersVal">1 воркер</span>
              </span>
              <input type="range" id="workersInput" min="1" max="8" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Суммарный <code>waitForTimeout</code> на тест (сек)</span>
                <span class="calc-field-val" id="sleepSecVal">8 сек</span>
              </span>
              <input type="range" id="sleepSecInput" min="0" max="10" step="1" value="8" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Доля CSS / XPath-цепочек вместо ролей и testid</span>
                <span class="calc-field-val" id="cssPctVal">90%</span>
              </span>
              <input type="range" id="cssPctInput" min="0" max="100" step="10" value="90" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="storageAuthToggle" />
              <span>Авторизация 1 раз через API <code>storageState</code></span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="traceRetryToggle" />
              <span>Включён <code>trace: 'on-first-retry'</code></span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Время прогона в CI</div>
              <div class="metric-value" id="pwWallVal">24.3 мин</div>
              <div class="metric-hint" id="pwWallHint">Блокирует очередь мержа</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Хрупкость при правке UI</div>
              <div class="metric-value" id="pwFragileVal">82%</div>
              <div class="metric-hint" id="pwFragileHint">Селекторы сыплются на каждом PR</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Разбор 1 падения в CI</div>
              <div class="metric-value" id="pwDebugVal">22 мин</div>
              <div class="metric-hint" id="pwDebugHint">Без Trace Viewer — гадание по логам</div>
            </div>
          </div>

          <div class="bar-rows" id="pwSignalBars"></div>
          <div class="calc-verdict" id="pwVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте понимание внутренней механики Playwright, локаторов и практик поддержки E2E-кода.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: аудит локаторов и первый Trace Viewer</div>
        <p>Запустите один существующий E2E-тест с флагом <code>--trace on</code> и откройте архив через <code>npx playwright show-trace</code>. Найдите в проекте все вхождения <code>waitForTimeout</code>, <code>.first()</code> и <code>isVisible()</code> внутри <code>expect</code>. Перепишите один из тестов на <code>getByRole</code> + web-first <code>await expect(locator).toBeVisible()</code> и посмотрите в Trace Viewer, насколько чище стала временная шкала действий.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Playwright Official Documentation — «Best Practices» &amp; «Locators»</strong> — иерархия локаторов, strict mode, web-first assertions и изоляция тестов.</li>
        <li><strong>Playwright Official Documentation — «Actionability» &amp; «Trace Viewer»</strong> — точный список проверок перед кликом и отладка падений CI по трассировке.</li>
        <li><strong>Playwright Official Documentation — «Authentication» &amp; «Test Fixtures»</strong> — повторное использование <code>storageState</code> и композиция фикстур через <code>test.extend</code>.</li>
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

    /* 1. Interactive Playwright Architecture Diagram */
    const pwNodes = {
      workers: {
        title: '1. Test Workers (изолированные процессы ОС)',
        badge: 'Параллелизм из коробки',
        desc: 'Playwright запускает независимые воркеры — по одному процессу на ядро или заданный лимит. Падение или зависание одного теста не ломает соседние воркеры.',
        leftLabel: 'Настройка в CI',
        leftVal: 'Держите 2–4 воркера на раннер (по числу vCPU), чтобы браузеры не душили друг друга в борьбе за процессор.',
        rightLabel: 'Скрытая ловушка',
        rightVal: 'Если тесты используют один общий тестовый аккаунт, параллельные воркеры мгновенно начнут ломать данные друг друга.'
      },
      protocol: {
        title: '2. Постоянное соединение по протоколу браузера (CDP / WebSocket)',
        badge: 'Без HTTP-посредника',
        desc: 'Команды уходят по двустороннему WebSocket напрямую в движок браузера. Playwright получает события сети, консоли и мутаций DOM в реальном времени без лишнего опроса.',
        leftLabel: 'Что даёт на практике',
        leftVal: 'Перехват и ожидание любых HTTP-запросов, эмуляция геолокации, оффлайна, прав и смены часового пояса.',
        rightLabel: 'Отличие от Cypress',
        rightVal: 'Свободно работает с несколькими вкладками, iframe платёжных шлюзов и кросс-доменным входом OAuth/Keycloak.'
      },
      context: {
        title: '3. Изолированный BrowserContext',
        badge: '~15 мс на чистый профиль',
        desc: 'Вместо запуска нового браузера Playwright создаёт инкогнито-контекст внутри уже запущенного процесса. Каждый тест получает стерильные cookies, localStorage и кэш.',
        leftLabel: 'Суперсила в B2B',
        leftVal: 'В одном тесте можно открыть два контекста одновременно: менеджер назначает рейс в первом, водитель сразу видит его во втором.',
        rightLabel: 'Ускорение авторизации',
        rightVal: 'Готовый файл storageState загружается в контекст за миллисекунды — логиниться через форму каждый раз не нужно.'
      },
      actionability: {
        title: '4. Встроенный движок Auto-waiting (Actionability)',
        badge: '6 проверок до клика',
        desc: 'Перед кликом или вводом текста Playwright убеждается, что элемент в DOM, видим, не двигается, не перекрыт другим слоем и не заблокирован.',
        leftLabel: 'Почему это убирает sleep',
        leftVal: 'Вам не нужно гадать, сколько миллисекунд длится анимация модалки или рендер таблицы — команда дождётся стабильности сама.',
        rightLabel: 'Не ломайте механизм',
        rightVal: 'Флаг { force: true } отключает проверки перекрытия и видимости — используйте его только в крайнем случае, иначе пропустите реальный баг вёрстки.'
      },
      assertions: {
        title: '5. Web-First Assertions (expect с авто-ретраем)',
        badge: 'Детерминированные проверки',
        desc: 'Проверки вроде await expect(locator).toHaveText(...) и await expect(page).toHaveURL(...) сами перепроверяют состояние браузера до таймаута.',
        leftLabel: 'Главное правило',
        leftVal: 'Всегда передавайте в expect сам locator или page, а не уже вычисленную строку или boolean.',
        rightLabel: 'Диагностика сбоя',
        rightVal: 'При падении Playwright показывает ожидаемое значение, фактическое значение на последнем кадре и точный локатор.'
      },
      trace: {
        title: '6. Trace Viewer (полная телеметрия падения)',
        badge: 'Отладка CI за 30 сек',
        desc: 'Опция trace: on-first-retry в конфиге не замедляет зелёные тесты, но при любом падении записывает полный архив: DOM-снимки каждого шага, сеть, консоль и исходный код теста.',
        leftLabel: 'Почему on-first-retry',
        leftVal: 'В зелёном прогоне накладные расходы равны нулю, а любой сбой или флейк в CI автоматически оставляет готовое доказательство.',
        rightLabel: 'Дополнительный плюс',
        rightVal: 'Снимки DOM в Trace Viewer интерактивны — можно открыть DevTools прямо на упавшем кадре из CI.'
      }
    };

    const inspectorEl = rootEl.querySelector('#pwArchInspector');
    const svgNodes = rootEl.querySelectorAll('#pwArchWidget .svg-node');

    function selectPwNode(key) {
      const d = pwNodes[key] || pwNodes.workers;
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
      n.addEventListener('click', () => selectPwNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPwNode(n.dataset.node);
        }
      });
    });
    selectPwNode('workers');

    /* 2. Accordion */
    rootEl.querySelectorAll('#pwAntiAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 3. Playwright Profiler Calculator */
    const presets = {
      'selenium-style': { specs: 60, workers: 1, sleepSec: 8, cssPct: 90, storage: false, trace: false },
      'ai-generated': { specs: 40, workers: 2, sleepSec: 5, cssPct: 70, storage: false, trace: false },
      'pragmatic-pw': { specs: 15, workers: 4, sleepSec: 0, cssPct: 10, storage: true, trace: true },
      'staff-grade': { specs: 10, workers: 4, sleepSec: 0, cssPct: 0, storage: true, trace: true }
    };

    const specsInput = rootEl.querySelector('#specsInput');
    const workersInput = rootEl.querySelector('#workersInput');
    const sleepSecInput = rootEl.querySelector('#sleepSecInput');
    const cssPctInput = rootEl.querySelector('#cssPctInput');
    const storageAuthToggle = rootEl.querySelector('#storageAuthToggle');
    const traceRetryToggle = rootEl.querySelector('#traceRetryToggle');

    const specsVal = rootEl.querySelector('#specsVal');
    const workersVal = rootEl.querySelector('#workersVal');
    const sleepSecVal = rootEl.querySelector('#sleepSecVal');
    const cssPctVal = rootEl.querySelector('#cssPctVal');

    const pwWallVal = rootEl.querySelector('#pwWallVal');
    const pwWallHint = rootEl.querySelector('#pwWallHint');
    const pwFragileVal = rootEl.querySelector('#pwFragileVal');
    const pwFragileHint = rootEl.querySelector('#pwFragileHint');
    const pwDebugVal = rootEl.querySelector('#pwDebugVal');
    const pwDebugHint = rootEl.querySelector('#pwDebugHint');
    const pwSignalBars = rootEl.querySelector('#pwSignalBars');
    const pwVerdict = rootEl.querySelector('#pwVerdict');
    const presetBtns = rootEl.querySelectorAll('#pwPresets .preset-btn');

    function updatePwProf() {
      const specs = Number(specsInput.value);
      const workers = Number(workersInput.value);
      const sleepSec = Number(sleepSecInput.value);
      const cssPct = Number(cssPctInput.value);
      const storage = storageAuthToggle.checked;
      const hasTrace = traceRetryToggle.checked;

      specsVal.textContent = `${specs} ${pluralRu(specs, ['тест', 'теста', 'тестов'])}`;
      workersVal.textContent = `${workers} ${pluralRu(workers, ['воркер', 'воркера', 'воркеров'])}`;
      sleepSecVal.textContent = `${sleepSec} сек`;
      cssPctVal.textContent = `${cssPct}%`;

      const authPerTestSec = storage ? 0.3 : 4.5;
      const baseTestSec = 10 + authPerTestSec + sleepSec;
      const effectiveParallel = Math.min(workers, 1 + (workers - 1) * 0.85);
      const bootSec = 18 + (storage ? 5 : 0);
      const wallMin = Math.max(0.4, (bootSec + (specs * baseTestSec) / effectiveParallel) / 60);

      const fragility = clamp(Math.round(cssPct * 0.78 + sleepSec * 2.1 + (storage ? 0 : 6)), 4, 96);
      const stability = 100 - fragility;
      const debugMin = hasTrace ? (cssPct >= 50 ? 4 : 2) : Math.round(14 + cssPct * 0.08 + sleepSec * 0.7);
      const speedScore = clamp(Math.round(100 - Math.max(0, wallMin - 2.5) * 6.5), 6, 98);
      const debugScore = clamp(Math.round(100 - debugMin * 3.8), 10, 96);

      pwWallVal.textContent = `${wallMin.toFixed(1)} мин`;
      pwWallHint.textContent =
        wallMin <= 3.5
          ? 'Отлично: укладывается в быстрый PR-гейт'
          : wallMin <= 7
          ? 'Терпимо, но замедляет обратную связь'
          : 'Слишком долго: PR будут ждать в очереди';

      pwFragileVal.textContent = `${fragility}%`;
      pwFragileHint.textContent =
        fragility <= 20
          ? 'Устойчивые семантические локаторы'
          : fragility <= 50
          ? 'Средний риск ложных падений при рефакторинге'
          : 'Высокая хрупкость при любых правках вёрстки';

      pwDebugVal.textContent = `${debugMin} ${pluralRu(debugMin, ['минута', 'минуты', 'минут'])}`;
      pwDebugHint.textContent = hasTrace
        ? 'Trace Viewer показывает DOM, сеть и консоль сразу'
        : 'Без трассировки придётся воспроизводить локально';

      const rows = [
        { label: 'Скорость прогона', val: speedScore, note: `${wallMin.toFixed(1)} мин` },
        { label: 'Устойчивость локаторов', val: stability, note: `${stability}/100` },
        { label: 'Удобство отладки в CI', val: debugScore, note: `${debugMin} мин/сбой` }
      ];

      pwSignalBars.innerHTML = rows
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

      if (sleepSec >= 3) {
        pwVerdict.innerHTML = `<strong>Уберите ручные задержки:</strong> ${sleepSec} сек <code>waitForTimeout</code> в каждом тесте сжигают время и плодят флейки. Переведите ожидания на <code>expect(locator)</code> и <code>waitForResponse</code>.`;
      } else if (cssPct >= 50) {
        pwVerdict.innerHTML = `<strong>Хрупкие селекторы:</strong> при ${cssPct}% CSS/XPath-цепочек каждый редизайн будет ронять сьют (хрупкость ${fragility}%). Перепишите локаторы на <code>getByRole</code>, <code>getByLabel</code> и точечный <code>getByTestId</code>.`;
      } else if (wallMin <= 3.5 && fragility <= 20 && hasTrace) {
        pwVerdict.innerHTML = `<strong>Эталонный контур Playwright:</strong> прогон занимает ${wallMin.toFixed(1)} мин на ${workers} ${pluralRu(workers, ['воркере', 'воркерах', 'воркерах'])}, локаторы переживают рефакторинг, а <code>trace: 'on-first-retry'</code> сокращает отладку сбоев до ${debugMin} ${pluralRu(debugMin, ['минуты', 'минут', 'минут'])}.`;
      } else {
        pwVerdict.innerHTML = `<strong>Хорошая база с понятным улучшением:</strong> ${!storage ? 'вынесите вход в <code>storageState</code> — это уберёт повторный UI-логин из каждого теста.' : !hasTrace ? 'включите <code>trace: \'on-first-retry\'</code>, чтобы не гадать над падениями CI.' : 'сократите число тяжёлых E2E в PR или поднимите число воркеров.'}`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [specsInput, workersInput, sleepSecInput, cssPctInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updatePwProf();
      });
    });
    [storageAuthToggle, traceRetryToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updatePwProf();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        specsInput.value = p.specs;
        workersInput.value = p.workers;
        sleepSecInput.value = p.sleepSec;
        cssPctInput.value = p.cssPct;
        storageAuthToggle.checked = p.storage;
        traceRetryToggle.checked = p.trace;
        updatePwProf();
      });
    });
    updatePwProf();

    /* 4. Quiz (6 questions, answers spread: 0, 2, 3, 1, 0, 2 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Почему запись <code>expect(await page.getByText("Готово").isVisible()).toBe(true)</code> считается антипаттерном в Playwright?',
        options: [
          'Метод <code>isVisible()</code> делает мгновенную проверку без ожидания и сразу падает, если текст рендерится через 50 мс; вместо него нужно <code>await expect(locator).toBeVisible()</code>.',
          'Метод <code>isVisible()</code> работает только в Firefox и сломан в Chromium.',
          'Playwright не поддерживает <code>async/await</code> внутри <code>expect</code>.',
          'Эта запись отключает сборку артефактов в Trace Viewer.'
        ],
        answer: 0,
        explanation: 'Web-first assertions автоматически перепроверяют состояние DOM до таймаута, а императивный вызов <code>isVisible()</code> возвращает сиюминутный boolean и провоцирует флейки.'
      },
      {
        q: '2. В таблице заказов пять строк, в каждой есть кнопка «Отменить». Playwright упал в strict mode с ошибкой «resolved to 5 elements». Какое исправление правильное?',
        options: [
          'Отключить strict mode глобально в <code>playwright.config.ts</code>.',
          'Добавить <code>.first()</code> в конец локатора кнопки.',
          'Ограничить поиск конкретной строкой заказа: <code>page.getByRole("row", { name: orderCode }).getByRole("button", { name: "Отменить" })</code>.',
          'Заменить локатор на XPath <code>//table/tbody/tr[1]/td[5]/button</code>.'
        ],
        answer: 2,
        explanation: 'Цепочка локаторов от конкретной строки гарантирует, что тест нажмёт кнопку именно нужного заказа и не сломается от сортировки или новой колонки.'
      },
      {
        q: '3. Зачем в Playwright использовать <code>storageState</code> в отдельном setup-проекте?',
        options: [
          'Чтобы хранить базу данных PostgreSQL внутри браузера.',
          'Чтобы отключить проверку прав доступа на бэкенде во время тестов.',
          'Чтобы кэшировать CSS-стили между прогонами.',
          'Чтобы один раз пройти аутентификацию через API и мгновенно подставлять готовую сессию во все тесты, оставив UI-проверку логина только в одном выделенном сценарии.'
        ],
        answer: 3,
        explanation: 'Повторный UI-логин перед каждым тестом тратит минуты CI и добавляет лишнюю хрупкость. Готовый <code>storageState</code> поднимает авторизованный <code>BrowserContext</code> за миллисекунды.'
      },
      {
        q: '4. Кнопка «Оплатить» в тесте падает с ошибкой «intercepted by another element» — её перекрыл прозрачный оверлей модалки. Разработчик предлагает добавить <code>click({ force: true })</code>. Чем это опасно?',
        options: [
          'Опция <code>force: true</code> замедляет тест в десять раз.',
          'Она обходит проверки видимости и перекрытия: тест станет зелёным, а живой пользователь в браузере всё равно не сможет нажать на кнопку.',
          'Опция удаляет элемент из DOM сразу после клика.',
          'Она работает только на мобильных вьюпортах.'
        ],
        answer: 1,
        explanation: 'Проверка Receives Events в auto-waiting ловит реальные баги CSS-наложений. Маскируя её через <code>force: true</code>, вы прячете продакшен-дефект.'
      },
      {
        q: '5. Какая настройка трассировки оптимальна для CI, чтобы зелёные прогоны не тормозили, а каждый сбой разбирался за секунды?',
        options: [
          '<code>trace: "on-first-retry"</code> в сочетании с <code>retries: 1</code> (или <code>retain-on-failure</code>) — архив пишется только при сбое.',
          '<code>trace: "off"</code> и запись полного HD-видео всех зелёных тестов.',
          'Запуск браузера в headed-режиме с ручным просмотром экрана на CI-сервере.',
          'Добавление <code>console.log(document.body.innerHTML)</code> после каждого клика.'
        ],
        answer: 0,
        explanation: 'Режим <code>on-first-retry</code> или <code>retain-on-failure</code> не тратит ресурсы на успешные тесты, но даёт полную интерактивную трассировку DOM, сети и консоли при любом сбое.'
      },
      {
        q: '6. Какую ответственность лучше оставить в классе Page Object, чтобы тесты оставались читаемыми?',
        options: [
          'Построить трёхуровневую иерархию наследования и спрятать все <code>expect()</code> внутри методов страницы.',
          'Хранить в Page Object прямые SQL-запросы к базе и логику CI-шардирования.',
          'Держать там локаторы и короткие методы составных действий (например, <code>applyPromo(code)</code>), а все <code>expect()</code> оставлять явно в теле теста.',
          'Сгенерировать отдельный Page Object на каждый HTML-тег на странице.'
        ],
        answer: 2,
        explanation: 'Тонкий Page Object убирает дублирование локаторов, а явные ассерты в теле теста делают сценарий самодокументируемым с первого взгляда.'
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
