window.QA_LESSONS['17-frontend-testing-layers-vitest'] = {
  lead: 'Попросите кодинг-агента покрыть React- или Vue-компонент тестами — через минуту в PR появятся снапшоты на триста строк и проверки внутреннего стейта. Они ломаются от смены класса Tailwind, но пропускают кнопку, на которую невозможно нажать. Разбираем слои фронтенд-тестирования на Vitest и Testing Library так, чтобы проверки держали рефакторинг и ловили реальные баги интерфейса.',
  html: `
    <section class="lesson-section">
      <h2 id="why-ui-tests-rot">Почему большинство фронтенд-тестов устаревают быстрее кода</h2>
      <p>Бэкенд-инженер, который берёт задачу целиком, часто переносит на UI привычку «покрыть каждый модуль по отдельности». Кодинг-агент охотно подыгрывает: генерирует снапшот DOM-дерева, проверяет внутренние пропсы дочернего компонента и вызывает обработчики напрямую через <code>fireEvent</code>. Через две недели дизайнер меняет вёрстку карточки с <code>&lt;div&gt;</code> на <code>&lt;section&gt;</code>, падают сорок тестов, и команда обновляет снапшоты флагом <code>-u</code> не глядя.</p>
      <p>В таком наборе сломаны сразу два столпа из первого урока: стойкость к рефакторингу равна нулю, а защита от регрессий исчезает в тот момент, когда инженер приучается нажимать «обновить снапшоты» при каждом красном CI. При этом настоящие баги интерфейса — неактивная кнопка оплаты, сломанная валидация ИНН, потеря фокуса в модалке, дублирование запроса при повторном клике — проходят мимо.</p>
      <p>Выход простой: тестировать фронтенд на тех же границах, с которыми сталкивается живой человек. Пользователь не знает, как называется хук, лежит ли состояние в Zustand или Pinia и какой CSS-класс висит на обёртке. Пользователь видит роль элемента, подпись поля, текст ошибки и реакцию экрана на клик или ввод с клавиатуры.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Главный принцип Testing Library</div>
        <p>Чем ближе тест к тому, как продуктом пользуется человек, тем больше доверия он даёт. Если компонент переписали с классовых обёрток на другую библиотеку UI, но форма по-прежнему принимает сумму, валидирует лимит и отправляет запрос по кнопке «Оплатить», поведенческий тест остаётся зелёным без единой правки.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="frontend-layers-map">Карта слоёв фронтенд-тестирования</h2>
      <p>Ошибки во фронтенде делятся на три непересекающиеся группы: поломка расчётов и преобразований данных, поломка сценария внутри экрана и поломка склейки с реальным браузером и бэкендом. Тащить все три в один инструмент бессмысленно: Playwright дорог для перебора двадцати форматов телефона, а jsdom не знает, перекрыл ли липкий хедер кнопку отправки. Кликните по любому слою на схеме, чтобы увидеть его зону ответственности и слепые зоны.</p>

      <div class="widget-card" id="feLayersWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Шесть уровней проверки фронтенда</div>
            <div class="widget-subtitle">Кликните по блоку (или выберите клавишей Enter), чтобы открыть границы слоя и реальную цену прогона</div>
          </div>
          <span class="badge badge-cobalt">Static → Vitest → Browser</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Шесть слоёв фронтенд-тестирования от строгой типизации TypeScript до Playwright E2E">
              <defs>
                <marker id="qa17Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">NODE / JSDOM (МИЛЛИСЕКУНДЫ)</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">РЕАЛЬНЫЙ БРАУЗЕР И СЕТЬ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa17Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa17Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa17Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa17Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa17Arrow)" />
              </g>

              <g class="svg-node active" data-node="types" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. TypeScript + API</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">tsc --noEmit · OpenAPI</text>
              </g>

              <g class="svg-node" data-node="pure" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Чистые функции</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">Vitest · ~1–3 мс/тест</text>
              </g>

              <g class="svg-node" data-node="rtl" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Компоненты и формы (Vitest + RTL + MSW)</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">getByRole · userEvent · 20–120 мс</text>
              </g>

              <g class="svg-node" data-node="browser" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Vitest Browser Mode</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">реальный DOM · CSS/Focus</text>
              </g>

              <g class="svg-node" data-node="visual" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Visual + A11y</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">Docker diff · axe-core</text>
              </g>

              <g class="svg-node" data-node="e2e" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Playwright E2E Smoke (8–15 путей)</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">живой бэкенд · куки · редиректы · ~3 мин CI</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="feLayersInspector"></div>
        </div>
      </div>

      <p>Обратите внимание на второй слой: чистые функции без DOM. Форматирование денег и дат, расчёт НДС, валидация ИНН/БИК, маппинг DTO с бэкенда в модель таблицы, конечные автоматы статусов и селекторы сторов тестируются обычным <code>expect(fn(input)).toEqual(output)</code> за пару миллисекунд. Чем больше бизнес-правил вынесено из разметки JSX/Vue-шаблона в обычные TypeScript-модули, тем меньше вам вообще нужно рендерить компоненты в тестах.</p>
    </section>

    <section class="lesson-section">
      <h2 id="query-priority">Приоритет запросов Testing Library и живое взаимодействие</h2>
      <p>ИИ-агенты обожают <code>data-testid</code> и <code>container.querySelector('.submit-btn')</code>, потому что так проще сгенерировать селектор с первой попытки. Проблема в том, что <code>querySelector</code> ничего не знает о доступности: кнопка может быть <code>&lt;div onClick={...}&gt;</code> без клавиатурного фокуса, а поле ввода может остаться без связанного <code>&lt;label&gt;</code>. Тест по <code>getByRole</code> и <code>getByLabelText</code> проверяет одновременно поведение и базовую семантику HTML.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Приоритет</th>
              <th>Запрос</th>
              <th>Когда применять</th>
              <th>Что проверяет попутно</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">1 (лучший)</td>
              <td><code>getByRole('button', { name: /оплатить/i })</code></td>
              <td>Кнопки, ссылки, чекбоксы, заголовки, таблицы, диалоги, поля с именем.</td>
              <td>Корректный ARIA-контракт, видимое имя и доступность с клавиатуры.</td>
            </tr>
            <tr>
              <td class="mono">2</td>
              <td><code>getByLabelText(/промокод/i)</code></td>
              <td>Поля форм, селекты, текстовые области.</td>
              <td>Наличие связи <code>&lt;label for&gt;</code> или <code>aria-labelledby</code>.</td>
            </tr>
            <tr>
              <td class="mono">3</td>
              <td><code>getByText(/скидка применена/i)</code></td>
              <td>Неинтерактивный текст, статусы, сообщения об ошибках и пустых состояниях.</td>
              <td>Реальный текст, который прочитает пользователь.</td>
            </tr>
            <tr>
              <td class="mono">4 (запасной)</td>
              <td><code>getByTestId('order-total-cents')</code></td>
              <td>Только когда у элемента нет уникальной роли и устойчивого текста (например, динамическая сумма в карточке).</td>
              <td>Ничего о доступности — только стабильный якорь в DOM.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Вторая критическая деталь — замена <code>fireEvent</code> на <code>@testing-library/user-event</code>. Метод <code>fireEvent.click(button)</code> просто кидает синтетическое DOM-событие: он способен «кликнуть» по заблокированной или скрытой кнопке и не переводит фокус. Вызов <code>await user.click(button)</code> и <code>await user.type(input, 'SAVE20')</code> повторяет реальную цепочку событий браузера: наведение, фокус, нажатия клавиш, изменение значения и потерю фокуса.</p>

<pre><code>// Хороший поведенческий тест на Vitest + Testing Library + userEvent
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PromoForm } from './PromoForm';

describe('PromoForm', () =&gt; {
  it('показывает ошибку валидации и не вызывает onApply при коротком коде', async () =&gt; {
    const user = userEvent.setup();
    const onApply = vi.fn();

    render(&lt;PromoForm minOrderCents={100_000} orderTotalCents={150_000} onApply={onApply} /&gt;);

    await user.type(screen.getByLabelText(/промокод/i), 'AB');
    await user.click(screen.getByRole('button', { name: /применить/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Минимум 4 символа');
    expect(onApply).not.toHaveBeenCalled();
  });

  it('нормализует регистр и блокирует повторную отправку во время запроса', async () =&gt; {
    const user = userEvent.setup();
    let resolveApply!: () =&gt; void;
    const onApply = vi.fn(() =&gt; new Promise&lt;void&gt;((r) =&gt; { resolveApply = r; }));

    render(&lt;PromoForm minOrderCents={100_000} orderTotalCents={150_000} onApply={onApply} /&gt;);

    await user.type(screen.getByLabelText(/промокод/i), '  spring25  ');
    const submitBtn = screen.getByRole('button', { name: /применить/i });

    await user.click(submitBtn);
    expect(submitBtn).toBeDisabled();
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith('SPRING25');

    resolveApply();
    expect(await screen.findByRole('button', { name: /применить/i })).toBeEnabled();
  });
});</code></pre>

      <p>В этом тесте нет ни одного CSS-класса, ни одного имени пропса дочернего компонента и ни одного <code>setTimeout</code>. Если завтра форму перенесут на другой дизайн-кит, но сохранят роли, подписи и защиту от двойной отправки, тест продолжит работать без правок. А если кто-то случайно уберёт <code>disabled={isPending}</code>, второй тест упадёт немедленно.</p>
    </section>

    <section class="lesson-section">
      <h2 id="snapshot-and-dom-traps">Четыре ловушки, в которые ИИ-агенты загоняют фронтенд-тесты</h2>
      <p>На ревью PR с тестами, написанными агентом, почти всегда всплывают одни и те же четыре антипаттерна. Раскройте каждый, чтобы сразу резать их ещё на этапе промпта и ревью.</p>

      <div class="accordion-list" id="feTrapsAccordion">
        <div class="accordion-item open">
          <button type="button" class="accordion-btn">
            <span>Ловушка 1. Снапшоты разметки (toMatchSnapshot на весь компонент)</span>
            <span class="accordion-icon">−</span>
          </button>
          <div class="accordion-panel">
            <p>Снапшот на 200 строк HTML проверяет всё сразу и ничего конкретно. Добавили <code>aria-describedby</code>, поменяли <code>gap-2</code> на <code>gap-3</code> или обновили версию иконки — тест красный. Никто не читает дифф на 150 строк DOM в терминале, поэтому команда жмёт <code>vitest -u</code> и случайно утверждает баг вёрстки как новый эталон. Исключение узкое: компактные inline-снапшоты для чистых сериализаторов или сгенерированных URL/SQL-строк на 5–10 строк.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 2. Тестирование хуков и сторов через внутренние поля</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Когда тест проверяет <code>expect(wrapper.vm.isModalOpen).toBe(true)</code> в Vue или мокает внутренний хук <code>usePromoValidation</code>, он дублирует структуру реализации. Вы переносите флаг из локального стейта в URL-параметр <code>?modal=promo</code> — для пользователя всё стало лучше, а 12 тестов красные. Правильная проверка: после клика на «Добавить промокод» в DOM появился <code>getByRole('dialog')</code>.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 3. Синхронные проверки и ручные задержки вместо findBy*</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Агенты нередко пишут <code>await new Promise(r =&gt; setTimeout(r, 100))</code>, чтобы дождаться ререндера после промиса, или оборачивают проверки в <code>act()</code> вручную без причины. В Testing Library асинхронное появление элемента проверяется через <code>await screen.findByText(...)</code>, а исчезновение — через <code>await waitForElementToBeRemoved(...)</code>. Оба хелпера ждут ровно столько, сколько нужно, и дают понятный DOM-дамп при таймауте.</p>
          </div>
        </div>

        <div class="accordion-item">
          <button type="button" class="accordion-btn">
            <span>Ловушка 4. Проверка «отрендерилось без падения» без ассерта на результат</span>
            <span class="accordion-icon">+</span>
          </button>
          <div class="accordion-panel">
            <p>Классический «тест-пустышка» от LLM: <code>render(&lt;OrderSummary order={mockOrder} /&gt;); expect(screen.getByText('Итого')).toBeInTheDocument();</code>. Он не проверяет ни сумму, ни валюту, ни то, что скидка действительно вычлась. Если в формуле поменять минус на плюс, тест останется зелёным. Каждый тест компонента обязан проверять наблюдаемый бизнес-вывод: конкретную сумму, статус, блокировку кнопки или аргументы отправленного запроса.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="jsdom-vs-browser-mode">jsdom против Vitest Browser Mode и Playwright: где граница</h2>
      <p>Главное ограничение <code>jsdom</code> и <code>happy-dom</code> — это имитация DOM в Node.js без движка рендеринга. В jsdom у каждого блока <code>getBoundingClientRect()</code> возвращает нули, CSS-правило <code>pointer-events: none</code> игнорируется, медиазапросы не работают, а <code>ResizeObserver</code> и <code>IntersectionObserver</code> приходится мокать руками. В 2025–2026 годах эту дыру закрыл <strong>Vitest Browser Mode</strong>: компонентный тест запускается внутри реального Chromium через Playwright, но без поднятия всего бэкенда.</p>

      <div class="widget-card" id="feRuntimeTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">Сравнение сред исполнения фронтенд-тестов</div>
            <div class="widget-subtitle">Выберите среду, чтобы увидеть её скорость, реальные ограничения и оптимальные сценарии</div>
          </div>
          <span class="badge badge-violet">jsdom · Browser Mode · E2E</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="jsdom">Vitest + jsdom / happy-dom</button>
            <button type="button" class="tab-btn" data-tab="browser">Vitest Browser Mode</button>
            <button type="button" class="tab-btn" data-tab="pw">Playwright E2E</button>
          </div>

          <div class="tab-panel active" data-panel="jsdom">
            <p><strong>Скорость:</strong> 10–80 мс на тест, сотни тестов проходят за 3–8 секунд на обычном ноутбуке.</p>
            <p><strong>Что проверять здесь:</strong> чистую бизнес-логику, валидацию форм, условный рендер по ролям и правам, переключение состояний Loading/Empty/Error с MSW, форматирование сумм и дат.</p>
            <p><strong>Чего jsdom никогда не поймает:</strong> кнопку, перекрытую другим слоем по <code>z-index</code>; сломанный скролл виртуализированной таблицы; баг с <code>position: sticky</code>; реальный focus trap в диалоге; ошибки бандлера или CORS.</p>
          </div>

          <div class="tab-panel" data-panel="browser">
            <p><strong>Скорость:</strong> 150–600 мс на компонентный тест в настоящем Chromium (через провайдер Playwright), без старта сервера БД и API.</p>
            <p><strong>Что проверять здесь:</strong> сложные интерактивные виджеты — дропдауны с позиционированием, датапикеры, drag-and-drop, виртуализированные списки, клавиатурную навигацию по таблице, кастомные компоненты дизайн-системы и реальный CSS <code>visibility</code>.</p>
            <p><strong>Чего не поймает:</strong> склейку с реальным Go-бэкендом, авторизацию по HttpOnly-кукам, nginx/gateway-роутинг и миграции базы.</p>
          </div>

          <div class="tab-panel" data-panel="pw">
            <p><strong>Скорость:</strong> 6–20 секунд на сквозной сценарий. Держим строго 8–15 главных путей в PR-гейте.</p>
            <p><strong>Что проверять здесь:</strong> реальный вход и редиректы, прохождение полной формы до записи в БД и обновления страницы, загрузку файлов, реальный CORS/CSRF и критические пути выручки.</p>
            <p><strong>Типичная ошибка:</strong> проверять в Playwright 25 вариантов невалидного email или все коды ошибок формы — это раздувает CI в 10 раз без новой пользы.</p>
          </div>
        </div>
      </div>

      <p>Отдельный нюанс для команд на Vue 3 и React: независимо от фреймворка, держите общий контракт на тестовые фабрики. Если в компонент нужно передать <code>Order</code> с 18 полями, не копируйте огромный JSON-литерал в каждый файл. Заведите одну фабрику <code>makeOrder(overrides)</code>, которая возвращает валидный объект, а конкретный тест меняет в нём ровно те 1–2 поля, которые относятся к проверяемому правилу.</p>
    </section>

    <section class="lesson-section">
      <h2 id="layer-budget-lab">Лаборатория: калькулятор баланса фронтенд-сьюта</h2>
      <p>Выберите готовый профиль тестового набора или настройте ползунки под свой проект. Калькулятор покажет, как соотношение чистых unit-тестов, поведенческих тестов RTL, снапшотов и Playwright влияет на реальное обнаружение UI-багов, цену перевёрстки дизайна и время прогона в CI.</p>

      <div class="widget-card" id="feBudgetWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор архитектуры фронтенд-тестов</div>
            <div class="widget-subtitle">Оценка защиты UI, хрупкости при редизайне и бюджета времени в PR</div>
          </div>
          <span class="badge badge-accent">Frontend Layer Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="fePresets">
            <button type="button" class="preset-btn active" data-preset="ai-snapshots">Снапшоты от ИИ</button>
            <button type="button" class="preset-btn" data-preset="jsdom-heavy">Только jsdom без E2E</button>
            <button type="button" class="preset-btn" data-preset="balanced-trophy">Сбалансированный Трофей</button>
            <button type="button" class="preset-btn" data-preset="browser-first">Сложный B2B + Browser Mode</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Чистые unit-тесты (логика, валидаторы, сторы)</span>
                <span class="calc-field-val" id="unitVal">20 тестов</span>
              </span>
              <input type="range" id="unitInput" min="10" max="200" step="10" value="20" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Поведенческие тесты компонентов (RTL + MSW)</span>
                <span class="calc-field-val" id="rtlVal">10 тестов</span>
              </span>
              <input type="range" id="rtlInput" min="0" max="150" step="5" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>DOM-снапшоты и тесты внутренних деталей</span>
                <span class="calc-field-val" id="snapVal">85 тестов</span>
              </span>
              <input type="range" id="snapInput" min="0" max="120" step="5" value="85" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Сквозные Playwright E2E-сценарии в PR</span>
                <span class="calc-field-val" id="pwVal">5 тестов</span>
              </span>
              <input type="range" id="pwInput" min="0" max="60" step="5" value="5" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="roleQueriesToggle" />
              <span>Строго <code>getByRole</code> / <code>userEvent</code> вместо CSS-селекторов</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="browserModeToggle" />
              <span>Vitest Browser Mode для сложных виджетов (модалки, таблицы)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Защита от реальных UI-багов</div>
              <div class="metric-value" id="feCatchVal">34%</div>
              <div class="metric-hint" id="feCatchHint">Высокий риск пропустить сбой формы</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Стойкость к перевёрстке</div>
              <div class="metric-value" id="feResilienceVal">22%</div>
              <div class="metric-hint" id="feResilienceHint">Снапшоты сломаются при редизайне</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Время фронтенд-CI в PR</div>
              <div class="metric-value" id="feCiVal">1.8 мин</div>
              <div class="metric-hint" id="feCiHint">С учётом 4 воркеров Playwright</div>
            </div>
          </div>

          <div class="bar-rows" id="feSignalBars"></div>
          <div class="calc-verdict" id="feVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите решение, которое даёт устойчивую проверку пользовательского поведения без лишней хрупкости.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: перепишите один хрупкий тест на поведение</div>
        <p>Найдите в своём фронтенд-репозитории самый шумный тестовый файл — со снапшотами, <code>querySelector</code> или моками внутренних хуков. Выберите в нём один бизнес-сценарий (например, отправку формы с ошибкой валидации) и перепишите через <code>getByRole</code>, <code>getByLabelText</code> и <code>userEvent</code>. Затем намеренно оберните кнопку в дополнительный <code>&lt;div&gt;</code> и поменяйте CSS-класс: новый тест обязан остаться зелёным. После этого уберите проверку валидации в коде — тест обязан упасть.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Kent C. Dodds — «Testing Library Guiding Principles» &amp; «About Queries»</strong> — каноническая иерархия запросов и объяснение, почему доступность совпадает с устойчивостью тестов.</li>
        <li><strong>Vitest Official Documentation — «Browser Mode» &amp; «Component Testing»</strong> — запуск компонентных тестов в реальном браузере через Playwright без тяжёлого E2E-стенда.</li>
        <li><strong>Kent C. Dodds — «Common mistakes with React Testing Library»</strong> — разбор самых частых ошибок: <code>fireEvent</code>, неправильный <code>waitFor</code>, ручной <code>act()</code> и <code>container.querySelector</code>.</li>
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

    /* 1. Interactive Layers Diagram */
    const layerData = {
      types: {
        title: '1. TypeScript Strict + сгенерированный API-клиент',
        badge: '< 10 сек · нулевые флейки',
        desc: 'Строгий tsconfig (strict, noUncheckedIndexedAccess) в паре с кодогенерацией типов из OpenAPI/Protobuf мгновенно отлавливает переименованные поля, забытые null-проверки и несовпадение enum ещё до запуска тестов.',
        leftLabel: 'Что закрывает',
        leftVal: 'Опечатки в полях ответа сервера, забытую ветку в switch по статусам заказа, несогласованные пропсы компонентов.',
        rightLabel: 'Слепая зона',
        rightVal: 'Не проверяет реальную работу в рантайме, форматирование строк, логику условий и поведение DOM.'
      },
      pure: {
        title: '2. Чистые unit-тесты на Vitest (без DOM)',
        badge: '1–3 мс на тест',
        desc: 'Все сложные вычисления выносим из JSX/Vue-шаблона в обычные TypeScript-файлы: расчёт итоговой цены со скидкой, парсинг фильтров из URL, нормализация телефона, селекторы стора.',
        leftLabel: 'Почему это выгодно',
        leftVal: 'Можно за 50 мс прогнать 40 граничных значений (0, отрицательные числа, високосный год, округление копеек).',
        rightLabel: 'Чего не делать',
        rightVal: 'Не дублировать логику компонента внутри теста — тестируйте функцию как чёрный ящик по контракту вход/выход.'
      },
      rtl: {
        title: '3. Поведенческие тесты компонентов (Vitest + Testing Library + MSW)',
        badge: 'Главный рабочий слой · 20–120 мс',
        desc: 'Рендерим экран или фичу целиком с провайдерами роутера и стора, перехватываем HTTP через MSW и взаимодействуем с формой через userEvent и getByRole.',
        leftLabel: 'Что ловит лучше всех',
        leftVal: 'Сломанную валидацию, зависшие спиннеры, необработанную 422/500, скрытые по правам кнопки и баги клиентского стейта.',
        rightLabel: 'Чего jsdom не видит',
        rightVal: 'Реальные координаты на экране, перекрытие элементов z-index, обрезанный текст и поведение CSS layout.'
      },
      browser: {
        title: '4. Vitest Browser Mode (реальный Chromium без бэкенда)',
        badge: '150–600 мс на компонент',
        desc: 'Запускает компонентный тест в настоящем браузере через Playwright. Даёт реальный CSS, настоящий фокус, ResizeObserver, прокрутку и видимость элементов без развёртывания всего стека.',
        leftLabel: 'Когда окупается',
        leftVal: 'Сложные компоненты дизайн-системы: модалки с focus trap, выпадающие меню с порталами, виртуальные таблицы, графики.',
        rightLabel: 'Граница применения',
        rightVal: 'Нет смысла переводить сюда простые формы и чистые расчёты — они в 5–10 раз быстрее в jsdom.'
      },
      visual: {
        title: '5. Визуальная регрессия и автопроверка доступности (axe-core)',
        badge: 'Защита вёрстки и WCAG',
        desc: 'Точечные скриншот-диффы ключевых экранов в фиксированном Linux Docker-контейнере плюс автоматический прогон @axe-core/playwright на критические нарушения контраста и ARIA.',
        leftLabel: 'Что ловит',
        leftVal: 'Уехавшую кнопку на 375px, нечитаемый контраст в тёмной теме, обрезанный заголовок и кнопку без доступного имени.',
        rightLabel: 'Главное правило',
        rightVal: 'Маскируйте даты, графики и аватары, иначе команда утонет в ложных диффах.'
      },
      e2e: {
        title: '6. Тонкий Playwright E2E Smoke против живого стека',
        badge: '8–15 путей · до 3 мин в CI',
        desc: 'Полная склейка: реальный бандл, настоящий HTTP-шлюз, авторизация по кукам и запись в тестовую БД. Только главные пользовательские маршруты.',
        leftLabel: 'Что ловит только этот слой',
        leftVal: 'Сломанные переменные окружения, CORS, редиректы авторизации, несовместимость бандла и реального API.',
        rightLabel: 'Антипаттерн',
        rightVal: 'Тащить сюда 50 вариаций валидации полей и все коды ошибок — их место в третьем слое с MSW.'
      }
    };

    const inspectorEl = rootEl.querySelector('#feLayersInspector');
    const svgNodes = rootEl.querySelectorAll('#feLayersWidget .svg-node');

    function selectLayer(key) {
      const d = layerData[key] || layerData.types;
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
      n.addEventListener('click', () => selectLayer(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectLayer(n.dataset.node);
        }
      });
    });
    selectLayer('types');

    /* 2. Accordion */
    rootEl.querySelectorAll('#feTrapsAccordion .accordion-item').forEach((item) => {
      const btn = item.querySelector('.accordion-btn');
      const icon = item.querySelector('.accordion-icon');
      btn.addEventListener('click', () => {
        const willOpen = !item.classList.contains('open');
        item.classList.toggle('open', willOpen);
        if (icon) icon.textContent = willOpen ? '−' : '+';
      });
    });

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#feRuntimeTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#feRuntimeTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Frontend Layer Budget Calculator */
    const presets = {
      'ai-snapshots': { unit: 20, rtl: 10, snap: 85, pw: 5, roles: false, browser: false },
      'jsdom-heavy': { unit: 40, rtl: 90, snap: 30, pw: 0, roles: true, browser: false },
      'balanced-trophy': { unit: 80, rtl: 65, snap: 0, pw: 10, roles: true, browser: false },
      'browser-first': { unit: 70, rtl: 55, snap: 5, pw: 15, roles: true, browser: true }
    };

    const unitInput = rootEl.querySelector('#unitInput');
    const rtlInput = rootEl.querySelector('#rtlInput');
    const snapInput = rootEl.querySelector('#snapInput');
    const pwInput = rootEl.querySelector('#pwInput');
    const roleQueriesToggle = rootEl.querySelector('#roleQueriesToggle');
    const browserModeToggle = rootEl.querySelector('#browserModeToggle');

    const unitVal = rootEl.querySelector('#unitVal');
    const rtlVal = rootEl.querySelector('#rtlVal');
    const snapVal = rootEl.querySelector('#snapVal');
    const pwVal = rootEl.querySelector('#pwVal');

    const feCatchVal = rootEl.querySelector('#feCatchVal');
    const feCatchHint = rootEl.querySelector('#feCatchHint');
    const feResilienceVal = rootEl.querySelector('#feResilienceVal');
    const feResilienceHint = rootEl.querySelector('#feResilienceHint');
    const feCiVal = rootEl.querySelector('#feCiVal');
    const feCiHint = rootEl.querySelector('#feCiHint');
    const feSignalBars = rootEl.querySelector('#feSignalBars');
    const feVerdict = rootEl.querySelector('#feVerdict');
    const presetBtns = rootEl.querySelectorAll('#fePresets .preset-btn');

    function updateFeCalc() {
      const unitN = Number(unitInput.value);
      const rtlN = Number(rtlInput.value);
      const snapN = Number(snapInput.value);
      const pwN = Number(pwInput.value);
      const usesRoles = roleQueriesToggle.checked;
      const usesBrowser = browserModeToggle.checked;

      unitVal.textContent = `${unitN} ${pluralRu(unitN, ['тест', 'теста', 'тестов'])}`;
      rtlVal.textContent = `${rtlN} ${pluralRu(rtlN, ['тест', 'теста', 'тестов'])}`;
      snapVal.textContent = `${snapN} ${pluralRu(snapN, ['тест', 'теста', 'тестов'])}`;
      pwVal.textContent = `${pwN} ${pluralRu(pwN, ['тест', 'теста', 'тестов'])}`;

      const total = Math.max(1, unitN + rtlN + snapN + pwN);
      const snapShare = snapN / total;

      const unitScore = Math.min(22, Math.sqrt(unitN) * 2.2);
      const rtlScore = Math.min(36, Math.sqrt(rtlN) * 4.1) * (usesRoles ? 1.08 : 0.72);
      const pwScore = pwN > 0 ? Math.min(24, 9 + Math.log2(pwN + 1) * 3.1) : 0;
      const browserBonus = usesBrowser ? 11 : 0;
      const snapPenalty = snapShare * 18;

      const realCatch = clamp(Math.round(unitScore + rtlScore + pwScore + browserBonus - snapPenalty), 12, 95);

      const resilience = clamp(
        Math.round(88 - snapShare * 76 + (usesRoles ? 10 : -14) - Math.max(0, pwN - 25) * 0.35),
        10,
        96
      );

      // CI duration in minutes (Vitest parallel + 4 Playwright workers)
      const vitestSec = 8 + unitN * 0.02 + rtlN * (usesBrowser ? 0.45 : 0.09) + snapN * 0.06;
      const pwSec = pwN > 0 ? 22 + (pwN * 13) / 4 : 0;
      const ciMin = Math.max(0.2, (vitestSec + pwSec) / 60);
      const speedScore = clamp(Math.round(100 - Math.max(0, ciMin - 2.5) * 8), 10, 98);

      const redesignBreakPct = clamp(Math.round(snapShare * 88 + (usesRoles ? 4 : 24)), 3, 95);

      feCatchVal.textContent = `${realCatch}%`;
      feCatchHint.textContent =
        realCatch >= 78
          ? 'Ловит логику, формы и стык с браузером'
          : realCatch >= 55
          ? 'Часть браузерных или сценарных багов пройдёт'
          : 'Низкая защита: преобладают хрупкие проверки';

      feResilienceVal.textContent = `${resilience}%`;
      feResilienceHint.textContent =
        redesignBreakPct >= 50
          ? `При перевёрстке упадёт ~${redesignBreakPct}% сьюта`
          : `Низкий шум при рефакторинге (~${redesignBreakPct}% правок)`;

      feCiVal.textContent = `${ciMin.toFixed(1)} мин`;
      feCiHint.textContent =
        ciMin <= 3.5
          ? 'Укладывается в быстрый PR-гейт'
          : ciMin <= 6
          ? 'Терпимо, но стоит следить за ростом E2E'
          : 'Слишком медленно для каждого коммита';

      const rows = [
        { label: 'Реальная защита UI', val: realCatch, note: `${realCatch}/100` },
        { label: 'Стойкость к редизайну', val: resilience, note: `${resilience}/100` },
        { label: 'Скорость PR-сигнала', val: speedScore, note: `${ciMin.toFixed(1)} мин` }
      ];

      feSignalBars.innerHTML = rows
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

      if (snapN >= 35) {
        feVerdict.innerHTML = `<strong>Перегрузка снапшотами:</strong> ${snapN} ${pluralRu(snapN, ['снапшот', 'снапшота', 'снапшотов'])} роняют стойкость к перевёрстке до ${resilience}%. Удалите HTML-снапшоты и замените ключевые сценарии поведенческими проверками с <code>getByRole</code> и <code>userEvent</code>.`;
      } else if (pwN === 0 && !usesBrowser) {
        feVerdict.innerHTML = `<strong>Слепое пятно jsdom:</strong> без Playwright E2E и Vitest Browser Mode ни один тест не увидит реальный CSS, куки авторизации и перекрытые кнопки. Добавьте 8–12 сквозных путей в Playwright.`;
      } else if (pwN >= 35) {
        feVerdict.innerHTML = `<strong>Раздутый E2E-слой:</strong> ${pwN} ${pluralRu(pwN, ['тест', 'теста', 'тестов'])} в Playwright разгоняют PR-прогон до ${ciMin.toFixed(1)} мин. Спустите валидацию и ошибочные состояния в Vitest + MSW, оставив в Playwright только главные пути.`;
      } else if (realCatch >= 75 && resilience >= 75) {
        feVerdict.innerHTML = `<strong>Сильный сбалансированный набор:</strong> защита ~${realCatch}%, стойкость к перевёрстке ${resilience}% и быстрый прогон (${ciMin.toFixed(1)} мин). ${usesBrowser ? 'Browser Mode дополнительно закрывает сложные виджеты и фокус.' : 'Для сложных модалок и таблиц можно точечно подключить Vitest Browser Mode.'}`;
      } else {
        feVerdict.innerHTML = `<strong>Рабочая база с резервом роста:</strong> ${!usesRoles ? 'переведите селекторы на <code>getByRole</code> и <code>userEvent</code> — это сразу повысит и защиту, и стойкость к рефакторингу.' : 'добавьте поведенческих тестов с MSW на критические формы или 8–12 smoke-путей в Playwright.'}`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [unitInput, rtlInput, snapInput, pwInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateFeCalc();
      });
    });
    [roleQueriesToggle, browserModeToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateFeCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        unitInput.value = p.unit;
        rtlInput.value = p.rtl;
        snapInput.value = p.snap;
        pwInput.value = p.pw;
        roleQueriesToggle.checked = p.roles;
        browserModeToggle.checked = p.browser;
        updateFeCalc();
      });
    });
    updateFeCalc();

    /* 5. Quiz (6 questions, answers evenly spread: 1, 0, 3, 2, 1, 3 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Кодинг-агент добавил к новой форме оплаты 12 тестов с <code>expect(container).toMatchSnapshot()</code>. Через неделю дизайнер поменял классы Tailwind, и все 12 тестов упали. Что сделать вместо слепого обновления снапшотов?',
        options: [
          'Отключить запуск тестов формы в CI до окончания редизайна.',
          'Заменить снапшоты поведенческими тестами через <code>getByRole</code>, <code>getByLabelText</code> и <code>userEvent</code>, проверяющими валидацию, блокировку кнопки и передаваемые данные.',
          'Добавить в тесты <code>data-testid</code> на каждый тег <code>&lt;div&gt;</code> и сравнивать список классов.',
          'Перевести все 12 проверок валидации полей в Playwright E2E.'
        ],
        answer: 1,
        explanation: 'Снапшоты разметки проверяют структуру HTML вместо смысла. Поведенческие тесты по ролям и подписям переживают редизайн без правок и падают только при реальной поломке сценария.'
      },
      {
        q: '2. Почему в тестах Testing Library предпочтительнее <code>await user.click(button)</code> из <code>@testing-library/user-event</code>, чем <code>fireEvent.click(button)</code>?',
        options: [
          '<code>userEvent</code> имитирует полную цепочку браузерных событий (фокус, наведение, клик) и уважает ограничения вроде <code>disabled</code> или <code>pointer-events</code>.',
          '<code>fireEvent</code> официально удалён из DOM-стандарта и не работает в Vitest.',
          '<code>userEvent</code> запускает настоящий экземпляр Chrome внутри Node.js.',
          '<code>fireEvent</code> нельзя использовать вместе с TypeScript.'
        ],
        answer: 0,
        explanation: '<code>fireEvent</code> отправляет одиночное синтетическое событие и может «нажать» на недоступный элемент. <code>userEvent</code> воспроизводит реальное поведение пользователя.'
      },
      {
        q: '3. В компоненте таблицы есть сложный расчёт итогового НДС и скидки по 15 правилам, а также выпадающее меню действий с клавиатурной навигацией и порталом. Как лучше разнести тесты по слоям?',
        options: [
          'Проверять все 15 правил НДС через Playwright, кликая по ячейкам в браузере.',
          'Положить всё в один большой снапшот-тест компонента таблицы в jsdom.',
          'Мокать расчёт НДС в тестах таблицы и не проверять формулу отдельно.',
          'Вынести расчёт НДС в чистую TS-функцию и покрыть 15 кейсов быстрыми unit-тестами Vitest, а клавиатурное меню с порталом проверить в Vitest Browser Mode.'
        ],
        answer: 3,
        explanation: 'Чистые формулы проверяются за миллисекунды без DOM, а порталы, позиционирование и реальный фокус требуют настоящего движка браузера (Vitest Browser Mode).'
      },
      {
        q: '4. Разработчик заменил тег <code>&lt;button&gt;Оплатить&lt;/button&gt;</code> на <code>&lt;div class="btn" onClick={pay}&gt;Оплатить&lt;/div&gt;</code>. Какой запрос в тесте немедленно поймает эту потерю доступности с клавиатуры?',
        options: [
          '<code>screen.getByTestId("pay-btn")</code>',
          '<code>container.querySelector(".btn")</code>',
          '<code>screen.getByRole("button", { name: /оплатить/i })</code>',
          '<code>screen.getByText("Оплатить")</code>'
        ],
        answer: 2,
        explanation: 'У обычного <code>&lt;div&gt;</code> нет роли <code>button</code>, поэтому <code>getByRole</code> сразу упадёт и укажет на сломанную семантику, тогда как <code>getByText</code> и <code>getByTestId</code> молча пройдут.'
      },
      {
        q: '5. Почему тесты компонента в <code>jsdom</code> оказались зелёными, но в продакшене пользователи не смогли нажать кнопку «Подтвердить заказ»?',
        options: [
          'Потому что <code>jsdom</code> не поддерживает <code>async/await</code>.',
          'Потому что <code>jsdom</code> не вычисляет CSS-геометрию и наложения — прозрачный оверлей или липкий футер перекрыл кнопку в настоящем браузере.',
          'Потому что Vitest отключает все обработчики <code>onClick</code> при сборке.',
          'Потому что в тесте использовался <code>findByRole</code> вместо <code>getByRole</code>.'
        ],
        answer: 1,
        explanation: '<code>jsdom</code> не рендерит пиксели и слои. Именно для ловли перекрытий, z-index и склейки реального UI нужны Vitest Browser Mode и тонкий слой Playwright E2E.'
      },
      {
        q: '6. В тесте компонента после нажатия кнопки появляется асинхронное уведомление «Заказ создан». Как проверить его появление без флейков и без магических задержек?',
        options: [
          'Добавить <code>await new Promise(r =&gt; setTimeout(r, 500))</code> и затем вызвать <code>getByText</code>.',
          'Вызвать <code>getByText</code> синхронно сразу после <code>fireEvent.click</code>.',
          'Проверить внутреннюю переменную состояния <code>isSuccess === true</code>.',
          'Использовать <code>await screen.findByText(/заказ создан/i)</code>, который сам дождётся обновления DOM в пределах таймаута.'
        ],
        answer: 3,
        explanation: 'Семейство <code>findBy*</code> объединяет <code>getBy*</code> и <code>waitFor</code>: тест завершается сразу после появления текста и даёт читаемый дамп DOM при сбое.'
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
