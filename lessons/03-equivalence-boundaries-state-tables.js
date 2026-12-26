window.QA_LESSONS['03-equivalence-boundaries-state-tables'] = {
  lead: 'Большинство логических багов прячется не в середине диапазона, а ровно на границе условия, в редкой комбинации флагов и в запрещённом переходе статуса. Разбираем четыре классические техники тест-дизайна, которые за 15 минут превращают размытое ТЗ в компактную матрицу table-driven тестов.',
  html: `
    <section class="lesson-section">
      <h2 id="why-ad-hoc-misses-bugs">Почему случайные примеры пропускают реальные баги</h2>
      <p>Когда разработчик или ИИ-агент придумывает тесты «из головы», входные данные почти всегда попадают в комфортную середину: сумма заказа <code>1500</code>, скидка <code>10%</code>, возраст <code>25</code>, статус <code>Created → Paid</code>. На таких данных код выглядит безупречным. Но в продакшене дефекты концентрируются в трёх узких местах:</p>
      <ul>
        <li><strong>Границы неравенств (off-by-one):</strong> агент написал <code>amount &lt; 10000</code> вместо <code>amount &lt;= 10000</code>. Тест на <code>5000</code> и <code>20000</code> пройдёт, а клиент с ровно <code>10000</code> ₽ получит неверный тариф.</li>
        <li><strong>Неучтённые комбинации правил:</strong> промокод действует на товары без акции, но при бесплатной доставке VIP-клиента две скидки наложились и дали отрицательный чек.</li>
        <li><strong>Нелегальные переходы состояний (FSM):</strong> отмена уже доставленного заказа или повторная оплата просроченного счёта, прилетевшая из задержанного вебхука.</li>
      </ul>
      <p>Классический тест-дизайн — это не бюрократия из учебников по QA, а способ <strong>заменить интуитивное угадывание систематическим покрытием пространства входов</strong> минимальным числом кейсов.</p>
    </section>

    <section class="lesson-section">
      <h2 id="four-techniques-map">Конвейер тест-дизайна: от требования к таблице тестов</h2>
      <p>Четыре техники не конкурируют друг с другом — каждая закрывает свой класс логики. Кликните по узлам схемы, чтобы увидеть, какую задачу решает инструмент и как он сокращает число избыточных проверок.</p>

      <div class="widget-card" id="designPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">От сырого требования к компактной матрице проверок</div>
            <div class="widget-subtitle">Выберите технику (кликом или Enter), чтобы увидеть правило отбора входов и слепую зону</div>
          </div>
          <span class="badge badge-cobalt">Test Design Pipeline</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 242" role="img" aria-label="Конвейер тест-дизайна: классы эквивалентности, граничные значения, таблицы решений, граф состояний и pairwise">
              <defs>
                <marker id="qa03Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="14" y="14" width="752" height="214" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="28" y="34" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">СИСТЕМАТИЧЕСКИЙ ОТБОР ВХОДОВ И ПЕРЕХОДОВ</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="84" x2="208" y2="84" marker-end="url(#qa03Arrow)" />
                <line class="svg-arrow" x1="364" y1="84" x2="396" y2="84" marker-end="url(#qa03Arrow)" />
                <line class="svg-arrow" x1="564" y1="84" x2="596" y2="84" marker-end="url(#qa03Arrow)" />
                <line class="svg-arrow" x1="286" y1="116" x2="286" y2="144" marker-end="url(#qa03Arrow)" />
                <line class="svg-arrow" x1="480" y1="116" x2="480" y2="144" marker-end="url(#qa03Arrow)" />
                <line class="svg-arrow" x1="674" y1="116" x2="674" y2="144" marker-end="url(#qa03Arrow)" />
              </g>

              <g class="svg-node active" data-node="req" tabindex="0">
                <rect x="28" y="52" width="148" height="64" rx="10" />
                <text class="node-label" x="102" y="80" text-anchor="middle">1. Правило ТЗ</text>
                <text class="node-sub" x="102" y="99" text-anchor="middle">Диапазоны · Условия</text>
              </g>

              <g class="svg-node" data-node="ep" tabindex="0">
                <rect x="210" y="52" width="154" height="64" rx="10" />
                <text class="node-label" x="287" y="80" text-anchor="middle">2. Классы (EP)</text>
                <text class="node-sub" x="287" y="99" text-anchor="middle">1 представитель / класс</text>
              </g>

              <g class="svg-node" data-node="bva" tabindex="0">
                <rect x="398" y="52" width="166" height="64" rx="10" />
                <text class="node-label" x="481" y="80" text-anchor="middle">3. Границы (BVA)</text>
                <text class="node-sub" x="481" y="99" text-anchor="middle">min-1 · min · max · max+1</text>
              </g>

              <g class="svg-node" data-node="pairwise" tabindex="0">
                <rect x="598" y="52" width="154" height="64" rx="10" />
                <text class="node-label" x="675" y="80" text-anchor="middle">4. Pairwise</text>
                <text class="node-sub" x="675" y="99" text-anchor="middle">Все пары за O(V²)</text>
              </g>

              <g class="svg-node" data-node="decision" tabindex="0">
                <rect x="210" y="146" width="248" height="64" rx="10" />
                <text class="node-label" x="334" y="174" text-anchor="middle">5. Таблица решений (Decision Table)</text>
                <text class="node-sub" x="334" y="193" text-anchor="middle">Комбинации булевых правил и тарифов</text>
              </g>

              <g class="svg-node" data-node="fsm" tabindex="0">
                <rect x="480" y="146" width="272" height="64" rx="10" />
                <text class="node-label" x="616" y="174" text-anchor="middle">6. Граф состояний (FSM)</text>
                <text class="node-sub" x="616" y="193" text-anchor="middle">Валидные + запрещённые переходы</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="designInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="equivalence-and-bva">Классы эквивалентности и граничные значения (BVA)</h2>
      <p><strong>Разбиение на классы эквивалентности (Equivalence Partitioning)</strong> делит бесконечное множество входов на несколько групп, внутри которых система должна вести себя одинаково. Если комиссия 0% действует при сумме от 1 до 10 000 ₽, проверять 1 200 ₽, 3 400 ₽ и 7 800 ₽ бессмысленно — это один и тот же класс. Достаточно одного представителя внутри класса и обязательной проверки невалидных классов (<code>&lt;= 0</code>, переполнение, пустое значение).</p>
      <p><strong>Анализ граничных значений (Boundary Value Analysis)</strong> бьёт ровно в стыки между классами, где программисты и ИИ чаще всего путают строгое и нестрогое неравенство. В 2-точечном BVA на каждую границу берут само граничное значение и ближайшего соседа с внешней стороны (<code>min-1, min, max, max+1</code>). В 3-точечном BVA добавляют ещё внутреннего соседа (<code>min+1, max-1</code>), чтобы поймать смещение на единицу в любую сторону.</p>

      <pre><code>// Go: table-driven тест тарифа доставки по классам эквивалентности и 3-точечному BVA
// Правило: &lt;= 0 — ошибка; 1..999_99 коп. — 299 ₽; 1000_00..4999_99 — 149 ₽; &gt;= 5000_00 — 0 ₽
func TestDeliveryFee_Boundaries(t *testing.T) {
    cases := []struct {
        name       string
        orderCents int64
        wantFee    int64
        wantErr    bool
    }{
        {"negative invalid class", -100, 0, true},
        {"zero boundary min-1", 0, 0, true},
        {"min valid boundary", 1, 299_00, false},
        {"tier1 upper boundary", 999_99, 299_00, false},
        {"tier2 lower boundary", 1000_00, 149_00, false},
        {"tier2 upper boundary", 4999_99, 149_00, false},
        {"free delivery exact threshold", 5000_00, 0, false},
        {"free delivery above threshold", 5000_01, 0, false},
        {"large int64 no overflow", 900_000_000_00, 0, false},
    }

    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            got, err := CalculateDeliveryFee(tc.orderCents)
            if (err != nil) != tc.wantErr {
                t.Fatalf("err=%v, wantErr=%v", err, tc.wantErr)
            }
            if !tc.wantErr &amp;&amp; got != tc.wantFee {
                t.Fatalf("order=%d: got fee %d, want %d", tc.orderCents, got, tc.wantFee)
            }
        })
    }
}</code></pre>

      <div class="callout callout-trap">
        <div class="callout-title">Неочевидные границы, про которые забывают</div>
        <p>Границы бывают не только числовыми. В реальных сервисах баги ломают прод на пустом массиве <code>[]</code> и массиве из 1 элемента, на строках из одних пробелов, 255/256 символах (лимит <code>VARCHAR</code>), переходе суток в <code>23:59:59 UTC</code> против локальной таймзоны, 29 февраля и дробном делении (100 / 3 = 33.33 + 33.33 + 33.33 → потерялась 1 копейка).</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Тип входных данных</th>
              <th>Обязательные граничные точки</th>
              <th>Типичный прод-баг без BVA</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Деньги и лимиты</strong></td>
              <td class="mono">-1, 0, 1, min-1, min, max, max+1</td>
              <td>Списание 0 ₽ проходит как успешная оплата; путаница <code>&lt;</code> и <code>&lt;=</code> на пороге бесплатной доставки.</td>
            </tr>
            <tr>
              <td><strong>Списки и пагинация</strong></td>
              <td class="mono">0, 1, pageSize-1, pageSize, pageSize+1</td>
              <td>Последний элемент пропадает на стыке страниц или <code>LIMIT 0</code> возвращает всю таблицу целиком.</td>
            </tr>
            <tr>
              <td><strong>Строки и идентификаторы</strong></td>
              <td class="mono">"", "   ", 1 char, maxLen, maxLen+1, emoji</td>
              <td><code>len(s)</code> в Go считает байты UTF-8 вместо рун — кириллица и эмодзи режутся вдвое раньше лимита.</td>
            </tr>
            <tr>
              <td><strong>Даты и окна действия</strong></td>
              <td class="mono">start-1s, start, end, end+1s, 29 Feb, DST</td>
              <td>Купон сгорает на 3 часа раньше из-за сравнения локального времени с UTC в PostgreSQL.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="decision-tables-and-fsm">Таблицы решений и графы переходов состояний (FSM)</h2>
      <p>Как только поведение зависит от 3–4 условий одновременно (например, роль пользователя, наличие подписки, способ оплаты и статус заказа), в голове невозможно удержать все ветки <code>if / else</code>. Здесь работает <strong>Таблица решений (Decision Table)</strong>: выписываем все условия строками, все комбинации столбцами, убираем невозможные сочетания и для каждого оставшегося столбца фиксируем ожидаемый исход. Часто прямо на этапе составления таблицы находятся дыры в самом ТЗ — комбинации, про которые аналитик не подумал.</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Условие / Исход</th>
              <th>R1</th>
              <th>R2</th>
              <th>R3</th>
              <th>R4</th>
              <th>R5</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Сумма &gt;= 2 000 ₽</strong></td>
              <td class="mono">Нет</td>
              <td class="mono">Да</td>
              <td class="mono">Да</td>
              <td class="mono">Да</td>
              <td class="mono">Да</td>
            </tr>
            <tr>
              <td><strong>Промокод активен</strong></td>
              <td class="mono">Да</td>
              <td class="mono">Нет</td>
              <td class="mono">Да</td>
              <td class="mono">Да</td>
              <td class="mono">Да</td>
            </tr>
            <tr>
              <td><strong>Уже есть скидка акции</strong></td>
              <td class="mono">—</td>
              <td class="mono">—</td>
              <td class="mono">Да</td>
              <td class="mono">Нет</td>
              <td class="mono">Нет</td>
            </tr>
            <tr>
              <td><strong>Лимит на юзера исчерпан</strong></td>
              <td class="mono">—</td>
              <td class="mono">—</td>
              <td class="mono">—</td>
              <td class="mono">Да</td>
              <td class="mono">Нет</td>
            </tr>
            <tr>
              <td><strong>Ожидаемый результат</strong></td>
              <td><code>422 MinTotal</code></td>
              <td><code>422 Expired</code></td>
              <td><code>409 Conflict</code></td>
              <td><code>409 Limit</code></td>
              <td><code>200 Applied</code></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>Для сущностей с жизненным циклом (заказ, платёж, рейс, тикет) строим <strong>таблицу переходов состояний (State Transition Table)</strong>. Главный секрет Staff+ уровня: тестировать нужно не только зелёную цепочку <code>Draft → Paid → Shipped → Delivered</code>, но и <strong>матрицу запрещённых переходов</strong> (например, <code>Delivered → Cancelled</code>, <code>Cancelled → Paid</code>, <code>Draft → Shipped</code>). Именно через запрещённые переходы при ретраях вебхуков и гонках UI в продакшене рождаются «зомби-заказы».</p>

      <pre><code>// TypeScript (Vitest): проверка ВСЕЙ матрицы переходов FSM (и валидных, и запрещённых)
type OrderStatus = 'draft' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

const ALL_STATUSES: OrderStatus[] = ['draft', 'paid', 'shipped', 'delivered', 'cancelled'];
const ALLOWED: Record&lt;OrderStatus, OrderStatus[]&gt; = {
  draft: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

describe('Order state machine transitions', () =&gt; {
  for (const from of ALL_STATUSES) {
    for (const to of ALL_STATUSES) {
      if (from === to) continue;
      const shouldAllow = ALLOWED[from].includes(to);
      it(from + ' -&gt; ' + to + (shouldAllow ? ' succeeds' : ' rejects'), () =&gt; {
        const res = transitionOrder({ id: 'ord-1', status: from }, to);
        expect(res.ok).toBe(shouldAllow);
      });
    }
  }
});</code></pre>

      <p>Двадцать строк цикла в TypeScript проверяют все 20 направленных переходов 5-статусного автомата за 4 миллисекунды. Если завтра кто-то случайно разрешит отмену уже доставленного заказа, тест упадёт мгновенно.</p>
      <p>Не забывайте про <strong>петли в тот же статус</strong> (<code>paid → paid</code> или <code>cancelled → cancelled</code>): при повторной доставке события из Kafka или двойном клике пользователя система должна вести себя предсказуемо — либо быть строго идемпотентной, либо возвращать явный конфликт <code>409</code>, но никогда не создавать повторное списание и не ломать счётчики остатков.</p>
    </section>

    <section class="lesson-section">
      <h2 id="test-design-lab">Лаборатория: сжатие комбинаций (Pairwise, BVA и FSM)</h2>
      <p>Когда у формы или эндпоинта 5 параметров по 4 значения в каждом, полный декартов перебор требует <code>4⁵ = 1024</code> теста. Исследования NIST показали, что <strong>70–90% комбинаторных дефектов проявляются уже на парах параметров</strong> (алгоритм Pairwise / All-Pairs), а не на редкой комбинации всех пяти флагов сразу. Покрутите параметры ниже, чтобы увидеть, во сколько раз грамотный тест-дизайн сжимает объём проверок без потери покрытия границ и запрещённых переходов.</p>

      <div class="widget-card" id="testDesignWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор матрицы тест-дизайна (BVA + Pairwise + FSM)</div>
            <div class="widget-subtitle">Сравните полный перебор с компактной таблицей, готовой для table-driven теста</div>
          </div>
          <span class="badge badge-accent">Combinatorics Lab</span>
        </div>
        <div class="widget-body">
          <div class="preset-row" id="designPresets">
            <button type="button" class="preset-btn active" data-preset="checkout-matrix">Чекаут: 4 поля × 3 значения</button>
            <button type="button" class="preset-btn" data-preset="search-filters">Фильтры API: 6 полей × 4 значения</button>
            <button type="button" class="preset-btn" data-preset="billing-fsm">Биллинг-автомат: 6 статусов</button>
            <button type="button" class="preset-btn" data-preset="simple-tariff">Простой тариф: 2 поля × 3 значения</button>
          </div>

          <div class="calc-controls">
            <label class="calc-field">
              <span class="calc-field-top">
                <span>Входных параметров в форме / API</span>
                <span class="calc-field-val" id="paramsVal">4 параметра</span>
              </span>
              <input type="range" id="paramsInput" min="2" max="6" step="1" value="4" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Классов значений на параметр</span>
                <span class="calc-field-val" id="valsVal">3 значения</span>
              </span>
              <input type="range" id="valsInput" min="2" max="5" step="1" value="3" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Статусов в жизненном цикле (FSM)</span>
                <span class="calc-field-val" id="statesVal">5 статусов</span>
              </span>
              <input type="range" id="statesInput" min="3" max="8" step="1" value="5" />
            </label>

            <label class="calc-field">
              <span class="calc-field-top">
                <span>Разрешённых переходов FSM</span>
                <span class="calc-field-val" id="transVal">6 переходов</span>
              </span>
              <input type="range" id="transInput" min="3" max="18" step="1" value="6" />
            </label>
          </div>

          <div class="calc-toggle-row">
            <label class="calc-toggle">
              <input type="checkbox" id="threePointToggle" checked />
              <span>3-точечный BVA (<code>min±1, max±1</code>) для критических диапазонов</span>
            </label>
            <label class="calc-toggle">
              <input type="checkbox" id="forbiddenFsmToggle" checked />
              <span>Покрыть запрещённые переходы FSM (полная N×N матрица)</span>
            </label>
          </div>

          <div class="calc-metrics">
            <div class="metric-tile">
              <div class="metric-label">Полный декартов перебор</div>
              <div class="metric-value" id="cartesianVal">81 тест</div>
              <div class="metric-hint" id="cartesianHint">Комбинации всех полей в лоб</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Pairwise-сжатие</div>
              <div class="metric-value" id="pairwiseVal">12 тестов</div>
              <div class="metric-hint" id="pairwiseHint">В 6.8 раза компактнее</div>
            </div>
            <div class="metric-tile">
              <div class="metric-label">Итоговая матрица (BVA+Pairwise+FSM)</div>
              <div class="metric-value" id="totalMatrixVal">56 кейсов</div>
              <div class="metric-hint" id="totalMatrixHint">Прогон в памяти за ~15 мс</div>
            </div>
          </div>

          <div class="bar-rows" id="designBars"></div>
          <div class="calc-verdict" id="designVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ai-prompting-with-design">Как применять техники тест-дизайна с ИИ-агентом</h2>
      <p>Кодинг-агенты великолепно разворачивают готовую матрицу тест-дизайна в чистые table-driven тесты на Go или <code>test.each</code> в Vitest, но сами часто срезают углы на границах и запрещённых переходах. Переключите вкладки ниже, чтобы сравнить правильную постановку с типичным провалом ИИ.</p>

      <div class="widget-card" id="designTabsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Шпаргалка по техникам: что требовать от ИИ-агента</div>
            <div class="widget-subtitle">Готовые критерии постановки для четырёх основных инструментов</div>
          </div>
          <span class="badge badge-violet">AI Spec Prompts</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="bva">Границы (BVA)</button>
            <button type="button" class="tab-btn" data-tab="dt">Таблица решений</button>
            <button type="button" class="tab-btn" data-tab="fsm">Граф состояний</button>
            <button type="button" class="tab-btn" data-tab="pw">Pairwise</button>
          </div>

          <div class="tab-panel active" data-panel="bva">
            <p><strong>Типичная халтура ИИ:</strong> проверяет середину интервала (<code>500</code>, <code>2500</code>) и один отрицательный случай, пропуская точное равенство на границе, <code>0</code>, пустую строку и переполнение.</p>
            <p><strong>Точная постановка:</strong> «Для каждого числового и размерного ограничения сгенерируй table-driven тест с <code>min-1, min, max, max+1</code>, пустым массивом и переходом суток в UTC. Граничные значения возьми из спецификации, а не из кода».</p>
          </div>

          <div class="tab-panel" data-panel="dt">
            <p><strong>Типичная халтура ИИ:</strong> смешивает три ветки условий в один громоздкий тест и забывает комбинацию, когда два конфликтующих флага включены одновременно (например, VIP-скидка + ручной промокод).</p>
            <p><strong>Точная постановка:</strong> «Сначала выведи Markdown-таблицу решений по 4 условиям и покажи конфликтующие строки. После моего подтверждения перенеси каждую строку в отдельный subtest с читаемым именем правила».</p>
          </div>

          <div class="tab-panel" data-panel="fsm">
            <p><strong>Типичная халтура ИИ:</strong> проверяет только линейный путь <code>New → Active → Done</code> и один произвольный отказ, оставляя 70% нелегальных переходов открытыми.</p>
            <p><strong>Точная постановка:</strong> «Зафиксируй карту допустимых переходов и в цикле по всей матрице <code>N × N</code> проверь, что любой переход вне списка возвращает доменную ошибку <code>ErrInvalidTransition</code> и не меняет статус в БД».</p>
          </div>

          <div class="tab-panel" data-panel="pw">
            <p><strong>Типичная халтура ИИ:</strong> либо проверяет 2 тривиальных кейса, либо генерирует 120 однотипных копипастных тестов, которые раздувают файл на 1 500 строк.</p>
            <p><strong>Точная постановка:</strong> «Построй компактную Pairwise-таблицу из 12–16 строк так, чтобы каждая пара (валюта × способ оплаты × тип клиента × регион) встретилась хотя бы раз, плюс отдельно добавь 3 критические комбинации Tier-0».</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quiz-section">Проверка понимания: 6 сценарных вопросов</h2>
      <p>Проверьте, умеете ли вы подбирать минимальный и точный набор кейсов под разные виды бизнес-логики.</p>
      <div id="lessonQuiz"></div>
    </section>

    <section class="lesson-section">
      <h2 id="practice-and-refs">Мини-практика и первоисточники</h2>
      <div class="callout callout-tip">
        <div class="callout-title">Практика на 10 минут: таблица решений и матрица FSM</div>
        <p>Выберите в вашем текущем сервисе одну сущность со статусами (заказ, заявка, подписка) или один эндпоинт с 3–4 условиями валидации. Выпишите в заметки все допустимые переходы и найдите хотя бы <strong>два запрещённых перехода</strong>, для которых в коде сейчас нет явного теста (например, повторная отмена или переход из финального статуса при ретрае очереди).</p>
        <div style="margin-top: 12px;">
          <button type="button" class="btn btn-sm btn-primary" id="practiceNotesBtn">Открыть заметки к уроку</button>
        </div>
      </div>

      <h3>Первоисточники</h3>
      <ul>
        <li><strong>Lee Copeland — «A Practitioner’s Guide to Software Test Design»</strong> — лучший практический справочник по классам эквивалентности, BVA, таблицам решений, FSM и Pairwise с разбором примеров.</li>
        <li><strong>Cem Kaner, James Bach, Bret Pettichord — «Lessons Learned in Software Testing»</strong> — как применять техники тест-дизайна прагматично, не превращая их в бумажную рутину.</li>
        <li><strong>NIST — «Combinatorial Testing (ACTS / Pairwise Research)»</strong> — эмпирическая статистика о том, почему попарное покрытие (t=2) находит большинство комбинаторных дефектов в реальном ПО.</li>
      </ul>
    </section>
  `,
  mount(rootEl, helpers) {
    function pluralRu(n, forms) {
      const num = Number(n);
      if (!Number.isFinite(num)) return forms[2];
      if (Math.abs(num - Math.trunc(num)) > 1e-9) return forms[1];
      const abs = Math.abs(Math.trunc(num)) % 100;
      const last = abs % 10;
      if (abs > 10 && abs < 20) return forms[2];
      if (last > 1 && last < 5) return forms[1];
      if (last === 1) return forms[0];
      return forms[2];
    }

    /* 1. Interactive Design Pipeline Diagram */
    const designNodes = {
      req: {
        title: '1. Декомпозиция требования на входы и состояния',
        badge: 'Источник истины до кода',
        desc: 'Выделяем из постановки все диапазоны чисел, булевы флаги, перечисления (enum) и статусы сущности. Делаем это по требованиям, а не по готовому коду — иначе повторим ошибки реализации.',
        leftLabel: 'Что выписываем сразу',
        leftVal: 'Точные знаки неравенств («включительно» или «строго больше»), единицы измерения (копейки/рубли, UTC/локаль) и терминальные статусы.',
        rightLabel: 'Сигнал тревоги',
        rightVal: 'Если в ТЗ написано «большой заказ» без числа — это дыра в спецификации, которую нужно уточнить до кода.'
      },
      ep: {
        title: '2. Классы эквивалентности (Equivalence Partitioning)',
        badge: 'Убираем дубликаты',
        desc: 'Разбиваем область определения каждого параметра на валидные и невалидные классы. От каждого класса берём 1 представителя вместо десяти похожих чисел.',
        leftLabel: 'Сильная сторона',
        leftVal: 'Резко сокращает число бессмысленных повторов и гарантирует, что вы не забыли невалидные классы (отрицательные, пустые, null).',
        rightLabel: 'Слепая зона',
        rightVal: 'Представитель из середины класса не ловит ошибку на стыке двух классов (например, < вместо <=).'
      },
      bva: {
        title: '3. Анализ граничных значений (Boundary Value Analysis)',
        badge: 'Ловит off-by-one',
        desc: 'Проверяем сами границы и значения на шаг слева и справа от них (min-1, min, min+1, max-1, max, max+1). Работает и для чисел, и для длин строк, массивов, батчей и дат.',
        leftLabel: '2-точечный vs 3-точечный BVA',
        leftVal: 'Для Tier-1 хватает 2 точек на границу (граница + внешний сосед); для биллинга и лимитов Tier-0 берите 3 точки.',
        rightLabel: 'Типичный промах',
        rightVal: 'Проверять границы в рублях с float вместо целых копеек — теряются ошибки округления на 0.01.'
      },
      pairwise: {
        title: '4. Pairwise (попарное комбинирование)',
        badge: 'Сжатие в 5–40 раз',
        desc: 'Вместо полного декартова произведения V^P строим минимальную таблицу, где каждая пара значений любых двух параметров встречается хотя бы один раз.',
        leftLabel: 'Когда применять',
        leftVal: 'Фильтры поиска, комбинации валюта × страна × способ оплаты × тип доставки, матрицы конфигураций и флагов.',
        rightLabel: 'Ограничение метода',
        rightVal: 'Не заменяет явные тесты на критические 3–4-факторные запреты (их добавляют вручную сверх Pairwise).'
      },
      decision: {
        title: '5. Таблица решений (Decision Table)',
        badge: 'Сложные бизнес-правила',
        desc: 'Матрица «условия → ожидаемое действие» для правил тарификации, скидок, скоринга и матрицы прав доступа. Убирает путаницу вложенных if/else.',
        leftLabel: 'Главный бонус',
        leftVal: 'Сразу подсвечивает пропущенные комбинации условий и конфликтующие правила ещё до написания кода.',
        rightLabel: 'Как перенести в код',
        rightVal: 'Каждый столбец таблицы становится одной строкой в table-driven тесте Go или test.each в Vitest.'
      },
      fsm: {
        title: '6. Тестирование переходов состояний (FSM)',
        badge: 'Защита от «зомби-сущностей»',
        desc: 'Проверяет не только валидные переходы жизненного цикла, но и всю матрицу запрещённых переходов плюс повторное событие в том же статусе (идемпотентность).',
        leftLabel: 'Где критично',
        leftVal: 'Заказы, платежи, рейсы, возвраты, подписки — особенно при асинхронной обработке событий Kafka и вебхуков.',
        rightLabel: 'Главная ловушка',
        rightVal: 'Проверить переходы в памяти, но забыть, что в БД нет проверки текущего статуса в WHERE или оптимистичной блокировки.'
      }
    };

    const inspectorEl = rootEl.querySelector('#designInspector');
    const svgNodes = rootEl.querySelectorAll('#designPipelineWidget .svg-node');

    function selectNode(key) {
      const d = designNodes[key] || designNodes.req;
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
    selectNode('req');

    /* 2. Interactive Test Design Combinatorics Calculator */
    const presets = {
      'checkout-matrix': { params: 4, vals: 3, states: 5, trans: 6, threePoint: true, forbiddenFsm: true },
      'search-filters': { params: 6, vals: 4, states: 3, trans: 3, threePoint: false, forbiddenFsm: false },
      'billing-fsm': { params: 3, vals: 3, states: 6, trans: 9, threePoint: true, forbiddenFsm: true },
      'simple-tariff': { params: 2, vals: 3, states: 3, trans: 4, threePoint: false, forbiddenFsm: true }
    };

    const paramsInput = rootEl.querySelector('#paramsInput');
    const valsInput = rootEl.querySelector('#valsInput');
    const statesInput = rootEl.querySelector('#statesInput');
    const transInput = rootEl.querySelector('#transInput');
    const threePointToggle = rootEl.querySelector('#threePointToggle');
    const forbiddenFsmToggle = rootEl.querySelector('#forbiddenFsmToggle');

    const paramsVal = rootEl.querySelector('#paramsVal');
    const valsVal = rootEl.querySelector('#valsVal');
    const statesVal = rootEl.querySelector('#statesVal');
    const transVal = rootEl.querySelector('#transVal');

    const cartesianVal = rootEl.querySelector('#cartesianVal');
    const cartesianHint = rootEl.querySelector('#cartesianHint');
    const pairwiseVal = rootEl.querySelector('#pairwiseVal');
    const pairwiseHint = rootEl.querySelector('#pairwiseHint');
    const totalMatrixVal = rootEl.querySelector('#totalMatrixVal');
    const totalMatrixHint = rootEl.querySelector('#totalMatrixHint');
    const designBars = rootEl.querySelector('#designBars');
    const designVerdict = rootEl.querySelector('#designVerdict');
    const presetBtns = rootEl.querySelectorAll('#designPresets .preset-btn');

    function updateCalc() {
      const p = Number(paramsInput.value);
      const v = Number(valsInput.value);
      const s = Number(statesInput.value);
      const maxDirected = s * (s - 1);
      const allowedTrans = Math.min(Number(transInput.value), maxDirected);
      const threePoint = threePointToggle.checked;
      const checkForbidden = forbiddenFsmToggle.checked;

      paramsVal.textContent = `${p} ${pluralRu(p, ['параметр', 'параметра', 'параметров'])}`;
      valsVal.textContent = `${v} ${pluralRu(v, ['значение', 'значения', 'значений'])}`;
      statesVal.textContent = `${s} ${pluralRu(s, ['статус', 'статуса', 'статусов'])}`;
      transVal.textContent = `${allowedTrans} ${pluralRu(allowedTrans, ['переход', 'перехода', 'переходов'])}`;

      const cartesian = Math.pow(v, p);
      // Standard upper-bound approximation for orthogonal / IPOG pairwise arrays
      const pairwise = Math.min(cartesian, v * v + Math.max(0, p - 2) * Math.ceil(v * 0.65));
      const factor = Number((cartesian / Math.max(1, pairwise)).toFixed(1));

      const bvaCases = p * (threePoint ? 6 : 4);
      const forbiddenTrans = Math.max(0, maxDirected - allowedTrans);
      const fsmCases = allowedTrans + (checkForbidden ? forbiddenTrans : Math.min(3, forbiddenTrans));
      const totalMatrix = pairwise + bvaCases + fsmCases;
      const runtimeMs = Math.max(2, Math.round(totalMatrix * 0.35));

      cartesianVal.textContent = `${cartesian} ${pluralRu(cartesian, ['тест', 'теста', 'тестов'])}`;
      cartesianHint.textContent = `${v}^${p} полных комбинаций`;

      pairwiseVal.textContent = `${pairwise} ${pluralRu(pairwise, ['тест', 'теста', 'тестов'])}`;
      pairwiseHint.textContent =
        factor > 1.05
          ? `В ${factor} ${pluralRu(factor, ['раз', 'раза', 'раз'])} компактнее перебора`
          : 'При 2 параметрах совпадает с полным перебором';

      totalMatrixVal.textContent = `${totalMatrix} ${pluralRu(totalMatrix, ['кейс', 'кейса', 'кейсов'])}`;
      totalMatrixHint.textContent = `Table-driven прогон ~${runtimeMs} мс`;

      const maxBar = Math.max(cartesian, totalMatrix, 1);
      const rows = [
        {
          label: 'Полный перебор (V^P)',
          val: Math.min(100, Math.round((cartesian / maxBar) * 100)),
          cls: cartesian > 120 ? 'bar-fill-bad' : 'bar-fill-warn',
          note: `${cartesian} ${pluralRu(cartesian, ['кейс', 'кейса', 'кейсов'])}`
        },
        {
          label: 'Pairwise (все пары)',
          val: Math.max(6, Math.round((pairwise / maxBar) * 100)),
          cls: 'bar-fill-ok',
          note: `${pairwise} ${pluralRu(pairwise, ['кейс', 'кейса', 'кейсов'])}`
        },
        {
          label: 'Границы (BVA)',
          val: Math.max(6, Math.round((bvaCases / maxBar) * 100)),
          cls: 'bar-fill-ok',
          note: `${bvaCases} ${pluralRu(bvaCases, ['точка', 'точки', 'точек'])}`
        },
        {
          label: 'Матрица FSM',
          val: Math.max(6, Math.round((fsmCases / maxBar) * 100)),
          cls: checkForbidden ? 'bar-fill-ok' : 'bar-fill-warn',
          note: `${fsmCases} из ${maxDirected}`
        }
      ];

      designBars.innerHTML = rows
        .map(
          (r) => `
          <div class="bar-row">
            <strong>${r.label}</strong>
            <div class="bar-track"><div class="bar-fill ${r.cls}" style="width: ${r.val}%"></div></div>
            <span class="mono" style="text-align: right; color: var(--text-secondary);">${r.note}</span>
          </div>
        `
        )
        .join('');

      if (!checkForbidden && forbiddenTrans > 4) {
        designVerdict.innerHTML = `<strong>Слепая зона в FSM:</strong> из ${forbiddenTrans} ${pluralRu(forbiddenTrans, ['запрещённого перехода', 'запрещённых переходов', 'запрещённых переходов'])} вы проверяете лишь малую часть. Включите полную матрицу N×N — она займёт 10 строк цикла и закроет дыры при ретраях событий.`;
      } else if (cartesian >= 200) {
        designVerdict.innerHTML = `<strong>Pairwise окупается кратно:</strong> вместо ${cartesian} ${pluralRu(cartesian, ['комбинации', 'комбинаций', 'комбинаций'])} достаточно ${pairwise} Pairwise-строк (экономия в ${factor} ${pluralRu(factor, ['раз', 'раза', 'раз'])}) плюс ${bvaCases} ${pluralRu(bvaCases, ['граничная точка', 'граничные точки', 'граничных точек'])} и ${fsmCases} ${pluralRu(fsmCases, ['проверка', 'проверки', 'проверок'])} FSM. Весь сьют в чистом ядре пройдёт за ~${runtimeMs} мс.`;
      } else {
        designVerdict.innerHTML = `<strong>Компактный и точный сьют:</strong> итоговые ${totalMatrix} ${pluralRu(totalMatrix, ['кейс', 'кейса', 'кейсов'])} полностью покрывают границы (${threePoint ? '3-точечный' : '2-точечный'} BVA), все пары параметров и ${checkForbidden ? 'всю матрицу переходов FSM' : 'основные переходы FSM'} без раздувания кода.`;
      }
    }

    function clearPresetHighlight() {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }

    [paramsInput, valsInput, statesInput, transInput].forEach((el) => {
      el.addEventListener('input', () => {
        clearPresetHighlight();
        updateCalc();
      });
    });
    [threePointToggle, forbiddenFsmToggle].forEach((el) => {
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
        paramsInput.value = p.params;
        valsInput.value = p.vals;
        statesInput.value = p.states;
        transInput.value = p.trans;
        threePointToggle.checked = p.threePoint;
        forbiddenFsmToggle.checked = p.forbiddenFsm;
        updateCalc();
      });
    });
    updateCalc();

    /* 3. Tabs */
    const tabBtns = rootEl.querySelectorAll('#designTabsWidget .tab-btn');
    const tabPanels = rootEl.querySelectorAll('#designTabsWidget .tab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });

    /* 4. Quiz (6 scenario questions, answers spread across 0, 1, 2, 3) */
    const quizData = [
      {
        q: '1. По ТЗ бесплатная доставка действует при сумме заказа от 3 000 ₽ включительно (в копейках: 300 000). Какой минимальный набор значений лучше всего поймает ошибку off-by-one на этой границе?',
        options: [
          '100 000, 150 000 и 500 000.',
          '299 999, 300 000 и 300 001.',
          '300 000, 600 000 и 900 000.',
          'Только 300 000 — одного числа достаточно для проверки условия.'
        ],
        answer: 1,
        explanation: 'Набор min-1, min, min+1 (299 999, 300 000, 300 001) однозначно отличает >= от > и ловит сдвиг границы на 1 копейку в любую сторону.'
      },
      {
        q: '2. У сущности «Рейс» 6 статусов, из них разрешено 7 переходов. ИИ написал 7 тестов, по одному на каждый разрешённый переход. Какая критическая дыра осталась незакрытой?',
        options: [
          'Не проверено, что все тесты запускаются в одном потоке.',
          'Не проверено название JSON-полей в ответе.',
          'Не проверено форматирование статуса в верхнем регистре.',
          'Остались непроверенными 23 запрещённых перехода (например, из Completed обратно в InProgress при задержке сообщения из Kafka).'
        ],
        answer: 3,
        explanation: 'Для 6 статусов существует 6 × 5 = 30 направленных переходов. Проверка только 7 разрешённых оставляет 23 нелегальных перехода без защиты от регрессий.'
      },
      {
        q: '3. В API расчёта тарифа 5 входных параметров (регион, тип клиента, валюта, канал, уровень тарифа), у каждого по 4 допустимых значения. Как проверить их взаимодействие без написания 1 024 тестов?',
        options: [
          'Построить Pairwise-таблицу (~20–24 строки), покрывающую каждую пару значений любых двух параметров, и дописать вручную 2–3 особо рискованные комбинации Tier-0.',
          'Выбрать 2 случайные комбинации и положиться на мониторинг в проде.',
          'Обязательно сгенерировать все 1 024 E2E-теста в Playwright.',
          'Проверить каждый параметр только по отдельности, фиксируя остальные в значениях по умолчанию.'
        ],
        answer: 0,
        explanation: 'Pairwise сжимает 1 024 комбинации примерно в 40–50 раз и при этом ловит подавляющее большинство парных конфликтов между параметрами.'
      },
      {
        q: '4. В расчёте скидки участвуют 4 булевых условия (подписка, промокод, акционный товар, первый заказ), и бизнес постоянно спорит, что должно срабатывать при наложении двух правил. Какой инструмент тест-дизайна снимет неопределённость до написания кода?',
        options: [
          'Скриншот-тестирование карточки товара.',
          'Нагрузочный тест на 1 000 RPS.',
          'Таблица решений (Decision Table), в которой каждая комбинация условий сопоставлена с единственным ожидаемым результатом.',
          'Тестирование только границ длины строки промокода.'
        ],
        answer: 2,
        explanation: 'Таблица решений делает конфликтующие и неучтённые комбинации условий видимыми до кода и напрямую ложится в table-driven тесты.'
      },
      {
        q: '5. Почему при тестировании скидки с диапазоном 1–100% проверка значений 15%, 42%, 67% и 88% почти не добавляет защиты сверх одного теста на 25%?',
        options: [
          'Потому что все эти значения относятся к одному валидному классу эквивалентности и выполняют ту же ветку кода; ценнее проверить 0%, 1%, 100%, 101% и отрицательное число.',
          'Потому что в Go запрещено передавать больше трёх чисел в один тест.',
          'Потому что процентные вычисления нельзя тестировать в unit-тестах.',
          'Потому что ИИ не умеет проверять чётные и нечётные проценты.'
        ],
        answer: 0,
        explanation: 'Разбиение на классы эквивалентности экономит время на дублях внутри одного класса и переносит фокус на границы и невалидные классы.'
      },
      {
        q: '6. Вы просите ИИ-агента написать граничные тесты для функции валидации купона, которую он только что сгенерировал. Что нужно указать в промпте, чтобы тесты не унаследовали ошибку знака неравенства из кода?',
        options: [
          '«Посмотри внимательно на код функции и напиши тесты, которые точно пройдут».',
          '«Добавь не менее 50 случайных чисел в таблицу тестов».',
          '«Используй снапшоты вместо явных ожидаемых значений».',
          'Передать в промпт исходные границы из бизнес-требований и попросить вывести table-driven кейсы по спецификации, не подстраивая ожидания под текущую реализацию.'
        ],
        answer: 3,
        explanation: 'Если агент выводит границы из собственного кода, ошибка < вместо <= просто перекочует в тест. Источником граничных значений должна быть спецификация.'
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
