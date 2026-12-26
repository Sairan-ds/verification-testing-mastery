window.QA_LESSONS['18-network-mocking-msw-and-states'] = {
  lead: 'Почти каждый фронтенд-экран проверяют только на счастливом пути: API мгновенно отдал 200 OK с красивым массивом. В продакшене сеть тормозит, сервер отвечает 422 или 500, а ответ на первый поисковый запрос приходит позже ответа на второй. Разбираем Mock Service Worker (MSW), матрицу пяти состояний UI и тесты гонок с откатом Optimistic UI.',
  html: `
    <section class="lesson-section">
      <h2 id="happy-path-blindness">Слепота happy path: где ломаются реальные экраны</h2>
      <p>Когда инженер проверяет новую форму руками на localhost, бэкенд отвечает за 12 миллисекунд и всегда возвращает валидный JSON. Кодинг-агент закрепляет ту же картину в тестах: подменяет клиентский модуль <code>vi.mock('./api')</code> одной строкой <code>mockResolvedValue({ ok: true })</code> и рапортует о готовности.</p>
      <p>В первые сутки на живом трафике вылезают четыре классических дефекта, которые такой тест физически не способен увидеть:</p>
      <ul>
        <li><strong>Вечный спиннер при 500:</strong> в обработчике <code>try / catch</code> забыли блок <code>finally { setSubmitting(false) }</code> — после сбоя кнопка сохранения замирает до перезагрузки вкладки.</li>
        <li><strong>Сломанная сериализация клиента:</strong> мок функции <code>createOrder()</code> пропустил реальный вызов <code>fetch</code>, поэтому тест не заметил, что заголовок <code>Content-Type</code> пропал или <code>Idempotency-Key</code> не ушёл на сервер.</li>
        <li><strong>Устаревший ответ в поиске (out-of-order):</strong> пользователь набрал «Москва», запрос на «Мос» шёл 900 мс, а запрос на «Москва» — 120 мс. Первый ответ пришёл позже и перетёр правильный список.</li>
        <li><strong>Призрак Optimistic UI:</strong> карточка заказа оптимистично сменила статус на «Отменён», сервер вернул 409 Conflict, но откат в кэше TanStack Query или сторе не сработал — клиент видит статус, которого нет в базе.</li>
      </ul>
      <p>Все четыре сценария воспроизводятся за десятки миллисекунд в Vitest без живого бэкенда, если перехватывать HTTP на реальной сетевой границе через <strong>Mock Service Worker (MSW)</strong>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="msw-interception-flow">Как MSW перехватывает сеть без подмены кода приложения</h2>
      <p>В отличие от <code>vi.spyOn(global, 'fetch')</code> или мока вашего API-клиента, MSW не залезает внутрь приложения. Компонент вызывает настоящий React Query / Axios / <code>fetch</code>, проходит все интерцепторы авторизации, сериализацию JSON, обработку кодов HTTP и логику ретраев. Перехват происходит на самом выходе из приложения — через Service Worker в браузере или через перехват Node-сокетов в Vitest. Кликните по любому узлу, чтобы увидеть, что проверяется на каждом шаге.</p>

      <div class="widget-card" id="mswFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Путь запроса через Mock Service Worker (MSW v2)</div>
            <div class="widget-subtitle">Кликните по блоку (или нажмите Enter), чтобы увидеть границу перехвата и проверяемые инварианты</div>
          </div>
          <span class="badge badge-cobalt">UI → Fetch → MSW</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Схема перехвата сетевых запросов через MSW от компонента до матрицы состояний UI">
              <defs>
                <marker id="qa18Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">РЕАЛЬНЫЙ КОД ПРИЛОЖЕНИЯ (БЕЗ МОКОВ)</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СЕТЕВАЯ ГРАНИЦА MSW</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa18Arrow)" />
                <line class="svg-arrow" x1="286" y1="118" x2="286" y2="146" marker-end="url(#qa18Arrow)" />
                <line class="svg-arrow" x1="364" y1="180" x2="412" y2="86" marker-end="url(#qa18Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa18Arrow)" />
                <line class="svg-arrow" x1="674" y1="118" x2="674" y2="146" marker-end="url(#qa18Arrow)" />
              </g>

              <g class="svg-node active" data-node="ui" tabindex="0">
                <rect x="28" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Экран и формы</text>
                <text class="node-sub" x="106" y="100" text-anchor="middle">userEvent · валидация</text>
              </g>

              <g class="svg-node" data-node="client" tabindex="0">
                <rect x="208" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. API-клиент и кэш</text>
                <text class="node-sub" x="286" y="100" text-anchor="middle">Query · Axios · Abort</text>
              </g>

              <g class="svg-node" data-node="wire" tabindex="0">
                <rect x="28" y="148" width="336" height="66" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. Настоящий HTTP Request (URL, заголовки, JSON)</text>
                <text class="node-sub" x="196" y="196" text-anchor="middle">fetch / XMLHttpRequest без подмены модуля</text>
              </g>

              <g class="svg-node" data-node="handler" tabindex="0">
                <rect x="414" y="52" width="158" height="66" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. MSW Handlers</text>
                <text class="node-sub" x="493" y="100" text-anchor="middle">http.get / server.use</text>
              </g>

              <g class="svg-node" data-node="faults" tabindex="0">
                <rect x="596" y="52" width="156" height="66" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. Сбои и задержки</text>
                <text class="node-sub" x="674" y="100" text-anchor="middle">422 · 500 · delay · race</text>
              </g>

              <g class="svg-node" data-node="states" tabindex="0">
                <rect x="414" y="148" width="338" height="66" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Матрица состояний UI и откат</text>
                <text class="node-sub" x="583" y="196" text-anchor="middle">Loading · Empty · Error · Optimistic Rollback</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="mswFlowInspector"></div>
        </div>
      </div>

      <p>Ещё одно практическое преимущество MSW — <strong>единый набор хендлеров</strong>. Те же самые описания маршрутов работают в Vitest, в Storybook для визуальной разработки и в локальном dev-сервере, когда бэкенд-ручка ещё в работе. При старте тестового сервера обязательно задавайте <code>server.listen({ onUnhandledRequest: 'error' })</code>: любой неожиданный запрос уронит тест, а не уйдёт в реальную сеть и не повиснет по таймауту.</p>
    </section>

    <section class="lesson-section">
      <h2 id="five-ui-states">Пять состояний экрана: минимальная матрица для любого PR</h2>
      <p>Перед открытием PR на экран или форму пройдитесь по таблице ниже. Если хотя бы два состояния не проверены через <code>server.use(...)</code>, вы отдаёте их на откуп пользователям.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Состояние</th>
              <th>Как эмулируем в MSW</th>
              <th>Что обязан проверить тест</th>
              <th>Типичный баг прода</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Loading</strong></td>
              <td>Отложенный промис или <code>delay('infinite')</code> до явного резолва</td>
              <td>Виден скелетон/индикатор, кнопка отправки <code>disabled</code>, повторный клик не шлёт второй запрос.</td>
              <td>Двойная отправка формы при медленном 3G.</td>
            </tr>
            <tr>
              <td><strong>2. Empty</strong></td>
              <td><code>HttpResponse.json({ items: [], total: 0 })</code></td>
              <td>Показан понятный empty state с действием, нет пустой таблицы или «NaN из 0».</td>
              <td>Падение при <code>items[0].id</code> или пустой белый экран.</td>
            </tr>
            <tr>
              <td><strong>3. Validation (400/422)</strong></td>
              <td><code>HttpResponse.json({ fields: { inn: 'Неверная сумма' } }, { status: 422 })</code></td>
              <td>Ошибка привязана к конкретному полю, введённые данные не стерлись, кнопка снова активна.</td>
              <td>Общий тост «Ошибка» вместо подсветки поля или сброс всей формы.</td>
            </tr>
            <tr>
              <td><strong>4. Fatal (500 / Network)</strong></td>
              <td><code>HttpResponse.error()</code> или статус <code>500</code></td>
              <td>Спиннер снят, показано сообщение с кнопкой «Повторить», повторный клик реально повторяет запрос.</td>
              <td>Бесконечный лоадер или белый экран без ErrorBoundary.</td>
            </tr>
            <tr>
              <td><strong>5. Partial / Stale</strong></td>
              <td>Один виджет 200 OK, второстепенный виджет 503</td>
              <td>Основной сценарий экрана работает, деградировал только проблемный блок.</td>
              <td>Падение необязательного счётчика рекомендаций роняет весь чекаут.</td>
            </tr>
          </tbody>
        </table>
      </div>

<pre><code>// Базовая настройка MSW v2 + проверка 422, 500 и восстановления
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { beforeAll, afterEach, afterAll, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InvoicePage } from './InvoicePage';

const server = setupServer(
  http.get('/api/v1/invoices', () =&gt; HttpResponse.json({ items: [], total: 0 }))
);

beforeAll(() =&gt; server.listen({ onUnhandledRequest: 'error' }));
afterEach(() =&gt; server.resetHandlers());
afterAll(() =&gt; server.close());

it('разблокирует кнопку после 500 и позволяет успешно повторить отправку', async () =&gt; {
  const user = userEvent.setup();
  let attempts = 0;

  server.use(
    http.post('/api/v1/invoices', async ({ request }) =&gt; {
      attempts += 1;
      const body = await request.json() as { amountCents: number };
      expect(body.amountCents).toBe(45_000);

      if (attempts === 1) {
        return HttpResponse.json({ error: 'db_timeout' }, { status: 500 });
      }
      return HttpResponse.json({ id: 'inv-42', status: 'created' }, { status: 201 });
    })
  );

  render(&lt;InvoicePage /&gt;);
  await user.type(screen.getByLabelText(/сумма/i), '450');

  const submit = screen.getByRole('button', { name: /выставить счёт/i });
  await user.click(submit);

  expect(await screen.findByRole('alert')).toHaveTextContent(/не удалось сохранить/i);
  expect(submit).toBeEnabled();

  await user.click(submit);
  expect(await screen.findByText(/счёт inv-42 создан/i)).toBeInTheDocument();
  expect(attempts).toBe(2);
});</code></pre>

      <p>Заметьте важный приём: внутри обработчика MSW мы проверили реальное тело запроса <code>body.amountCents === 45_000</code>. Пользователь ввёл <code>450</code> рублей, клиентский код корректно перевёл сумму в копейки, сериализовал JSON и отправил на правильный URL. При моке клиентской функции вся эта цепочка преобразований осталась бы непроверенной.</p>
    </section>

    <section class="lesson-section">
      <h2 id="races-and-optimistic-ui">Тестирование гонок ответов и отката Optimistic UI</h2>
      <p>Гонки на фронтенде почти невозможно поймать руками, потому что на локальной машине ответы приходят за одинаковые 10 мс и строго по порядку. В MSW порядок ответов полностью управляется тестом через ручные промисы — без единого <code>setTimeout</code> и без флейков.</p>

<pre><code>// Детерминированный тест out-of-order гонки в живом поиске
function deferred&lt;T&gt;() {
  let resolve!: (val: T) =&gt; void;
  const promise = new Promise&lt;T&gt;((r) =&gt; { resolve = r; });
  return { promise, resolve };
}

it('игнорирует запоздавший ответ на старый поисковый запрос', async () =&gt; {
  const user = userEvent.setup();
  const slowFirst = deferred&lt;Response&gt;();
  const fastSecond = deferred&lt;Response&gt;();

  server.use(
    http.get('/api/v1/carriers', ({ request }) =&gt; {
      const q = new URL(request.url).searchParams.get('q');
      if (q === 'маг') return slowFirst.promise;
      if (q === 'магнит') return fastSecond.promise;
      return HttpResponse.json({ items: [] });
    })
  );

  render(&lt;CarrierSearch /&gt;);
  const input = screen.getByRole('searchbox', { name: /перевозчик/i });

  await user.type(input, 'маг');
  await user.type(input, 'нит');

  // Второй запрос завершился раньше первого
  fastSecond.resolve(HttpResponse.json({ items: [{ id: '1', name: 'Магнит Логистика' }] }));
  expect(await screen.findByText('Магнит Логистика')).toBeInTheDocument();

  // Первый запрос дошёл с задержкой — экран не должен откатиться к старым результатам
  slowFirst.resolve(HttpResponse.json({ items: [{ id: '9', name: 'Магадан Транс' }] }));
  await Promise.resolve();

  expect(screen.queryByText('Магадан Транс')).not.toBeInTheDocument();
  expect(screen.getByText('Магнит Логистика')).toBeInTheDocument();
});</code></pre>

      <p>Точно так же проверяется <strong>Optimistic UI</strong> (например, переключение статуса рейса или лайк/удаление строки в таблице). Схема теста из четырёх шагов: удерживаем запрос <code>PATCH</code> в отложенном промисе, убеждаемся, что UI мгновенно показал новое состояние, завершаем промис статусом <code>409 Conflict</code> и проверяем, что интерфейс вернул исходное значение и показал предупреждение пользователю.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Ловушка дрейфа MSW-хендлеров</div>
        <p>MSW перехватывает реальный HTTP-формат, но не знает, что бэкенд вчера переименовал поле <code>status</code> в <code>order_status</code>. Чтобы хендлеры не жили в параллельной реальности, типизируйте ответы MSW сгенерированными типами из OpenAPI (<code>HttpResponse.json&lt;components['schemas']['Order']&gt;(...)</code>) и держите 8–15 сквозных Playwright-тестов против живого сервера.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="fetch-mock-vs-msw">Сравнение подходов к сети в фронтенд-тестах</h2>
      <p>Инженеры часто спорят, зачем ставить MSW, если в Vitest уже есть встроенный <code>vi.spyOn(global, 'fetch')</code>. Переключите вкладки ниже, чтобы сравнить три стратегии по реальной цене поддержки и слепым зонам.</p>

      <div class="widget-card" id="networkMockTabs">
        <div class="widget-header">
          <div>
            <div class="widget-title">vi.mock(api) / spyOn(fetch) против MSW против живого стенда</div>
            <div class="widget-subtitle">Где проходит граница между удобством и самообманом</div>
          </div>
          <span class="badge badge-violet">3 стратегии</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="spy">Мок API-модуля / fetch</button>
            <button type="button" class="tab-btn" data-tab="msw">MSW на границе сети</button>
            <button type="button" class="tab-btn" data-tab="live">Живой тестовый бэкенд</button>
          </div>

          <div class="tab-panel active" data-panel="spy">
            <p><strong>Что ломается:</strong> тест намертво приклеен к библиотеке запросов. Переехали с <code>axios</code> на <code>fetch</code> или переименовали метод обёртки — упали 60 тестов. Реальный парсинг JSON, обработка 204 No Content, <code>AbortSignal</code> и интерцепторы токена вообще не исполняются.</p>
            <p><strong>Когда допустимо:</strong> только для изолированного unit-теста самого низкоуровневого HTTP-клиента, где нужно проверить заголовки ретрая.</p>
          </div>

          <div class="tab-panel" data-panel="msw">
            <p><strong>Сильная сторона:</strong> код приложения исполняется целиком — от клика до сериализации HTTP-запроса и разбора ответа. Детерминированно моделируются 422, 500, обрыв сети, бесконечная загрузка и гонки ответов за миллисекунды.</p>
            <p><strong>Как страховать от дрейфа:</strong> использовать типы OpenAPI внутри хендлеров и закрывать склейку 8–15 путями в Playwright.</p>
          </div>

          <div class="tab-panel" data-panel="live">
            <p><strong>Сильная сторона:</strong> нулевой дрейф контракта — проверяются реальные статусы, SQL, права доступа и куки.</p>
            <p><strong>Ограничение:</strong> почти невозможно стабильно и быстро смоделировать 500-ю ошибку базы, таймаут в середине запроса или гонку двух поисковых ответов. Поэтому живой стенд и MSW дополняют, а не заменяют друг друга.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="state-coverage-sim">Лаборатория: симулятор устойчивости экрана к сбоям сети</h2>
      <p>Выберите профиль тестирования критической формы или подвигайте ползунки. Модель оценивает долю UX-инцидентов, которые уходят в продакшен, риск скрытого дрейфа моков и стоимость отладки при смене контракта API.</p>

      <div class="widget-card" id="mswSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор матрицы состояний и сетевых сбоев</div>
            <div class="widget-subtitle">Как полнота состояний UI, тесты гонок и привязка к OpenAPI влияют на качество экрана</div>
          </div>
          <span class="badge badge-accent">UI Resilience Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="mswPresets">
            <button type="button" class="preset-btn active" data-preset="happy-only">Только 200 OK (от ИИ)</button>
            <button type="button" class="preset-btn" data-preset="fetch-mocks">Ручные моки fetch</button>
            <button type="button" class="preset-btn" data-preset="msw-matrix">MSW + 5 состояний</button>
            <button type="button" class="preset-btn" data-preset="resilient-ui">Боевой контур + OpenAPI</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Покрыто состояний экрана (из 5: Load/Empty/422/500/Partial)</span>
                <span class="calc-field-val" id="statesVal">1 состояние</span>
              </span>
              <input type="range" id="statesInput" min="1" max="5" step="1" value="1" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Негативных HTTP-сценариев (401, 409, 422, 429, 500, offline)</span>
                <span class="calc-field-val" id="faultsVal">0 сценариев</span>
              </span>
              <input type="range" id="faultsInput" min="0" max="6" step="1" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Тестов гонок, двойного клика и Optimistic rollback</span>
                <span class="calc-field-val" id="raceTestsVal">0 тестов</span>
              </span>
              <input type="range" id="raceTestsInput" min="0" max="4" step="1" value="0" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Давность синхронизации моков со схемой OpenAPI (недель)</span>
                <span class="calc-field-val" id="driftWeeksVal">10 недель</span>
              </span>
              <input type="range" id="driftWeeksInput" min="0" max="12" step="1" value="10" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="mswBoundaryToggle" />
              <span>Перехват на границе сети через MSW (без мока модулей)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="strictUnhandledToggle" />
              <span>Включён <code>onUnhandledRequest: 'error'</code></span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Устойчивость UI в проде</div>
              <div class="metric-value" id="uiStabilityVal">24%</div>
              <div class="metric-hint" id="uiStabilityHint">Сбои сети сломают форму</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Риск дрейфа контракта</div>
              <div class="metric-value" id="driftRiskVal">78%</div>
              <div class="metric-hint" id="driftRiskHint">Моки отстают от реального API</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Утечка UX-багов на 10 релизов</div>
              <div class="metric-value" id="escapeBugsVal">6.4 бага</div>
              <div class="metric-hint" id="escapeBugsHint">Включая спиннеры и гонки</div>
            </div>
          </div>

          <div class="bar-rows" id="mswSignalBars"></div>
          <div class="calc-verdict" id="mswVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, сможете ли вы спроектировать надёжный сетевой слой тестов и поймать нетривиальные сбои интерфейса.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: сломайте свою форму через MSW</div>
        <p>Возьмите самую важную форму в проекте и добавьте к ней ровно три теста через <code>server.use(...)</code>: (1) ответ <code>500</code> с проверкой, что кнопка отправки разблокировалась и повторный клик проходит успешно; (2) двойной клик по кнопке во время висящего промиса с проверкой, что ушёл ровно один запрос; (3) пустой ответ <code>[]</code> для списка. Удивительно часто уже на первом тесте находится забытый <code>finally</code>.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>MSW (Mock Service Worker) Official Documentation</strong> — архитектура перехвата сети, рецепты для Vitest/Node и типизация ответов.</li>
        <li><strong>Kent C. Dodds — «Stop Mocking Fetch»</strong> — разбор того, почему подмена глобального <code>fetch</code> прячет ошибки клиентского слоя и как MSW решает проблему.</li>
        <li><strong>TanStack Query Documentation — «Testing»</strong> — правильная изоляция <code>QueryClient</code> между тестами, отключение ретраев в unit-прогонах и проверка Optimistic Updates.</li>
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

    /* 1. Interactive MSW Flow Diagram */
    const mswNodes = {
      ui: {
        title: '1. Экран и пользовательские действия',
        badge: 'Старт сценария',
        desc: 'Тест взаимодействует с реальным компонентом через userEvent: вводит данные, нажимает кнопку, кликает повторно во время загрузки или быстро меняет строку поиска.',
        leftLabel: 'Что проверяется',
        leftVal: 'Валидация на клиенте, блокировка кнопки submit, сохранение введённых значений при ошибке сервера.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не вызывайте функции API напрямую в тесте — действие должно запускаться тем же путём, что и у живого клиента.'
      },
      client: {
        title: '2. Реальный API-клиент, кэш и AbortController',
        badge: 'Без vi.mock()',
        desc: 'Запрос проходит через настоящие хуки TanStack Query / Pinia / Axios-интерцепторы. Если клиент забыл передать AbortSignal или сломал парсинг заголовков, тест это обнаружит.',
        leftLabel: 'Типичный баг, который ловится',
        leftVal: 'Отсутствие отмены предыдущего запроса поиска или неправильный ключ кэша при обновлении сущности.',
        rightLabel: 'Настройка для тестов',
        rightVal: 'Создавайте свежий QueryClient на каждый тест и отключайте автоматические retry (retry: false), если не тестируете именно ретраи.'
      },
      wire: {
        title: '3. Настоящий HTTP Request на границе приложения',
        badge: 'URL + Method + Body',
        desc: 'Приложение формирует полноценный объект Request: URL с query-параметрами, метод, заголовки авторизации и JSON-тело.',
        leftLabel: 'Что полезно проверить',
        leftVal: 'Конвертацию сумм в копейки, формат дат ISO-8601, передачу Idempotency-Key и параметров пагинации.',
        rightLabel: 'Предохранитель',
        rightVal: 'Режим onUnhandledRequest: error мгновенно ловит лишние скрытые запросы и опечатки в путях API.'
      },
      handler: {
        title: '4. MSW Handlers (базовые и точечные override)',
        badge: 'server.use + resetHandlers',
        desc: 'В базовом наборе лежат типовые успешные ответы, а внутри конкретного теста server.use() подменяет ровно один маршрут для проверки ошибки или задержки. В afterEach всё сбрасывается.',
        leftLabel: 'Почему это чисто',
        leftVal: 'Один файл базовых хендлеров переиспользуется в Vitest, Storybook и локальной разработке.',
        rightLabel: 'Защита от устаревания',
        rightVal: 'Типизируйте payload через сгенерированные типы OpenAPI — переименование поля на бэке сломает компиляцию тестов.'
      },
      faults: {
        title: '5. Детерминированная инъекция сбоев и гонок',
        badge: '422 · 500 · Out-of-Order',
        desc: 'Через отложенные промисы (deferred) и коды 401/409/422/500 тест точно управляет порядком прихода ответов без единого sleep.',
        leftLabel: 'Что воспроизводим',
        leftVal: 'Обрыв сети (HttpResponse.error), повторную попытку после 500, приход старого ответа позже нового.',
        rightLabel: 'Почему лучше живого бэка',
        rightVal: 'Выполняется за 30 мс и даёт 100% повторяемость в любом CI.'
      },
      states: {
        title: '6. Проверка матрицы состояний UI и отката',
        badge: 'Финальный ассерт',
        desc: 'Тест убеждается, что пользователь видит понятное сообщение, спиннер исчез, данные формы не потеряны, а оптимистичное обновление корректно откатилось при 409/500.',
        leftLabel: 'Обязательный минимум',
        leftVal: 'Loading + Empty + 422 на полях + 500 с кнопкой повтора.',
        rightLabel: 'Скрытая выгода',
        rightVal: 'Разработчик сам вынужден продумать UX ошибок, а не оставлять пустой catch.'
      }
    };

    const inspectorEl = rootEl.querySelector('#mswFlowInspector');
    const svgNodes = rootEl.querySelectorAll('#mswFlowWidget .svg-node');

    function selectMswNode(key) {
      const d = mswNodes[key] || mswNodes.ui;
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
      n.addEventListener('click', () => selectMswNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMswNode(n.dataset.node);
        }
      });
    });
    selectMswNode('ui');

    /* 2. Tabs */
    const tabBtns = rootEl.querySelectorAll('#networkMockTabs .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#networkMockTabs .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 3. UI Resilience Simulator */
    const presets = {
      'happy-only': { states: 1, faults: 0, races: 0, drift: 10, msw: false, strict: false },
      'fetch-mocks': { states: 2, faults: 1, races: 0, drift: 8, msw: false, strict: false },
      'msw-matrix': { states: 5, faults: 4, races: 2, drift: 2, msw: true, strict: true },
      'resilient-ui': { states: 5, faults: 6, races: 4, drift: 0, msw: true, strict: true }
    };

    const statesInput = rootEl.querySelector('#statesInput');
    const faultsInput = rootEl.querySelector('#faultsInput');
    const raceTestsInput = rootEl.querySelector('#raceTestsInput');
    const driftWeeksInput = rootEl.querySelector('#driftWeeksInput');
    const mswBoundaryToggle = rootEl.querySelector('#mswBoundaryToggle');
    const strictUnhandledToggle = rootEl.querySelector('#strictUnhandledToggle');

    const statesVal = rootEl.querySelector('#statesVal');
    const faultsVal = rootEl.querySelector('#faultsVal');
    const raceTestsVal = rootEl.querySelector('#raceTestsVal');
    const driftWeeksVal = rootEl.querySelector('#driftWeeksVal');

    const uiStabilityVal = rootEl.querySelector('#uiStabilityVal');
    const uiStabilityHint = rootEl.querySelector('#uiStabilityHint');
    const driftRiskVal = rootEl.querySelector('#driftRiskVal');
    const driftRiskHint = rootEl.querySelector('#driftRiskHint');
    const escapeBugsVal = rootEl.querySelector('#escapeBugsVal');
    const escapeBugsHint = rootEl.querySelector('#escapeBugsHint');
    const mswSignalBars = rootEl.querySelector('#mswSignalBars');
    const mswVerdict = rootEl.querySelector('#mswVerdict');
    const presetBtns = rootEl.querySelectorAll('#mswPresets .preset-btn');

    function updateMswSim() {
      const statesN = Number(statesInput.value);
      const faultsN = Number(faultsInput.value);
      const racesN = Number(raceTestsInput.value);
      const driftW = Number(driftWeeksInput.value);
      const usesMsw = mswBoundaryToggle.checked;
      const strictUnhandled = strictUnhandledToggle.checked;

      statesVal.textContent = `${statesN} ${pluralRu(statesN, ['состояние', 'состояния', 'состояний'])}`;
      faultsVal.textContent = `${faultsN} ${pluralRu(faultsN, ['сценарий', 'сценария', 'сценариев'])}`;
      raceTestsVal.textContent = `${racesN} ${pluralRu(racesN, ['тест', 'теста', 'тестов'])}`;
      driftWeeksVal.textContent = `${driftW} ${pluralRu(driftW, ['неделя', 'недели', 'недель'])}`;

      const stateScore = statesN * 9;
      const faultScore = faultsN * 4.5;
      const raceScore = racesN * 5;
      const boundaryBonus = (usesMsw ? 11 : -6) + (strictUnhandled ? 5 : 0);
      const driftPenalty = driftW * 1.4;

      const stability = clamp(Math.round(stateScore + faultScore + raceScore + boundaryBonus - driftPenalty), 10, 96);
      const driftRisk = clamp(Math.round(driftW * 6.5 + (usesMsw ? 6 : 22) - (strictUnhandled ? 8 : 0)), 4, 95);
      const refactorSafety = clamp(Math.round((usesMsw ? 84 : 36) + (strictUnhandled ? 8 : 0) - driftW * 1.2), 15, 95);
      const escapePer10 = Math.max(0.3, Number((((100 - stability) / 100) * 8.4).toFixed(1)));

      uiStabilityVal.textContent = `${stability}%`;
      uiStabilityHint.textContent =
        stability >= 78
          ? 'Экран держит сбои сети и гонки'
          : stability >= 50
          ? 'Есть дыры в обработке ошибок или гонок'
          : 'Только happy path — высокий риск инцидентов';

      driftRiskVal.textContent = `${driftRisk}%`;
      driftRiskHint.textContent =
        driftRisk <= 22
          ? 'Синхронизация с OpenAPI держит моки честными'
          : driftRisk <= 50
          ? 'Пора сверить хендлеры со схемой API'
          : 'Высокий шанс, что тесты живут в выдуманном API';

      escapeBugsVal.textContent = `${escapePer10.toFixed(1)} бага`;
      escapeBugsHint.textContent =
        escapePer10 <= 2
          ? 'Большинство UX-сбоев пойманы до PR'
          : 'Частые зависания кнопок и сломанные ошибки';

      const rows = [
        { label: 'Покрытие состояний UI', val: Math.round((statesN / 5) * 100), note: `${statesN} из 5` },
        { label: 'Устойчивость к сбоям', val: stability, note: `${stability}/100` },
        { label: 'Стойкость к смене HTTP-клиента', val: refactorSafety, note: `${refactorSafety}/100` },
        { label: 'Актуальность контракта', val: 100 - driftRisk, note: `риск ${driftRisk}%` }
      ];

      mswSignalBars.innerHTML = rows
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

      if (!usesMsw) {
        mswVerdict.innerHTML = `<strong>Хрупкий уровень моков:</strong> без MSW вы пропускаете реальный HTTP-клиент, сериализацию и интерцепторы. Перенесите перехват на границу сети и включите <code>onUnhandledRequest: 'error'</code>.`;
      } else if (statesN <= 2 || faultsN <= 1) {
        mswVerdict.innerHTML = `<strong>Неполная матрица состояний:</strong> проверено лишь ${statesN} из 5 состояний экрана. Добавьте через <code>server.use()</code> проверку 422, 500 с разблокировкой кнопки и empty state.`;
      } else if (driftW >= 6) {
        mswVerdict.innerHTML = `<strong>Риск рассинхронизации с бэком:</strong> моки не сверялись со схемой ${driftW} ${pluralRu(driftW, ['неделю', 'недели', 'недель'])} (риск дрейфа ${driftRisk}%). Подключите сгенерированные типы OpenAPI в ответы MSW.`;
      } else {
        mswVerdict.innerHTML = `<strong>Надёжный сетевой контур:</strong> экран защищён на всех 5 состояниях (устойчивость ${stability}%), тесты гонок и отката детерминированы, а риск дрейфа контракта минимален (${driftRisk}%).`;
      }
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [statesInput, faultsInput, raceTestsInput, driftWeeksInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateMswSim();
      });
    });
    [mswBoundaryToggle, strictUnhandledToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateMswSim();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        statesInput.value = p.states;
        faultsInput.value = p.faults;
        raceTestsInput.value = p.races;
        driftWeeksInput.value = p.drift;
        mswBoundaryToggle.checked = p.msw;
        strictUnhandledToggle.checked = p.strict;
        updateMswSim();
      });
    });
    updateMswSim();

    /* 4. Quiz (6 questions, answers spread: 2, 1, 0, 3, 2, 0 -> covers 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Почему перехват сети через MSW надёжнее, чем <code>vi.mock("./api/orders")</code> в тестах формы?',
        options: [
          'Потому что MSW автоматически запускает Docker-контейнер с PostgreSQL.',
          'Потому что MSW работает только для GraphQL и отключает REST.',
          'Потому что код приложения исполняется целиком — включая сериализацию тела, query-параметры, интерцепторы и обработку кодов HTTP.',
          'Потому что MSW запрещает использовать TypeScript в тестах.'
        ],
        answer: 2,
        explanation: 'Мок внутреннего модуля вырезает весь HTTP-слой. MSW перехватывает запрос на границе сети, поэтому ошибки URL, сериализации и обработки статусов ловятся сразу.'
      },
      {
        q: '2. Как детерминированно воспроизвести в Vitest + MSW ситуацию, когда ответ на первый поисковый запрос пришёл позже ответа на второй?',
        options: [
          'Поставить <code>setTimeout(300)</code> для первого запроса и <code>setTimeout(250)</code> для второго.',
          'Вернуть из хендлеров MSW два управляемых промиса (deferred) и в тесте вручную зарезолвить второй раньше первого.',
          'Запустить тест в цикле 50 раз в надежде поймать гонку случайно.',
          'Отключить интернет на CI-раннере во время теста.'
        ],
        answer: 1,
        explanation: 'Управляемые промисы задают точный порядок прихода ответов без таймеров и флейков — тест всегда занимает миллисекунды и воспроизводим на 100%.'
      },
      {
        q: '3. Что произойдёт, если в <code>beforeAll</code> запустить MSW с опцией <code>server.listen({ onUnhandledRequest: "error" })</code>?',
        options: [
          'Любой незарегистрированный HTTP-запрос (например, забытый фоновый вызов аналитики или опечатка в URL) сразу уронит тест с понятной ошибкой.',
          'MSW начнёт пересылать все запросы на продакшен-сервер.',
          'Все тесты с кодами 422 и 500 перестанут работать.',
          'Сервер перестанет сбрасывать хендлеры в <code>afterEach</code>.'
        ],
        answer: 0,
        explanation: 'Строгий режим ловит скрытые запросы и опечатки в путях API. В тихом режиме такие запросы часто вешают тест или маскируют сломанный URL.'
      },
      {
        q: '4. В интерфейсе переключения статуса заказа реализован Optimistic UI. Что именно должен проверить тест отказа сервера?',
        options: [
          'Только то, что при 200 OK статус обновился.',
          'Только то, что на сервер ушёл <code>PATCH</code>-запрос.',
          'Что спиннер крутится не менее 2 секунд.',
          'Что при висящем запросе UI сразу показал новый статус, а после ответа <code>409</code> или <code>500</code> откатил статус к исходному и уведомил пользователя.'
        ],
        answer: 3,
        explanation: 'Главная опасность Optimistic UI — рассинхронизация экрана с базой при отказе сервера. Тест обязан проверить обе фазы: мгновенное обновление и чистый откат.'
      },
      {
        q: '5. Бэкенд-разработчик переименовал поле <code>total_price</code> в <code>total_cents</code>, а фронтенд-тесты на MSW остались зелёными. Как системно закрыть эту слепую зону?',
        options: [
          'Отказаться от MSW и мокать функции компонентов вручную.',
          'Перенести все тесты ошибок 422 и 500 в ручной QA-отдел.',
          'Типизировать ответы хендлеров MSW сгенерированными типами OpenAPI и держать 8–15 сквозных Playwright-тестов против живого бэкенда.',
          'Запретить бэкенду менять названия полей в новых версиях API.'
        ],
        answer: 2,
        explanation: 'OpenAPI-типы в хендлерах ловят дрейф схемы на этапе компиляции TypeScript, а тонкий Playwright E2E проверяет реальную склейку фронта и бэка.'
      },
      {
        q: '6. После ответа <code>500 Internal Server Error</code> от <code>POST /api/orders</code> тест проверил только появление текста ошибки. Какую частую поломку он всё ещё может пропустить?',
        options: [
          'Что кнопка «Оформить заказ» осталась в состоянии <code>disabled</code> (зависший флаг <code>isSubmitting</code>) и пользователь не может повторить отправку.',
          'Что сервер вернул заголовок <code>Content-Type: application/json</code>.',
          'Что в базе данных PostgreSQL создалась новая таблица.',
          'Что цвет рамки ошибки отличается на 1 пиксель.'
        ],
        answer: 0,
        explanation: 'Забытый сброс состояния загрузки после ошибки — один из самых частых багов форм. В тесте на 500 обязательно проверяйте разблокировку кнопки и успешный повторный клик.'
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
