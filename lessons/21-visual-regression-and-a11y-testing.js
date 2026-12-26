window.QA_LESSONS['21-visual-regression-and-a11y-testing'] = {
  lead: 'Все функциональные тесты зелёные, а в продакшене кнопка «Купить» на iPhone уехала за край экрана, заголовок в тёмной теме слился с фоном, а модалка не закрывается по клавише Escape. ИИ-агенты часто ломают CSS и доступность попутно с безобидной правкой логики. Разбираем точечные скриншот-диффы в Docker, проверку адаптива и автоматический аудит через @axe-core/playwright.',
  html: `
    <section class="lesson-section">
      <h2 id="functional-green-broken-ui">Функционально зелёный, визуально сломанный: слепая зона автотестов</h2>
      <p>Функциональный Playwright-тест проверяет, что кнопка существует и нажимается. Он не спросит, обрезалось ли слово «Подтвердить оплату» до «Подтверд…» на ширине 375 пикселей, слился ли светло-серый текст с тёмной карточкой в dark mode и появился ли горизонтальный скролл на странице чекаута. При работе с кодинг-агентами этот класс дефектов встречается особенно часто: агент меняет контейнер под новый бейдж, и соседний блок молча уезжает за пределы сетки.</p>
      <p>Та же проблема касается доступности (a11y). Контраст текста ниже порога WCAG AA, поле ввода без связанной подписи, иконка-кнопка без <code>aria-label</code> и ловушка клавиатурного фокуса в диалоге невидимы при клике мышкой, но ломают работу и для пользователей скринридеров, и для B2B-логистов, которые весь день работают в таблицах с клавиатуры.</p>
      <p>Две компактные техники — <strong>точечная визуальная регрессия в фиксированном Docker-образе</strong> и <strong>автосканирование <code>@axe-core/playwright</code></strong> — закрывают большую часть этих провалов за 20–40 секунд в CI без ручного прокликивания всех разрешений экрана.</p>
    </section>

    <section class="lesson-section">
      <h2 id="visual-a11y-pipeline">Конвейер визуальной и a11y-проверки без шума</h2>
      <p>Наивная попытка снять скриншоты «всех 60 страниц на ноутбуке разработчика» проваливается на второй день: шрифты macOS рендерятся иначе, чем в Linux CI, дата в шапке меняется каждую минуту, а мигающий курсор даёт ложный дифф в каждом PR. Чтобы визуальные тесты помогали, а не раздражали, конвейер строится из шести строго выверенных шагов. Кликните по каждому узлу схемы.</p>

      <div class="widget-card" id="visualPipeWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектура стабильной визуальной и a11y-проверки</div>
            <div class="widget-subtitle">Кликните по этапу (или нажмите Enter), чтобы увидеть технические требования и защиту от ложных диффов</div>
          </div>
          <span class="badge badge-cobalt">Docker → Mask → Axe</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Шесть шагов визуальной регрессии и проверки доступности в Docker с Playwright и axe-core">
              <defs>
                <marker id="qa21Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДЕТЕРМИНИРОВАННЫЙ РЕНДЕР (LINUX)</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДИФФ, ДОСТУПНОСТЬ И КЛАВИАТУРА</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa21Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa21Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa21Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa21Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa21Arrow)" />
              </g>

              <g class="svg-node active" data-node="docker" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Linux Docker</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">единый рендер шрифтов</text>
              </g>

              <g class="svg-node" data-node="matrix" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Матрица экранов</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">375px / 1440px · Dark</text>
              </g>

              <g class="svg-node" data-node="stabilize" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Стабилизация: шрифты, маски, animations: disabled</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">document.fonts.ready · mask динамических узлов</text>
              </g>

              <g class="svg-node" data-node="diff" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Пиксельный дифф</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">maxDiffPixelRatio</text>
              </g>

              <g class="svg-node" data-node="axe" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. axe-core WCAG</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">контраст · ARIA · labels</text>
              </g>

              <g class="svg-node" data-node="keyboard" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Проба клавиатуры (Tab / Enter / Escape)</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">focus ring · focus trap в модалках · без мыши</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="visualPipeInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="playwright-screenshots-docker"><code>toHaveScreenshot()</code> без ложных падений: Docker, маски и пороги</h2>
      <p>Главная причина, почему команды бросают скриншот-тесты — генерация эталонов (baselines) на macOS при прогоне CI на Linux. macOS использует сглаживание шрифтов CoreText и Retina-масштабирование, а Linux — FreeType и другие системные шрифты. Один и тот же заголовок отличается на 1–2 пикселя по высоте и сдвигает всю страницу ниже, давая красный дифф на 100% экрана.</p>
      <p>Решается радикально просто: <strong>и обновление эталонов, и проверка в CI выполняются в одном и том же фиксированном Docker-образе</strong> <code>mcr.microsoft.com/playwright:v1.52.0-noble</code> (с точным тегом версии, никогда не <code>latest</code>). Одна короткая команда в <code>package.json</code> позволяет локально перегенерировать эталоны за 15 секунд ровно в том же окружении, что стоит в CI.</p>

<pre><code>// visual-checkout.spec.ts — стабильный скриншот ключевого экрана
import { test, expect } from '@playwright/test';

test('чекаут не ломает вёрстку на десктопе и мобильном', async ({ page }) =&gt; {
  await page.clock.install({ time: new Date('2026-04-15T12:00:00Z') });
  await page.goto('/checkout/demo-order');

  // Ждём загрузки веб-шрифтов, иначе снимок поймает fallback-шрифт
  await page.evaluate(() =&gt; document.fonts.ready);

  await expect(page).toHaveScreenshot('checkout-desktop.png', {
    fullPage: false,
    animations: 'disabled',
    caret: 'hide',
    maxDiffPixelRatio: 0.002,
    mask: [
      page.getByTestId('live-delivery-eta'),
      page.getByTestId('promo-carousel-banner')
    ]
  });
});</code></pre>

      <p>Обратите внимание на четыре защитных настройки в этом фрагменте: замороженное время через <code>page.clock</code>, явное ожидание <code>document.fonts.ready</code>, опции <code>animations: 'disabled'</code> и <code>caret: 'hide'</code>, а также <code>mask</code> для динамических блоков (таймеры доставки, живые графики, карусели). Небольшой допуск <code>maxDiffPixelRatio: 0.002</code> (0.2% пикселей) гасит субпиксельный антиалиасинг, но мгновенно ловит съехавшую кнопку или пропавший бейдж.</p>

<pre><code># Обновление визуальных эталонов локально в том же Linux-образе, что и в CI
docker run --rm --ipc=host -v "$PWD:/work" -w /work \
  mcr.microsoft.com/playwright:v1.52.0-noble \
  npx playwright test --grep @visual --update-snapshots</code></pre>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Типичный дефект после правки CSS/UI</th>
              <th>Ловит <code>toHaveScreenshot</code>?</th>
              <th>Ловит геометрия / <code>axe-core</code>?</th>
              <th>Лучший инструмент</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Горизонтальный скролл таблицы на 375px</td>
              <td>Да (на мобильном вьюпорте)</td>
              <td>Да, за 100 мс без PNG</td>
              <td>Геометрический инвариант <code>scrollWidth</code></td>
            </tr>
            <tr>
              <td>Сломанный контраст текста в тёмной теме</td>
              <td>Частично (нужен взгляд)</td>
              <td>Да, с точным числом WCAG</td>
              <td><code>@axe-core/playwright</code></td>
            </tr>
            <tr>
              <td>Наложение иконок, разъехавшаяся сетка карточек</td>
              <td>Да, мгновенно и наглядно</td>
              <td>Нет</td>
              <td>Точечный Docker-скриншот</td>
            </tr>
            <tr>
              <td>Модалка не закрывается по Escape / теряет фокус</td>
              <td>Нет</td>
              <td>Да, скриптом клавиатуры</td>
              <td>Клавиатурная проба Playwright</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-note">
        <div class="callout-title">Сколько экранов ставить на визуальную регрессию</div>
        <p>Не снимайте каждую страницу приложения. Держите 8–15 ключевых состояний: главный экран/таблица, чекаут/ключевая форма, модалка с ошибкой, карточка товара или рейса, шапка с меню. Остальные компоненты дизайн-системы лучше снимать изолированно в Storybook или Vitest Browser Mode.</p>
      </div>

      <p>Ещё одно правило командной гигиены касается ревью обновлённых эталонов. Никогда не смешивайте в одном коммите рефакторинг логики и массовое обновление PNG через <code>--update-snapshots</code>. Если дизайн действительно изменился, выделяйте правку эталонов в отдельный коммит с визуальным сравнением в PR-интерфейсе GitHub или GitLab — иначе случайный сдвиг отступа на 12 пикселей легко утвердить вместе с новой фичей.</p>
    </section>

    <section class="lesson-section">
      <h2 id="responsive-and-dark-mode">Проверка брейкпоинтов (375px / 1440px) и тёмной темы</h2>
      <p>Часть визуальных багов даже не требует хранения PNG-эталонов в Git — их можно проверить детерминированными геометрическими инвариантами прямо в Playwright. Самый частый мобильный дефект после ИИ-вёрстки — <strong>горизонтальное переполнение</strong> (таблица или длинный номер заказа распирает экран на 375px, и страница начинает качаться влево-вправо). В тёмной теме агенты регулярно оставляют жёстко прописанный светлый фон у нового бейджа или дропдауна вместо CSS-переменной, и текст превращается в нечитаемое пятно.</p>

<pre><code>// Проверка адаптива, отсутствия горизонтального скролла и тёмной темы
const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'desktop', width: 1440, height: 900 }
] as const;

for (const vp of viewports) {
  test('нет горизонтального переполнения и обрезки CTA (' + vp.name + ', dark)', async ({ browser }) =&gt; {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: 'dark',
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto('/checkout/demo-order');
    await page.evaluate(() =&gt; document.fonts.ready);

    // 1. Страница не вылезает за ширину вьюпорта
    const overflow = await page.evaluate(
      () =&gt; document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // 2. Главная кнопка полностью помещается внутри видимой области по горизонтали
    const ctaBox = await page.getByRole('button', { name: 'Оплатить заказ' }).boundingBox();
    expect(ctaBox).not.toBeNull();
    expect(ctaBox!.x).toBeGreaterThanOrEqual(0);
    expect(ctaBox!.x + ctaBox!.width).toBeLessThanOrEqual(vp.width);

    await context.close();
  });
}</code></pre>

      <p>Такой геометрический тест работает на любой ОС (даже без Docker-эталонов), занимает меньше секунды и ловит реальную поломку мобильного адаптива или уехавшей кнопки без единого мегабайта PNG в репозитории.</p>
    </section>

    <section class="lesson-section">
      <h2 id="axe-core-and-keyboard">Автотесты доступности (<code>@axe-core/playwright</code>) и границы автоматизации</h2>
      <p>Пакет <code>@axe-core/playwright</code> запускает движок Deque axe-core прямо внутри уже открытой страницы Playwright. Он проверяет десятки правил стандарта WCAG 2.1 A/AA: контрастность текста на реальном вычисленном фоне (включая тёмную тему), наличие подписей у всех полей, корректность иерархии заголовков, отсутствие дублирующихся <code>id</code>, валидные ARIA-атрибуты и доступные имена кнопок-иконок.</p>

<pre><code>// Проверка WCAG 2.1 AA + клавиатурная ловушка модального окна
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('страница заказа проходит WCAG AA и управляется с клавиатуры', async ({ page }) =&gt; {
  await page.goto('/orders/demo-42');

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-third-party-map]') // исключаем внешний виджет карты, если он вне контроля
    .analyze();

  const blockers = results.violations.filter(
    (v) =&gt; v.impact === 'critical' || v.impact === 'serious'
  );
  expect(blockers, JSON.stringify(blockers, null, 2)).toEqual([]);

  // Проверка открытия и закрытия модалки строго с клавиатуры
  await page.getByRole('button', { name: 'Отменить заказ' }).focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});</code></pre>

      <p>Инженеру полезно знать честные границы автоматизации a11y, чтобы не обманывать себя цифрой «0 ошибок в axe». По данным Deque, автоматические правила покрывают около 57% встречающихся на практике нарушений по объёму (примерно треть критериев WCAG), а остальное требует сценарной проверки клавиатурой и беглого взгляда человека. Переключите вкладки ниже, чтобы видеть точное разделение.</p>

      <div class="widget-card" id="a11yScopeTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Что ловит <code>axe-core</code>, что ловит скрипт клавиатуры, а что — только человек</div>
            <div class="widget-subtitle">Реальные границы автоматизации доступности без ложных ожиданий</div>
          </div>
          <span class="badge badge-violet">WCAG Coverage</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="axe">Автомат: axe-core</button>
            <button type="button" class="tab-btn" data-tab="kbd">Скрипт клавиатуры (Playwright)</button>
            <button type="button" class="tab-btn" data-tab="human">5-минутная проверка глазами</button>
          </div>

          <div class="tab-panel active" data-panel="axe">
            <p><strong>Ловит мгновенно и без ложных срабатываний:</strong> низкий контраст текста (меньше 4.5:1) в светлой и тёмной теме, поля формы без <code>&lt;label&gt;</code>, кнопки с иконками без <code>aria-label</code>, невалидные роли ARIA, картинки без <code>alt</code>, пропущенный язык документа и дублирующиеся <code>id</code>.</p>
            <p><strong>Рекомендация для CI:</strong> блокируйте PR на уровнях <code>critical</code> и <code>serious</code>, а <code>moderate/minor</code> выводите предупреждением, пока команда разгребает legacy.</p>
          </div>

          <div class="tab-panel" data-panel="kbd">
            <p><strong>Ловит то, что статический DOM не видит:</strong> уходит ли фокус внутрь открытого диалога (focus trap), возвращается ли фокус на кнопку-триггер после <code>Escape</code>, можно ли дойти клавишей <code>Tab</code> до главной кнопки оплаты и не перехватывают ли горячие клавиши обычный ввод текста.</p>
            <p><strong>Цена:</strong> 10–15 строк прямо внутри существующего smoke-теста.</p>
          </div>

          <div class="tab-panel" data-panel="human">
            <p><strong>Не автоматизируется надёжно:</strong> осмысленность текста <code>alt</code> и сообщений об ошибках («Некорректный ввод» вместо «ИНН должен содержать 10 цифр»), логичный порядок чтения на сложном экране, отсутствие передачи смысла исключительно цветом (красный/зелёный статус без подписи или иконки).</p>
            <p><strong>Цена:</strong> 2 минуты во время личной приёмки фичи перед мержем.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="visual-noise-lab">Лаборатория: калькулятор бюджета визуальной регрессии и шума</h2>
      <p>Настройте количество экранов, матрицу вьюпортов/тем, незамаскированные динамические блоки и окружение рендера. Калькулятор покажет ожидаемый процент ложных срабатываний в PR, добавку ко времени CI и ежемесячную нагрузку на обновление эталонов.</p>

      <div class="widget-card" id="visualCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор визуальной регрессии и шума диффов</div>
            <div class="widget-subtitle">Как Docker-эталоны, маскировка и допуск пикселей превращают скриншоты из боли в надёжный барьер</div>
          </div>
          <span class="badge badge-accent">Visual Diff Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="visualPresets">
            <button type="button" class="preset-btn active" data-preset="naive-all-pages">Все страницы без масок</button>
            <button type="button" class="preset-btn" data-preset="mac-vs-linux">Эталоны с macOS → Linux CI</button>
            <button type="button" class="preset-btn" data-preset="targeted-docker">Точечный Docker (10 экранов)</button>
            <button type="button" class="preset-btn" data-preset="design-system-pro">Ключевые + Dark/Mobile + Axe</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Экранов под визуальной проверкой</span>
                <span class="calc-field-val" id="screensVal">50 экранов</span>
              </span>
              <input type="range" id="screensInput" min="2" max="60" step="2" value="50" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Комбинаций (брейкпоинты × темы) на экран</span>
                <span class="calc-field-val" id="matrixVal">6 комбинаций</span>
              </span>
              <input type="range" id="matrixInput" min="1" max="6" step="1" value="6" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Незамаскированных динамических зон (даты, графики, аватары)</span>
                <span class="calc-field-val" id="unmaskedVal">4 зоны</span>
              </span>
              <input type="range" id="unmaskedInput" min="0" max="5" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Допуск maxDiffPixelRatio (в десятых долях процента)</span>
                <span class="calc-field-val" id="diffTenthVal">0.0%</span>
              </span>
              <input type="range" id="diffTenthInput" min="0" max="20" step="1" value="0" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="dockerPinToggle" />
              <span>Фиксированный Linux Docker-образ для эталонов и CI</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="fontsAnimToggle" />
              <span>Ожидание <code>document.fonts.ready</code> + <code>animations: 'disabled'</code></span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Ложные диффы в PR</div>
              <div class="metric-value" id="falseDiffVal">92%</div>
              <div class="metric-hint" id="falseDiffHint">Команда перестанет смотреть диффы</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Добавка ко времени CI</div>
              <div class="metric-value" id="visCiVal">6.4 мин</div>
              <div class="metric-hint" id="visCiHint">С учётом 4 воркеров</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Защита от багов вёрстки</div>
              <div class="metric-value" id="visCatchVal">42%</div>
              <div class="metric-hint" id="visCatchHint">Шум заставляет аппрувить вслепую</div>
            </div>
          </div>

          <div class="bar-rows" id="visSignalBars"></div>
          <div class="calc-verdict" id="visVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте понимание практических нюансов скриншот-тестов, адаптивной геометрии и доступности.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: первый прогон axe-core и геометрии 375px</div>
        <p>Добавьте в один существующий Playwright-сценарий проверку <code>@axe-core/playwright</code> с фильтром <code>critical</code>/<code>serious</code> и проверку горизонтального переполнения на ширине 375px в тёмной теме. Запустите локально на главном экране или форме вашего проекта и выпишите в заметки первые 3 реальных дефекта контраста, подписей или адаптива, которые раньше оставались невидимыми.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Playwright Official Documentation — «Visual Comparisons» &amp; «Accessibility Testing»</strong> — работа с <code>toHaveScreenshot()</code>, масками, Docker-образами и интеграцией <code>@axe-core/playwright</code>.</li>
        <li><strong>Deque Systems — «axe-core Rules &amp; Automated Accessibility Coverage Report»</strong> — детальный разбор того, какие нарушения WCAG ловятся автоматически, а какие требуют ручной проверки.</li>
        <li><strong>W3C WAI-ARIA Authoring Practices Guide (APG)</strong> — эталонные паттерны клавиатурного поведения для диалогов, меню, табов и таблиц.</li>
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

    /* 1. Interactive Visual + A11y Pipeline Diagram */
    const pipeNodes = {
      docker: {
        title: '1. Фиксированный Linux Docker-образ Playwright',
        badge: 'Единый рендер шрифтов',
        desc: 'Снимки macOS и Linux всегда расходятся из-за разных движков рендеринга шрифтов и сглаживания. Привязка локальной генерации эталонов и CI к одному тегу Docker-образа убирает 90% ложных диффов.',
        leftLabel: 'Как обновлять эталоны',
        leftVal: 'Скрипт npm run test:visual:update запускает Playwright внутри того же Docker-контейнера с примонтированным репозиторием.',
        rightLabel: 'Чего избегать',
        rightVal: 'Тега :latest — обновление версии Chromium в образе незаметно поменяет сглаживание и сломает все эталоны.'
      },
      matrix: {
        title: '2. Компактная матрица брейкпоинтов и тем',
        badge: '375px + 1440px · Light/Dark',
        desc: 'Достаточно двух крайних ширин (мобильный 375×812 и десктоп 1440×900) и переключения colorScheme: dark для ключевых экранов. Проверять 8 промежуточных разрешений нет смысла.',
        leftLabel: 'Что ловится чаще всего',
        leftVal: 'Горизонтальный скролл на мобильном, обрезанные длинные заголовки и забытые хардкодные цвета в тёмной теме.',
        rightLabel: 'Дешёвый бонус',
        rightVal: 'Геометрическую проверку scrollWidth <= clientWidth можно запускать вообще без хранения PNG.'
      },
      stabilize: {
        title: '3. Стабилизация кадра до снимка',
        badge: 'Fonts · Mask · Clock',
        desc: 'До вызова toHaveScreenshot ждём document.fonts.ready, отключаем CSS-анимации и каретку ввода, замораживаем даты через page.clock и маскируем живые графики/счётчики.',
        leftLabel: 'Почему это критично',
        leftVal: 'Незагруженный веб-шрифт или тикающий таймер превращают каждый прогон в красный дифф.',
        rightLabel: 'Что маскировать',
        rightVal: 'Текущее время, случайные аватары, сторонние карты, бегущие баннеры и индикаторы загрузки.'
      },
      diff: {
        title: '4. Точечный пиксельный дифф с разумным порогом',
        badge: 'maxDiffPixelRatio: 0.002',
        desc: 'Нулевой допуск часто срывается на 3 пикселях антиалиасинга, а слишком большой допуск (5%) пропустит пропавшую иконку или сломанный бейдж. Рабочий коридор — 0.1–0.3% площади.',
        leftLabel: 'Артефакт при сбое',
        leftVal: 'Playwright сохраняет тройку expected / actual / diff.png прямо в HTML-отчёт CI для мгновенного визуального ревью.',
        rightLabel: 'Где хранить эталоны',
        rightVal: 'В Git LFS или компактной папке на 10–15 экранов; не раздувайте репозиторий сотнями full-page скриншотов.'
      },
      axe: {
        title: '5. Автоматический скан WCAG через @axe-core/playwright',
        badge: 'Zero false positives',
        desc: 'Axe-core анализирует живой DOM с вычисленными CSS-стилями и почти не даёт ложных срабатываний. Блокируем PR по impact critical и serious.',
        leftLabel: 'Что ловит в тёмной теме',
        leftVal: 'Реальный коэффициент контрастности текста против фактического цвета фона — то, что легко пропустить глазами на ярком мониторе.',
        rightLabel: 'Как внедрять в legacy',
        rightVal: 'Начните с новых страниц и критических форм, временно исключая устаревшие виджеты через .exclude().'
      },
      keyboard: {
        title: '6. Клавиатурная проба (Tab / Enter / Escape)',
        badge: 'Поведенческая a11y',
        desc: 'Пять строк Playwright проверяют, что ключевой сценарий (открыть модалку, заполнить поле, подтвердить или закрыть по Escape) проходится без единого движения мыши.',
        leftLabel: 'Кому это помогает',
        leftVal: 'Пользователям скринридеров и опытным B2B-операторам, которые работают в админках горячими клавишами.',
        rightLabel: 'Частая находка',
        rightVal: 'Модалка не закрывается по Escape, либо после закрытия фокус проваливается в начало страницы.'
      }
    };

    const inspectorEl = rootEl.querySelector('#visualPipeInspector');
    const svgNodes = rootEl.querySelectorAll('#visualPipeWidget .svg-node');

    function selectPipeNode(key) {
      const d = pipeNodes[key] || pipeNodes.docker;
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
    selectPipeNode('docker');

    /* 2. Tabs */
    const tabBtns = rootEl.querySelectorAll('#a11yScopeTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#a11yScopeTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. Visual Diff Budget & Noise Calculator */
    const presets = {
      'naive-all-pages': { screens: 50, matrix: 6, unmasked: 4, diffTenth: 0, docker: false, fontsAnim: false },
      'mac-vs-linux': { screens: 20, matrix: 2, unmasked: 2, diffTenth: 1, docker: false, fontsAnim: true },
      'targeted-docker': { screens: 10, matrix: 4, unmasked: 0, diffTenth: 2, docker: true, fontsAnim: true },
      'design-system-pro': { screens: 16, matrix: 4, unmasked: 0, diffTenth: 2, docker: true, fontsAnim: true }
    };

    const screensInput = rootEl.querySelector('#screensInput');
    const matrixInput = rootEl.querySelector('#matrixInput');
    const unmaskedInput = rootEl.querySelector('#unmaskedInput');
    const diffTenthInput = rootEl.querySelector('#diffTenthInput');
    const dockerPinToggle = rootEl.querySelector('#dockerPinToggle');
    const fontsAnimToggle = rootEl.querySelector('#fontsAnimToggle');

    const screensVal = rootEl.querySelector('#screensVal');
    const matrixVal = rootEl.querySelector('#matrixVal');
    const unmaskedVal = rootEl.querySelector('#unmaskedVal');
    const diffTenthVal = rootEl.querySelector('#diffTenthVal');

    const falseDiffVal = rootEl.querySelector('#falseDiffVal');
    const falseDiffHint = rootEl.querySelector('#falseDiffHint');
    const visCiVal = rootEl.querySelector('#visCiVal');
    const visCiHint = rootEl.querySelector('#visCiHint');
    const visCatchVal = rootEl.querySelector('#visCatchVal');
    const visCatchHint = rootEl.querySelector('#visCatchHint');
    const visSignalBars = rootEl.querySelector('#visSignalBars');
    const visVerdict = rootEl.querySelector('#visVerdict');
    const presetBtns = rootEl.querySelectorAll('#visualPresets .preset-btn');

    function updateVisCalc() {
      const screens = Number(screensInput.value);
      const matrix = Number(matrixInput.value);
      const unmasked = Number(unmaskedInput.value);
      const diffPct = Number(diffTenthInput.value) / 10; // 0.0 .. 2.0 %
      const hasDocker = dockerPinToggle.checked;
      const hasFontsAnim = fontsAnimToggle.checked;

      screensVal.textContent = `${screens} ${pluralRu(screens, ['экран', 'экрана', 'экранов'])}`;
      matrixVal.textContent = `${matrix} ${pluralRu(matrix, ['комбинация', 'комбинации', 'комбинаций'])}`;
      unmaskedVal.textContent = `${unmasked} ${pluralRu(unmasked, ['зона', 'зоны', 'зон'])}`;
      diffTenthVal.textContent = `${diffPct.toFixed(1)}%`;

      const totalShots = screens * matrix;

      // False-positive rate per PR (%)
      let fp = 3;
      if (!hasDocker) fp += 48;
      if (!hasFontsAnim) fp += 22;
      fp += unmasked * 12;
      if (diffPct === 0) fp += 14;
      else if (diffPct >= 0.2 && diffPct <= 0.5) fp -= 3;
      fp += Math.max(0, totalShots - 60) * 0.08;
      const falseDiff = clamp(Math.round(fp), 2, 97);

      // CI overhead in minutes across 4 workers (~3.2s per shot + 12s overhead)
      const ciMin = Math.max(0.3, (12 + (totalShots * 3.2) / 4) / 60);

      // Real visual bug catch: drops if diffPct is too huge (> 1.0%) or if falseDiff noise causes blind approval
      const coverageBase = Math.min(48, 16 + Math.sqrt(screens) * 6.5) + Math.min(28, matrix * 7);
      const blindApprovalPenalty = falseDiff > 35 ? (falseDiff - 35) * 0.65 : 0;
      const looseThresholdPenalty = diffPct > 0.6 ? (diffPct - 0.6) * 18 : 0;
      const realCatch = clamp(Math.round(coverageBase + (hasDocker ? 12 : 0) + (hasFontsAnim ? 8 : 0) - blindApprovalPenalty - looseThresholdPenalty), 14, 95);

      const signalClarity = 100 - falseDiff;
      const speedScore = clamp(Math.round(100 - Math.max(0, ciMin - 1.5) * 12), 10, 98);

      falseDiffVal.textContent = `${falseDiff}%`;
      falseDiffHint.textContent =
        falseDiff <= 10
          ? 'Чистый сигнал: каждый дифф стоит смотреть'
          : falseDiff <= 35
          ? 'Заметный шум — проверьте маски и шрифты'
          : 'Хронический шум: команда аппрувит вслепую';

      visCiVal.textContent = `${ciMin.toFixed(1)} мин`;
      visCiHint.textContent = `${totalShots} ${pluralRu(totalShots, ['снимок', 'снимка', 'снимков'])} на 4 воркерах`;

      visCatchVal.textContent = `${realCatch}%`;
      visCatchHint.textContent =
        diffPct > 0.8
          ? `Слишком широкий допуск (${diffPct.toFixed(1)}%) прячет мелкие баги`
          : realCatch >= 75
          ? 'Ловит поломки адаптива, тем и вёрстки'
          : 'Низкая польза из-за шума или узкой матрицы';

      const rows = [
        { label: 'Чистота сигнала (без шума)', val: signalClarity, note: `шум ${falseDiff}%` },
        { label: 'Защита вёрстки и тем', val: realCatch, note: `${realCatch}/100` },
        { label: 'Скорость визуального гейта', val: speedScore, note: `${ciMin.toFixed(1)} мин` }
      ];

      visSignalBars.innerHTML = rows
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

      if (!hasDocker) {
        visVerdict.innerHTML = `<strong>Конфликт ОС:</strong> без единого Linux Docker-образа шум диффов держится на уровне ${falseDiff}% из-за разного рендера шрифтов на macOS и в CI. Закрепите единый тег образа Playwright.`;
      } else if (unmasked >= 2) {
        visVerdict.innerHTML = `<strong>Динамика в кадре:</strong> ${unmasked} ${pluralRu(unmasked, ['незамаскированная зона', 'незамаскированные зоны', 'незамаскированных зон'])} дают ${falseDiff}% ложных падений. Добавьте <code>mask: [...]</code> и заморозьте даты через <code>page.clock</code>.`;
      } else if (diffPct > 0.8) {
        visVerdict.innerHTML = `<strong>Завышенный допуск:</strong> при <code>maxDiffPixelRatio: ${(diffPct / 100).toFixed(3)}</code> пропавшая иконка или сломанный бейдж пройдут незамеченными. Держите допуск в коридоре 0.1–0.3%.`;
      } else if (totalShots > 120) {
        visVerdict.innerHTML = `<strong>Слишком много снимков (${totalShots}):</strong> визуальный шаг растягивает CI на ${ciMin.toFixed(1)} мин. Оставьте 8–16 ключевых экранов в Playwright, а мелкие детали переведите на геометрические проверки.`;
      } else {
        visVerdict.innerHTML = `<strong>Сбалансированный визуальный контур:</strong> ${totalShots} ${pluralRu(totalShots, ['снимок', 'снимка', 'снимков'])} за ${ciMin.toFixed(1)} мин, шум всего ${falseDiff}% и высокая защита вёрстки (${realCatch}%). Добавьте <code>@axe-core/playwright</code> в тот же прогон.`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [screensInput, matrixInput, unmaskedInput, diffTenthInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateVisCalc();
      });
    });
    [dockerPinToggle, fontsAnimToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateVisCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        screensInput.value = p.screens;
        matrixInput.value = p.matrix;
        unmaskedInput.value = p.unmasked;
        diffTenthInput.value = p.diffTenth;
        dockerPinToggle.checked = p.docker;
        fontsAnimToggle.checked = p.fontsAnim;
        updateVisCalc();
      });
    });
    updateVisCalc();

    /* 4. Quiz (6 questions, answers spread: 1, 3, 0, 2, 1, 0 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Разработчик сгенерировал эталонные скриншоты Playwright локально на macOS, закоммитил их, но в Linux CI все 12 визуальных тестов упали из-за расхождения шрифтов. Как решить проблему системно?',
        options: [
          'Поднять <code>maxDiffPixelRatio</code> до <code>0.15</code> (15% экрана), чтобы тест перестал замечать разницу.',
          'Генерировать эталоны и запускать проверки в одном и том же фиксированном Linux Docker-образе Playwright.',
          'Удалить все веб-шрифты из продакшен-приложения.',
          'Отключить визуальные тесты в Linux CI и запускать их только на ноутбуке перед релизом.'
        ],
        answer: 1,
        explanation: 'Различия CoreText (macOS) и FreeType (Linux) неустранимы настройками CSS. Единый фиксированный тег Docker-образа гарантирует попиксельное совпадение среды.'
      },
      {
        q: '2. На экране чекаута есть таймер «Доставим через 38 минут» и карусель акций. Из-за них <code>toHaveScreenshot()</code> падает на каждом втором прогоне. Что сделать?',
        options: [
          'Удалить скриншот-тест страницы чекаута.',
          'Добавить <code>page.waitForTimeout(5000)</code> перед снимком.',
          'Отключить проверку всей страницы и снимать только пустой футер.',
          'Заморозить время через <code>page.clock.install</code>, передать динамические блоки в опцию <code>mask: [...]</code> и включить <code>animations: "disabled"</code>.'
        ],
        answer: 3,
        explanation: 'Маскировка динамических узлов, отключение анимаций и заморозка часов убирают шум, сохраняя контроль над всей остальной вёрсткой чекаута.'
      },
      {
        q: '3. Как без хранения PNG-эталонов автоматически поймать, что после правки таблицы на мобильном экране 375px появился горизонтальный скролл и кнопка оплаты уехала за край?',
        options: [
          'Запустить Playwright на вьюпорте <code>375×812</code> и проверить <code>document.documentElement.scrollWidth &lt;= clientWidth</code> плюс <code>boundingBox()</code> кнопки в пределах 375px.',
          'Проверить в <code>jsdom</code>, что у кнопки есть CSS-класс <code>w-full</code>.',
          'Сделать снапшот HTML-разметки компонента в Vitest.',
          'Посчитать длину текста кнопки в символах.'
        ],
        answer: 0,
        explanation: 'Геометрический инвариант в реальном браузере работает мгновенно, не зависит от шрифтов ОС и точно ловит переполнение и обрезку элементов.'
      },
      {
        q: '4. В PR прогнали <code>@axe-core/playwright</code>, он вернул 0 нарушений. Можно ли гарантировать, что экран полностью доступен и удобен с клавиатуры?',
        options: [
          'Да, <code>axe-core</code> покрывает 100% критериев WCAG, включая смысл текстов и логику фокуса.',
          'Нет, <code>axe-core</code> вообще не проверяет контрастность и ARIA.',
          'Нет: <code>axe-core</code> надёжно ловит статические и стилевые ошибки (контраст, подписи, ARIA), но порядок <code>Tab</code>, focus trap в модалках и понятность текстов нужно дополнять клавиатурным тестом и короткой проверкой руками.',
          'Да, если дополнительно передать флаг <code>fullPage: true</code>.'
        ],
        answer: 2,
        explanation: 'Автоматизация Deque axe-core закрывает большой пласт типовых нарушений без ложных срабатываний, но поведенческие сценарии клавиатуры и семантику текстов нужно проверять отдельно.'
      },
      {
        q: '5. Почему в скриншот-тесте перед <code>toHaveScreenshot()</code> рекомендуется выполнять <code>await page.evaluate(() =&gt; document.fonts.ready)</code>?',
        options: [
          'Без этой строки Playwright не умеет сохранять PNG-файлы.',
          'Иначе снимок может сделаться в момент, когда браузер ещё рисует системный fallback-шрифт до подгрузки кастомного веб-шрифта, вызывая плавающие визуальные диффы.',
          'Эта строка отключает тёмную тему в браузере.',
          'Она автоматически запускает аудит <code>axe-core</code>.'
        ],
        answer: 1,
        explanation: 'Гонка загрузки веб-шрифтов — одна из самых частых причин плавающих диффов на 2–3% площади экрана.'
      },
      {
        q: '6. Команда добавляет <code>@axe-core/playwright</code> в большой существующий проект, где на старых страницах накопилось 40 мелких замечаний. Как внедрить гейт, не парализовав разработку?',
        options: [
          'Блокировать PR по уровням <code>critical</code> и <code>serious</code> на новых и критических экранах, временно изолируя старые сторонние виджеты через <code>.exclude()</code> и закрывая долг поэтапно.',
          'Выставить строгий запрет на все уровни включая <code>minor</code> на всём сайте в одном коммите.',
          'Запускать <code>axe-core</code> только раз в год перед аудитом.',
          'Удалить все ARIA-атрибуты, чтобы снизить число предупреждений.'
        ],
        answer: 0,
        explanation: 'Поэтапный строгий гейт на critical/serious сразу останавливает новые серьёзные баги доступности и контраста, не останавливая поставки команды.'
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
