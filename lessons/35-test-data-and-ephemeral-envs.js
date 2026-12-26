window.QA_LESSONS['35-test-data-and-ephemeral-envs'] = {
  lead: 'Половина боли в автотестах и ручной приёмке вызвана не самим кодом, а грязными данными: гигантский SQL-дамп ломает 40 тестов от одной новой колонки, а единственный dev-стенд вечно занят чужой веткой. Разбираем Test Data Builders в Go/TS, безопасную анонимизацию PII и эфемерные preview-стенды на каждый PR.',
  html: `
    <section class="lesson-section">
      <h2 id="static-dump-trap">Почему общий SQL-дамп на 500 строк превращает тесты в болото</h2>
      <p>В начале проекта команда почти всегда заводит один файл <code>testdata/seed.sql</code>. Сначала там три пользователя и пять заказов. Через год в файле уже 600 строк, и половина тестов неявно рассчитывает на то, что «у пользователя <code>id=42</code> ровно два неоплаченных счёта и активная подписка Pro».</p>
      <p>Как только приходит задача добавить обязательную колонку <code>tax_region NOT NULL</code> или поменять тариф пользователю <code>42</code> ради нового теста, падают 27 старых тестов в совершенно других пакетах. Чтобы понять, почему упал <code>TestRefund_ExpiredOrder</code>, инженер вынужден ползать по чужому дампу и гадать, какое из 14 полей таблицы вообще имело значение для этого сценария.</p>
      <p>Та же беда происходит со стендами. Один общий <code>dev</code>-сервер на шестерых разработчиков превращается в очередь в чате: «кто сейчас на деве, можно я выкачу миграцию?». В результате свою фичу проверяют глазами только на <code>localhost</code> или не проверяют вовсе.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Два главных врага поддерживаемых тестов</div>
        <p><strong>1. Неявные общие фикстуры (Mystery Guest):</strong> тест ссылается на данные, созданные в другом файле, поэтому из кода теста непонятна причина его успеха или падения. <strong>2. Общее мутабельное окружение:</strong> два параллельных прогона или два разработчика меняют одни и те же строки БД и устраивают взаимные флейки.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="test-data-architecture">Архитектура чистых тестовых данных и изоляции стендов</h2>
      <p>Надёжный контур держится на простом правиле: <strong>каждый тест сам создаёт минимальный набор данных, нужный именно ему, и сам за собой убирает</strong> — а для ручной и E2E-проверки на каждый PR поднимается изолированный временный стенд с автоматическим удалением.</p>

      <div class="widget-card" id="dataFlowWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Жизненный цикл тестовых данных и эфемерных стендов</div>
            <div class="widget-subtitle">Кликните по любому узлу (или выберите клавишей Enter), чтобы увидеть практику и защиту от сбоев</div>
          </div>
          <span class="badge badge-cobalt">Isolated Data · Ephemeral PR</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 246" role="img" aria-label="Шесть компонентов архитектуры тестовых данных и эфемерных стендов">
              <defs>
                <marker id="qa35Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="366" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">ДАННЫЕ В АВТОТЕСТАХ (GO / TS / E2E)</text>

              <rect x="396" y="14" width="370" height="218" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="410" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">БЕЗОПАСНОСТЬ PII И PREVIEW-СТЕНДЫ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="184" y1="84" x2="206" y2="84" marker-end="url(#qa35Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="146" marker-end="url(#qa35Arrow)" />
                <line class="svg-arrow" x1="364" y1="178" x2="412" y2="84" marker-end="url(#qa35Arrow)" />
                <line class="svg-arrow" x1="572" y1="84" x2="594" y2="84" marker-end="url(#qa35Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="146" marker-end="url(#qa35Arrow)" />
              </g>

              <g class="svg-node active" data-node="builders" tabindex="0">
                <rect x="28" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="106" y="80" text-anchor="middle">1. Data Builders</text>
                <text class="node-sub" x="106" y="99" text-anchor="middle">Functional Options (Go)</text>
              </g>

              <g class="svg-node" data-node="isolation" tabindex="0">
                <rect x="208" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="286" y="80" text-anchor="middle">2. Изоляция БД</text>
                <text class="node-sub" x="286" y="99" text-anchor="middle">уникальные ID · схемы</text>
              </g>

              <g class="svg-node" data-node="apiseed" tabindex="0">
                <rect x="28" y="148" width="336" height="64" rx="10" />
                <text class="node-label" x="196" y="176" text-anchor="middle">3. API-сидинг для Playwright E2E</text>
                <text class="node-sub" x="196" y="195" text-anchor="middle">fixture → POST /test/seed → уникальный юзер</text>
              </g>

              <g class="svg-node" data-node="pii" tabindex="0">
                <rect x="414" y="52" width="158" height="64" rx="10" />
                <text class="node-label" x="493" y="80" text-anchor="middle">4. Маскировка PII</text>
                <text class="node-sub" x="493" y="99" text-anchor="middle">детерминированный хэш</text>
              </g>

              <g class="svg-node" data-node="ephemeral" tabindex="0">
                <rect x="596" y="52" width="156" height="64" rx="10" />
                <text class="node-label" x="674" y="80" text-anchor="middle">5. PR Preview Env</text>
                <text class="node-sub" x="674" y="99" text-anchor="middle">pr-418.dev · DB branch</text>
              </g>

              <g class="svg-node" data-node="teardown" tabindex="0">
                <rect x="414" y="148" width="338" height="64" rx="10" />
                <text class="node-label" x="583" y="176" text-anchor="middle">6. Auto-Teardown и TTL-уборка</text>
                <text class="node-sub" x="583" y="195" text-anchor="middle">merge / close PR → удаление namespace за 30 с</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="dataFlowInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="functional-options-go">Test Data Builders на Go Functional Options и фабрики в TS</h2>
      <p>Паттерн <strong>Test Data Builder</strong> (Нэт Прайс) решает сразу две задачи: заполняет все обязательные поля таблицы разумными дефолтами в одном месте и выпячивает в самом тесте только те 1–2 поля, которые важны для конкретного сценария. Когда в таблице <code>orders</code> появляется новая колонка <code>tax_region NOT NULL</code>, вы правите <strong>ровно одну функцию-билдер</strong>, а все 80 тестов продолжают компилироваться и работать.</p>
      <p>В Go самый чистый способ оформить билдер — <strong>Functional Options</strong> с генерацией уникальных идентификаторов на каждый вызов, чтобы параллельные тесты (<code>t.Parallel()</code>) никогда не бились об уникальные индексы email или номера заказа:</p>

      <pre><code>// testkit/order_builder.go
package testkit

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderOpt func(*OrderSeed)

type OrderSeed struct {
	ID          uuid.UUID
	UserID      uuid.UUID
	Status      string
	AmountCents int64
	Currency    string
	TaxRegion   string
	CreatedAt   time.Time
}

func WithStatus(status string) OrderOpt {
	return func(o *OrderSeed) { o.Status = status }
}

func WithAmount(cents int64, currency string) OrderOpt {
	return func(o *OrderSeed) {
		o.AmountCents = cents
		o.Currency = currency
	}
}

func WithCreatedAt(ts time.Time) OrderOpt {
	return func(o *OrderSeed) { o.CreatedAt = ts }
}

func MustCreateOrder(t *testing.T, pool *pgxpool.Pool, opts ...OrderOpt) OrderSeed {
	t.Helper()
	seed := OrderSeed{
		ID:          uuid.New(),
		UserID:      MustCreateUser(t, pool).ID,
		Status:      "pending",
		AmountCents: 15000,
		Currency:    "RUB",
		TaxRegion:   "RU-MOW",
		CreatedAt:   time.Now().UTC(),
	}
	for _, opt := range opts {
		opt(&seed)
	}

	ctx := context.Background()
	_, err := pool.Exec(ctx,
		"INSERT INTO orders (id, user_id, status, amount_cents, currency, tax_region, created_at) "+
			"VALUES ($1, $2, $3, $4, $5, $6, $7)",
		seed.ID, seed.UserID, seed.Status, seed.AmountCents, seed.Currency, seed.TaxRegion, seed.CreatedAt,
	)
	if err != nil {
		t.Fatalf("seed order %s: %v", seed.ID, err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM orders WHERE id = $1", seed.ID)
	})
	return seed
}

// В самом тесте видна только суть бизнес-правила:
func TestCancelOrder_RejectsShipped(t *testing.T) {
	t.Parallel()
	order := testkit.MustCreateOrder(t, testPool, testkit.WithStatus("shipped"))
	err := svc.Cancel(context.Background(), order.UserID, order.ID)
	if !errors.Is(err, domain.ErrCannotCancelShipped) {
		t.Fatalf("got %v, want ErrCannotCancelShipped", err)
	}
}</code></pre>

      <p>На фронтенде (Vitest + MSW + Playwright) работает тот же принцип — короткая фабрика с переопределением нужных полей и счётчиком уникальности:</p>

      <pre><code>// web/src/test/factories/invoice.ts
let seq = 1;

export function makeInvoice(overrides: Partial&lt;Invoice&gt; = {}): Invoice {
  const id = seq++;
  return {
    id: 'inv-' + id,
    number: 'INV-2026-' + String(id).padStart(4, '0'),
    status: 'unpaid',
    totalCents: 49000,
    currency: 'RUB',
    dueDate: '2026-06-15',
    ...overrides
  };
}

// Тест сразу показывает, какое условие проверяется:
const overdue = makeInvoice({ status: 'overdue', totalCents: 0 });</code></pre>

      <p>Сравните такой вызов с 40 строками JSON-объекта в теле каждого теста: читатель за две секунды понимает, что тест проверяет просроченный счёт с нулевой суммой, а добавление нового обязательного поля в интерфейс <code>Invoice</code> чинится в одном файле.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ephemeral-preview-envs">Анонимизация PII и эфемерные preview-стенды на PR</h2>
      <p>Иногда синтетических билдеров недостаточно: нужно проверить миграцию или сложный отчёт на распределении данных, близком к продакшену (перекосы кардинальности, длинные названия, редкие комбинации статусов). Копировать сырой дамп прода на dev-стенд или ноутбук нельзя — это прямая утечка персональных данных (PII), платёжных токенов и риск реальной рассылки писем клиентам с тестового стенда.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Категория данных</th>
              <th>Что делать при копировании в staging/preview</th>
              <th>Почему это обязательно</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Email, телефон, ФИО</strong></td>
              <td>Детерминированная псевдонимизация: <code>user_4812@example.test</code>, фиктивный диапазон <code>+7900...</code></td>
              <td>Сохраняет уникальность и связи JOIN, но полностью убирает PII и риск случайной отправки реальному клиенту.</td>
            </tr>
            <tr>
              <td><strong>Токены, ключи API, сессии</strong></td>
              <td>Полное обнуление (<code>NULL</code> или замена на случайный невалидный хэш)</td>
              <td>Иначе тестовый воркер начнёт стучаться в реальные платёжные шлюзы и вебхуки партнёров с боевыми ключами.</td>
            </tr>
            <tr>
              <td><strong>Свободный текст / комментарии</strong></td>
              <td>Замена на синтетический текст той же длины или шаблонные строки</td>
              <td>Пользователи часто пишут паспортные данные и номера карт прямо в поле «Комментарий курьеру».</td>
            </tr>
            <tr>
              <td><strong>Суммы, статусы, даты, объёмы</strong></td>
              <td>Оставлять без искажения распределения (или с небольшим шумом ±5%)</td>
              <td>Именно распределение и объём нужны планировщику PostgreSQL, чтобы поймать медленный Seq Scan до прода.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Второй шаг к автономной работе без QA — <strong>эфемерный preview-стенд на каждый PR</strong>. При открытии ветки CI поднимает изолированный namespace в Kubernetes (или пару контейнеров с отдельной веткой БД в Neon/PostgreSQL-шаблоне), накатывает миграции ветки, публикует URL вида <code>https://pr-418.preview.internal</code> прямо в комментарий к PR, а после мержа или закрытия ветки удаляет ресурсы автоматически.</p>

      <pre><code># .github/workflows/preview-env.yml
name: Ephemeral PR Preview
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]

jobs:
  preview-up:
    if: github.event.action != 'closed'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy isolated namespace pr-\${{ github.event.number }}
        run: |
          helm upgrade --install pr-\${{ github.event.number }} ./deploy/chart \\
            --namespace pr-\${{ github.event.number }} --create-namespace \\
            --set image.tag=pr-\${{ github.sha }} \\
            --set db.mode=ephemeral-seed \\
            --set ingress.host=pr-\${{ github.event.number }}.preview.internal \\
            --wait --timeout=4m
      - name: Run Playwright Smoke against live preview
        run: BASE_URL=https://pr-\${{ github.event.number }}.preview.internal npx playwright test --grep @smoke

  preview-down:
    if: github.event.action == 'closed'
    runs-on: ubuntu-latest
    steps:
      - name: Teardown namespace pr-\${{ github.event.number }}
        run: kubectl delete namespace pr-\${{ github.event.number }} --ignore-not-found=true --wait=false</code></pre>

      <p>Плюсы ощущаются в первый же день: вы открываете ссылку прямо из PR, за 5 минут проводите ручную проверку глазами пользователя на реальном HTTPS-домене, а менеджер или дизайнер может посмотреть фичу без поднятия Docker у себя на ноутбуке. Чтобы забытые ветки не съедали бюджет кластера, добавьте ночной cron-скрипт, который удаляет preview-неймспейсы без обновлений старше 72 часов.</p>
    </section>

    <section class="lesson-section">
      <h2 id="env-strategy-lab">Лаборатория: симулятор стратегии данных и стендов</h2>
      <p>Сравните, во сколько команде обходится общий SQL-дамп и единственный dev-стенд по сравнению с билдерами и эфемерными preview-окружениями. Покрутите интенсивность PR и частоту изменений схемы БД.</p>

      <div class="widget-card" id="envCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор издержек на тестовые данные и окружения</div>
            <div class="widget-subtitle">Оценка потерянных часов на починку фикстур, очереди на стенд и риска утечки PII</div>
          </div>
          <span class="badge badge-accent">Data &amp; Env Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="envPresets">
            <button type="button" class="preset-btn active" data-preset="shared-dev-dump">Общий dev + SQL-дамп</button>
            <button type="button" class="preset-btn" data-preset="local-builders-only">Билдеры, но 1 общий dev</button>
            <button type="button" class="preset-btn" data-preset="ephemeral-pr">Билдеры + Ephemeral PR</button>
            <button type="button" class="preset-btn" data-preset="prod-clone-masked">Высокий темп + PII-маскинг</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Активных PR в день в команде</span>
                <span class="calc-field-val" id="prDayVal">10</span>
              </span>
              <input type="range" id="prDayInput" min="2" max="30" step="2" value="10" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Изменений схемы БД (миграций) в месяц</span>
                <span class="calc-field-val" id="migMonthVal">12</span>
              </span>
              <input type="range" id="migMonthInput" min="2" max="40" step="2" value="12" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>E2E-тестов, использующих тестовые аккаунты</span>
                <span class="calc-field-val" id="e2eAccVal">25</span>
              </span>
              <input type="range" id="e2eAccInput" min="5" max="60" step="5" value="25" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Среднее время жизни PR до мержа (часы)</span>
                <span class="calc-field-val" id="prLifeVal">16</span>
              </span>
              <input type="range" id="prLifeInput" min="2" max="48" step="2" value="16" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="builderToggle" />
              <span>Test Data Builders (Functional Options / фабрики) вместо SQL-дампа</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="ephemeralToggle" />
              <span>Эфемерный Preview-стенд на PR (с TTL-уборкой)</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="piiToggle" />
              <span>Автоматическая маскировка PII + запрет сырых дампов прода</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Потери на правку фикстур</div>
              <div class="metric-value" id="fixHoursVal">18.0 ч/мес</div>
              <div class="metric-hint" id="fixHoursHint">При смене схемы БД</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Ожидание / конфликты стенда</div>
              <div class="metric-value" id="queueHoursVal">24.0 ч/мес</div>
              <div class="metric-hint" id="queueHoursHint">Очередь в dev и флейки данных</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Риск инцидента с PII</div>
              <div class="metric-value" id="piiRiskVal">Высокий</div>
              <div class="metric-hint" id="piiRiskHint">Сырые копии или токены</div>
            </div>
          </div>

          <div class="bar-rows" id="envBars"></div>
          <div class="calc-verdict" id="envVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="data-pitfalls-tabs">Четыре типовых сбоя тестовых данных и как их закрывать</h2>
      <p>Переключите вкладки ниже, чтобы увидеть конкретную причину сбоя и короткий рецепт, который работает в Go и TypeScript.</p>

      <div class="widget-card" id="dataPitfallsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Разбор четырёх аварий с тестовыми данными</div>
            <div class="widget-subtitle">Симптом → корень проблемы → инженерное решение</div>
          </div>
          <span class="badge badge-violet">4 сценария</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="notnull">Новая NOT NULL колонка</button>
            <button type="button" class="tab-btn" data-tab="sharedacc">Гонка на общем аккаунте</button>
            <button type="button" class="tab-btn" data-tab="piileak">Утечка PII из прода</button>
            <button type="button" class="tab-btn" data-tab="zombie">Зомби-стенды в облаке</button>
          </div>

          <div class="tab-panel active" data-panel="notnull">
            <p><strong>Симптом:</strong> добавили обязательное поле <code>country_code</code> в таблицу <code>customers</code> — в CI упали 46 тестов в восьми пакетах с ошибкой <code>null value in column violates not-null constraint</code>.</p>
            <p><strong>Корень:</strong> тесты вставляли сырые <code>INSERT</code> напрямую или опирались на три разных устаревших SQL-дампа.</p>
            <p><strong>Решение:</strong> единый пакет <code>testkit</code> с билдером <code>MustCreateCustomer(t, pool, opts...)</code>. Новое поле добавляется с дефолтом в одном месте за 2 минуты, а старые тесты не трогаются.</p>
          </div>

          <div class="tab-panel" data-panel="sharedacc">
            <p><strong>Симптом:</strong> Playwright-тест «Смена тарифа» проходит локально, но в CI при 4 шардах падает на каждом третьем запуске с ошибкой «ожидался тариф Free, получен Pro».</p>
            <p><strong>Корень:</strong> оба параллельных теста логинятся под одним общим <code>qa@company.test</code> и перетирают друг другу подписку.</p>
            <p><strong>Решение:</strong> фикстура Playwright перед тестом создаёт уникального пользователя через внутренний сид-эндпоинт <code>POST /internal/test/seed</code> (включённый только при <code>APP_ENV=test</code>) или через SQL-хелпер, и отдаёт тесту изолированный <code>storageState</code>.</p>
          </div>

          <div class="tab-panel" data-panel="piileak">
            <p><strong>Симптом:</strong> на preview-стенде с ночным дампом прода запустили крон напоминаний об оплате — 1 400 реальных клиентов получили тестовые письма с кривой ссылкой <code>pr-209.preview.internal</code>.</p>
            <p><strong>Корень:</strong> скопировали реальные email-адреса и не отключили/не перенаправили исходящий SMTP/webhook-адаптер.</p>
            <p><strong>Решение:</strong> два независимых барьера: 1) при подготовке дампа все email переписываются на <code>*@example.test</code>, а ключи интеграций затираются; 2) на всех не-продакшен окружениях почтовый и SMS-транспорт жёстко указывает на локальный Mailpit / sink-сервис.</p>
          </div>

          <div class="tab-panel" data-panel="zombie">
            <p><strong>Симптом:</strong> через два месяца после запуска эфемерных стендов счёт за облако вырос на $1 800 — в кластере висели 64 забытых неймспейса от черновых веток и зависших PR.</p>
            <p><strong>Корень:</strong> удаление было привязано только к хуку закрытия PR, но часть PR оставались открытыми неделями, а при сбое workflow cleanup не повторялся.</p>
            <p><strong>Решение:</strong> аннотация <code>expires-at</code> на каждый preview-неймспейс + ночная джоба-сборщик мусора, которая гасит стенды старше 72 часов без свежих коммитов и масштабирует реплики в 0 на ночь.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Выберите практику, которая сохраняет изоляцию тестов и не создаёт скрытых мин при росте проекта.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 15 минут: перепишите один общий SQL-дамп на Builder</div>
        <p>Выберите в вашем репозитории главную бизнес-сущность (<code>Order</code>, <code>User</code>, <code>Invoice</code> или <code>Shipment</code>) и напишите для неё один билдер с Functional Options (Go) или фабрику с <code>Partial&lt;T&gt;</code> (TS), которая генерирует уникальные ID и регистрирует автоочистку в <code>t.Cleanup</code>. Переведите на неё два существующих теста и сравните, сколько лишних строк исчезло.</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Nat Pryce — «Test Data Builders: an alternative to the Object Mother pattern»</strong> — оригинальная серия статей о том, как избавиться от хрупких общих фикстур.</li>
        <li><strong>Steve Freeman, Nat Pryce — «Growing Object-Oriented Software, Guided by Tests» (Addison-Wesley, 2009), глава 22</strong> — системный взгляд на читаемость тестовых данных и борьбу с «Mystery Guest».</li>
        <li><strong>Gerard Meszaros — «xUnit Test Patterns»</strong> — каталог паттернов и антипаттернов управления фикстурами (Fresh Fixture vs Shared Fixture).</li>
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

    /* 1. Interactive Data & Env Diagram */
    const nodes = {
      builders: {
        title: '1. Test Data Builders (Functional Options / TS Factories)',
        badge: 'Единая точка правды',
        desc: 'Билдер задаёт валидные дефолты для всех обязательных полей сущности и позволяет тесту переопределить только 1–2 поля, которые относятся к проверяемому бизнес-правилу.',
        leftLabel: 'Главный плюс',
        leftVal: 'При добавлении обязательной колонки в БД вы правите один билдер, а не 50 тестовых файлов.',
        rightLabel: 'Чего избегать',
        rightVal: 'Не прячьте бизнес-условия теста в дефолты билдера: всё, на что опирается assert, должно быть явно передано опцией.'
      },
      isolation: {
        title: '2. Изоляция на уровне теста (уникальные ID и схемы)',
        badge: 'Без конфликтов при t.Parallel()',
        desc: 'Каждый тест генерирует свежие UUID, уникальные email/телефоны и чистит созданные записи через t.Cleanup (либо бежит в отдельной схеме/транзакции).',
        leftLabel: 'Почему это важно',
        leftVal: 'Тесты можно запускать в любом порядке (-shuffle=on) и в 8 потоков без случайных ошибок UNIQUE violation.',
        rightLabel: 'Частая ошибка',
        rightVal: 'Хардкодить фиксированные ID вроде user_id=1 или email="test@test.ru" в двух разных файлах.'
      },
      apiseed: {
        title: '3. API-сидинг для Playwright E2E',
        badge: 'Быстрая подготовка стейта',
        desc: 'Вместо того чтобы каждый браузерный тест 20 секунд кликал форму регистрации и создания заказа, Playwright-фикстура создаёт готового уникального пользователя через быстрый тестовый API-вызов за 80 мс.',
        leftLabel: 'Где проверяем саму регистрацию',
        leftVal: 'В одном выделенном E2E-тесте на регистрацию; остальные 12 сценариев стартуют сразу с нужного экрана.',
        rightLabel: 'Безопасность',
        rightVal: 'Тестовый сид-эндпоинт регистрируется в роутере строго под флагом не-продакшен окружения и вырезан в prod-конфиге.'
      },
      pii: {
        title: '4. Детерминированная маскировка PII',
        badge: 'Защита клиентов и GDPR',
        desc: 'Если для нагрузочного или миграционного стенда нужен реалистичный срез базы, скрипт анонимизации прогоняется в изолированном пайплайне до выдачи дампа: стирает токены, подменяет email/телефоны и очищает комментарии.',
        leftLabel: 'Двойная страховка',
        leftVal: 'На всех тестовых стендах исходящие почта, SMS и вебхуки жёстко заведены на локальный Mailpit/заглушку.',
        rightLabel: 'Что сохраняем',
        rightVal: 'Объём строк, распределение статусов и индексы — именно они нужны для проверки планов запросов EXPLAIN.'
      },
      ephemeral: {
        title: '5. Эфемерный PR Preview-стенд',
        badge: 'Свой стенд на каждую ветку',
        desc: 'На каждый открытый PR автоматически разворачивается лёгкий стенд с миграциями ветки и ссылкой в комментарии PR. Никто не ждёт очереди на общий dev и не ломает коллегам ручную проверку.',
        leftLabel: 'Как ускорить старт',
        leftVal: 'Используйте лёгкий образ, копирование шаблона БД (DB branching / template DB) и минимальный сид на 20 сущностей.',
        rightLabel: 'Когда окупается',
        rightVal: 'Уже в команде из 3–4 инженеров, когда задачи включают одновременно бэкенд, миграции и веб-интерфейс.'
      },
      teardown: {
        title: '6. Auto-Teardown и TTL-сборка мусора',
        badge: 'Контроль стоимости облака',
        desc: 'Стенд обязан исчезать при закрытии или мерже PR, а ночной сборщик удаляет забытые неймспейсы старше 72 часов и усыпляет preview-поды в нерабочее время.',
        leftLabel: 'Цена без уборки',
        leftVal: 'Забытые PR-стенды за пару месяцев легко удваивают счёт за dev-кластер.',
        rightLabel: 'Простое правило',
        rightVal: 'У каждого эфемерного ресурса есть метка expires-at и владелец (автор PR).'
      }
    };

    const inspectorEl = rootEl.querySelector('#dataFlowInspector');
    const svgNodes = rootEl.querySelectorAll('#dataFlowWidget .svg-node');

    function selectNode(key) {
      const d = nodes[key] || nodes.builders;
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
      n.addEventListener('click', () => selectNode(n.dataset.node));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectNode(n.dataset.node);
        }
      });
    });
    selectNode('builders');

    /* 2. Interactive Data & Env Strategy Simulator */
    const presets = {
      'shared-dev-dump': { prDay: 10, migMonth: 12, e2eAcc: 25, prLife: 16, builders: false, ephemeral: false, pii: false },
      'local-builders-only': { prDay: 12, migMonth: 14, e2eAcc: 20, prLife: 12, builders: true, ephemeral: false, pii: true },
      'ephemeral-pr': { prDay: 14, migMonth: 16, e2eAcc: 15, prLife: 10, builders: true, ephemeral: true, pii: true },
      'prod-clone-masked': { prDay: 24, migMonth: 28, e2eAcc: 35, prLife: 8, builders: true, ephemeral: true, pii: true }
    };

    const prDayInput = rootEl.querySelector('#prDayInput');
    const migMonthInput = rootEl.querySelector('#migMonthInput');
    const e2eAccInput = rootEl.querySelector('#e2eAccInput');
    const prLifeInput = rootEl.querySelector('#prLifeInput');
    const builderToggle = rootEl.querySelector('#builderToggle');
    const ephemeralToggle = rootEl.querySelector('#ephemeralToggle');
    const piiToggle = rootEl.querySelector('#piiToggle');

    const prDayVal = rootEl.querySelector('#prDayVal');
    const migMonthVal = rootEl.querySelector('#migMonthVal');
    const e2eAccVal = rootEl.querySelector('#e2eAccVal');
    const prLifeVal = rootEl.querySelector('#prLifeVal');

    const fixHoursVal = rootEl.querySelector('#fixHoursVal');
    const fixHoursHint = rootEl.querySelector('#fixHoursHint');
    const queueHoursVal = rootEl.querySelector('#queueHoursVal');
    const queueHoursHint = rootEl.querySelector('#queueHoursHint');
    const piiRiskVal = rootEl.querySelector('#piiRiskVal');
    const piiRiskHint = rootEl.querySelector('#piiRiskHint');
    const barsEl = rootEl.querySelector('#envBars');
    const verdictEl = rootEl.querySelector('#envVerdict');
    const presetBtns = rootEl.querySelectorAll('#envPresets .preset-btn');

    function updateEnvCalc() {
      const prDay = Number(prDayInput.value);
      const migMonth = Number(migMonthInput.value);
      const e2eAcc = Number(e2eAccInput.value);
      const prLife = Number(prLifeInput.value);
      const hasBuilders = builderToggle.checked;
      const hasEphemeral = ephemeralToggle.checked;
      const hasPii = piiToggle.checked;

      prDayVal.textContent = `${prDay} PR/день`;
      migMonthVal.textContent = `${migMonth} ${pluralRu(migMonth, ['миграция', 'миграции', 'миграций'])}`;
      e2eAccVal.textContent = `${e2eAcc} ${pluralRu(e2eAcc, ['тест', 'теста', 'тестов'])}`;
      prLifeVal.textContent = `${prLife} ${pluralRu(prLife, ['час', 'часа', 'часов'])}`;

      const fixHours = hasBuilders
        ? migMonth * 0.25 + e2eAcc * 0.04
        : migMonth * 1.45 + e2eAcc * 0.16;

      const envContention = hasEphemeral
        ? prDay * 0.12 + (prLife > 24 ? 2.5 : 0.8)
        : prDay * 1.9 + e2eAcc * 0.28 + migMonth * 0.35;

      const activeEnvs = hasEphemeral ? Math.max(1, Math.round((prDay * prLife) / 24)) : 1;

      fixHoursVal.textContent = `${fixHours.toFixed(1)} ч/мес`;
      fixHoursHint.textContent = hasBuilders
        ? 'Правка 1 билдера на миграцию'
        : 'Ручная чистка SQL-дампов и копипасты';

      queueHoursVal.textContent = `${envContention.toFixed(1)} ч/мес`;
      queueHoursHint.textContent = hasEphemeral
        ? `~${activeEnvs} ${pluralRu(activeEnvs, ['активный стенд', 'активных стенда', 'активных стендов'])} в пике`
        : 'Очередь в общий dev и гонки стейта';

      piiRiskVal.textContent = hasPii ? 'Низкий' : 'Критический';
      piiRiskHint.textContent = hasPii
        ? 'Синтетика + маскировка + sink почты'
        : 'Риск утечки PII и писем клиентам';

      const stabilityScore = Math.max(
        15,
        Math.min(98, Math.round((hasBuilders ? 42 : 12) + (hasEphemeral ? 38 : 10) + (hasPii ? 18 : 0) - (prLife > 30 ? 8 : 0)))
      );
      const maintScore = Math.max(10, Math.min(98, Math.round(100 - fixHours * 1.8)));
      const speedScore = Math.max(10, Math.min(98, Math.round(100 - envContention * 1.6)));
      const secScore = hasPii ? 94 : 22;

      const rows = [
        { label: 'Лёгкость поддержки', val: maintScore, note: `${fixHours.toFixed(1)} ч/мес` },
        { label: 'Свобода от очередей', val: speedScore, note: `${envContention.toFixed(1)} ч/мес` },
        { label: 'Безопасность PII', val: secScore, note: hasPii ? 'Защищено' : 'Уязвимо' },
        { label: 'Итоговая зрелость', val: stabilityScore, note: `${stabilityScore}/100` }
      ];

      barsEl.innerHTML = rows
        .map((r) => {
          const cls = r.val >= 72 ? 'bar-fill-ok' : r.val >= 45 ? 'bar-fill-warn' : 'bar-fill-bad';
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
      if (!hasPii) {
        verdict = `<strong>Срочный блокер безопасности:</strong> при отсутствии маскировки PII и почтового sink-адаптера любой тестовый стенд может слить данные или разослать письма живым клиентам. Закройте это первым шагом.`;
      } else if (hasBuilders && hasEphemeral) {
        verdict = `<strong>Зрелый контур (${stabilityScore}/100):</strong> суммарные потери на данные и стенды падают до ${(fixHours + envContention).toFixed(1)} ч/мес. При ~${activeEnvs} ${pluralRu(activeEnvs, ['одновременном стенде', 'одновременных стендах', 'одновременных стендах'])} обязательно держите ночной TTL-сборщик мусора.`;
      } else if (!hasBuilders) {
        verdict = `<strong>Дампы тормозят разработку:</strong> при ${migMonth} ${pluralRu(migMonth, ['миграции', 'миграциях', 'миграциях'])} в месяц команда теряет ~${fixHours.toFixed(1)} ч только на починку фикстур. Перевод ключевых сущностей на Functional Options окупится за один спринт.`;
      } else {
        verdict = `<strong>Узкое место — общий dev-стенд:</strong> билдеры уже держат автотесты чистыми, но при ${prDay} PR/день очередь и конфликты на одном стенде сжигают ~${envContention.toFixed(1)} ч/мес. Внедрение эфемерных PR-стендов снимет это ограничение.`;
      }
      verdictEl.innerHTML = verdict;
    }

    function clearPresets() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [prDayInput, migMonthInput, e2eAccInput, prLifeInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresets();
        updateEnvCalc();
      });
    });
    [builderToggle, ephemeralToggle, piiToggle].forEach((el) => {
      el.addEventListener('change', () => {
        clearPresets();
        updateEnvCalc();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        prDayInput.value = p.prDay;
        migMonthInput.value = p.migMonth;
        e2eAccInput.value = p.e2eAcc;
        prLifeInput.value = p.prLife;
        builderToggle.checked = p.builders;
        ephemeralToggle.checked = p.ephemeral;
        piiToggle.checked = p.pii;
        updateEnvCalc();
      });
    });
    updateEnvCalc();

    /* 3. Tabs (4 Data Pitfalls) */
    const tabBtns = rootEl.querySelectorAll('#dataPitfallsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#dataPitfallsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Quiz (6 questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. Вы добавили обязательную колонку <code>tax_region NOT NULL</code> в таблицу <code>orders</code>. В каком подходе к тестовым данным придётся поправить ровно одно место вместо десятков тестов?',
        options: [
          'Когда каждый тест хранит свой локальный JSON/SQL файл с полной копией всех колонок.',
          'Когда тесты создают заказы через общий Test Data Builder с Functional Options и разумным дефолтом для новых полей.',
          'Когда в каждом тесте используется общий дамп с жёсткими ID 1..50.',
          'Когда проверка ограничений <code>NOT NULL</code> отключена в тестовой БД.'
        ],
        answer: 1,
        explanation: 'Test Data Builder инкапсулирует дефолты схемы в одном месте. Тесты указывают только значимые для сценария опции и спокойно переживают эволюцию таблицы.'
      },
      {
        q: '2. В тесте <code>TestDiscount_VIPUser</code> билдер <code>MustCreateUser(t, pool)</code> по умолчанию создаёт пользователя со статусом <code>vip</code>, поэтому в самом тесте статус нигде не упоминается. Почему это плохая практика?',
        options: [
          'Потому что Go не поддерживает значения по умолчанию в структурах.',
          'Потому что это замедляет работу PostgreSQL.',
          'Потому что такие тесты нельзя запускать в CI.',
          'Скрывается причина прохождения теста (Mystery Guest): если завтра дефолт сменят на <code>regular</code>, тест сломается, а читатель даже не увидит, что сценарий проверял именно VIP.'
        ],
        answer: 3,
        explanation: 'Всё, от чего зависит проверяемое правило, должно быть передано в билдер явно (например, WithTier("vip")). Дефолты предназначены только для неважных полей.'
      },
      {
        q: '3. Для проверки новой миграции на реалистичном объёме данных команда сняла копию прод-БД на preview-стенд. Какую пару защитных мер нужно применить до запуска сервиса на этой базе?',
        options: [
          'Детерминированная маскировка PII (email/телефоны/комментарии), затирание боевых токенов/ключей и жёсткий перевод почты/SMS/вебхуков на локальный sink-сервис.',
          'Достаточно закрыть preview-стенд паролем Basic Auth.',
          'Достаточно удалить таблицу <code>migrations</code> и оставить остальные данные как есть.',
          'Достаточно переименовать базу данных из <code>prod</code> в <code>staging</code>.'
        ],
        answer: 0,
        explanation: 'Basic Auth не мешает фоновому воркеру разослать реальные письма клиентам или дёрнуть боевой платёжный вебхук по скопированным ключам. Нужны и очистка данных, и изоляция исходящего транспорта.'
      },
      {
        q: '4. Четыре шарда Playwright в CI периодически падают на случайных тестах, потому что все они работают под одним предсозданным тестовым аккаунтом <code>demo@app.test</code>. Как вылечить проблему в корне?',
        options: [
          'Убрать шардирование и гонять все тесты строго в один поток.',
          'Добавить <code>waitForTimeout(5000)</code> в начало каждого теста.',
          'Создавать изолированного уникального пользователя под каждый тест через быстрый API/DB-сидинг в фикстуре Playwright.',
          'Разрешить до 10 автоматических ретраев в конфиге Playwright.'
        ],
        answer: 2,
        explanation: 'Общий мутабельный аккаунт гарантирует гонки при параллельном запуске. Уникальные данные на каждый тест убирают взаимное влияние без замедления CI.'
      },
      {
        q: '5. После внедрения эфемерных preview-стендов на каждый PR через месяц облачный счёт резко вырос. Какой механизм забыли добавить при запуске?',
        options: [
          'Отключение кэширования Docker-образов.',
          'Переход обратно на один общий dev-стенд для всей компании.',
          'Увеличение CPU на каждом preview-поде.',
          'Автоматическое удаление стенда при закрытии/мерже PR плюс ночной TTL-сборщик мусора для забытых открытых веток.'
        ],
        answer: 3,
        explanation: 'Одного хука на закрытие PR недостаточно: зависшие черновики и упавшие cleanup-джобы копят зомби-окружения. Метка expires-at и ночной TTL-сборщик держат бюджет под контролем.'
      },
      {
        q: '6. Зачем в Go-билдере <code>MustCreateOrder(t, pool, opts...)</code> первой строкой ставить <code>t.Helper()</code> и регистрировать удаление в <code>t.Cleanup(...)</code>?',
        options: [
          'Чтобы Go пропустил этот тест при запуске с флагом <code>-short</code>.',
          '<code>t.Helper()</code> показывает в ошибке точную строку вызывающего теста, а <code>t.Cleanup</code> гарантированно убирает записи даже при падении или <code>t.Fatal</code>.',
          'Чтобы отключить race detector внутри функции-хелпера.',
          'Без <code>t.Helper()</code> компилятор запрещает передавать <code>*pgxpool.Pool</code>.'
        ],
        answer: 1,
        explanation: 'С t.Helper() стек падения сразу указывает на проблемный тест, а t.Cleanup срабатывает в LIFO-порядке после завершения теста и всех его подтестов, не оставляя мусора в БД.'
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
